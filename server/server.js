import express from "express";
import { randomBytes } from "node:crypto";
import { mkdirSync, writeFileSync, existsSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { db, tx } from "./db.js";
import { catalog, overrides, baseProducts, toMillimes, hasPrice } from "./catalog.js";
import {
  hashPassword, checkLogin, createSession, destroySession, loadUser, revokeOtherSessions,
  requireUser, requireAdmin, publicUser, isAdmin, verifyPassword, safeEqual, MAX_PASSWORD, passwordProblem,
} from "./auth.js";
import { newSecret, verify as verifyTotp, otpauthUrl, qrDataUrl } from "./totp.js";
import { logEvent } from "./security.js";
import { mailEnabled, sendVerificationEmail } from "./mailer.js";
import { sha256 } from "./db.js";
import { paymentMode, initPayment, getPayment } from "./konnect.js";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const PORT = Number(process.env.PORT || 8080);
const HOST = process.env.HOST || "127.0.0.1";
const BASE_URL = (process.env.BASE_URL || `http://localhost:${PORT}`).replace(/\/$/, "");
const DELIVERY_FEE = toMillimes(process.env.DELIVERY_FEE ?? 7);
const FREE_FROM = process.env.FREE_SHIPPING_FROM ? toMillimes(process.env.FREE_SHIPPING_FROM) : null;

const app = express();
app.disable("x-powered-by");
app.set("trust proxy", 1);

const CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com",
  "img-src 'self' data: blob:",
  "media-src 'self'",
  "connect-src 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "object-src 'none'",
  ...(BASE_URL.startsWith("https://") ? ["upgrade-insecure-requests"] : []),
].join("; ");

app.use((req, res, next) => {
  res.set({
    "Content-Security-Policy": CSP,
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "X-Frame-Options": "DENY",
    "Permissions-Policy": "camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()",
    "Cross-Origin-Opener-Policy": "same-origin",
    "Cross-Origin-Resource-Policy": "same-origin",
  });
  if (BASE_URL.startsWith("https://")) res.set("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
  next();
});

const statics = { maxAge: "1h", dotfiles: "deny", index: false, redirect: false };
app.use("/css", express.static(resolve(root, "css"), statics));
app.use("/js", express.static(resolve(root, "js"), statics));
app.use(["/images/logo.png", "/images/logo-white.png"], (_req, res, next) => { res.set("Cross-Origin-Resource-Policy", "cross-origin"); next(); });
app.use("/images", express.static(resolve(root, "images"), { ...statics, maxAge: "7d" }));
app.get(["/", "/index.html"], (_req, res) => res.sendFile(resolve(root, "index.html")));

const api = express.Router();
app.use("/api", api);
const jsonSmall = express.json({ limit: "64kb" }), jsonLarge = express.json({ limit: "9mb" });
api.use((req, res, next) => (req.method === "POST" && req.path === "/custom-requests" ? jsonLarge : jsonSmall)(req, res, next));
api.use(loadUser);
api.post("/payments/mock/:number/done", (req, res) => mockDone(req, res));
api.use((req, res, next) => {
  if (["POST", "PUT", "PATCH", "DELETE"].includes(req.method) && !req.is("application/json")) {
    return res.status(415).json({ error: "Format non supporté." });
  }
  next();
});

const clean = (v, max = 200) => String(v ?? "").trim().slice(0, max);
const isEmail = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e);
const isPhone = (p) => p.replace(/\D/g, "").length >= 8;
const bad = (res, error, code = 400) => res.status(code).json({ error });

const hits = new Map();
function limit(key, max, windowMs) {
  const now = Date.now();
  if (hits.size > 50000) hits.clear();
  const h = (hits.get(key) || []).filter((t) => now - t < windowMs);
  h.push(now); hits.set(key, h);
  return h.length > max;
}
setInterval(() => {
  const now = Date.now();
  for (const [k, h] of hits) if (!h.length || now - h.at(-1) > 3600e3) hits.delete(k);
}, 600e3).unref();

api.get("/config", (_req, res) => {
  res.json({
    paymentMode: paymentMode(),
    mailEnabled: mailEnabled(),
    deliveryFee: DELIVERY_FEE / 1000,
    freeShippingFrom: FREE_FROM === null ? null : FREE_FROM / 1000,
  });
});

api.get("/products/state", (_req, res) => {
  res.set("Cache-Control", "no-store");
  res.json({ products: Object.fromEntries([...overrides()].map(([id, o]) => [id, { price: o.price, oldPrice: o.oldPrice, soldOut: o.soldOut }])) });
});

const VERIFY_HOURS = 48;
function sendVerification(req, user) {
  const token = randomBytes(32).toString("base64url");
  db.prepare("DELETE FROM email_tokens WHERE user_id = ? AND purpose = 'verify'").run(user.id);
  db.prepare("INSERT INTO email_tokens (token_hash, user_id, purpose, expires_at) VALUES (?, ?, 'verify', ?)")
    .run(sha256(token), user.id, Date.now() + VERIFY_HOURS * 3600e3);
  const link = `${BASE_URL}/confirmer-email?token=${token}`;
  sendVerificationEmail(user, link)
    .then((sent) => sent && logEvent(req, "verify_sent", { user }))
    .catch((e) => { console.error("[email]", e.message); logEvent(req, "email_failed", { user, detail: e.message.slice(0, 200) }); });
}

api.post("/auth/verify-email", (req, res) => {
  if (limit(`verify:${req.ip}`, 30, 3600e3)) return bad(res, "Trop de tentatives, réessayez plus tard.", 429);
  const token = clean(req.body.token, 100);
  const row = token && db.prepare("SELECT * FROM email_tokens WHERE token_hash = ? AND purpose = 'verify'").get(sha256(token));
  if (!row || row.expires_at < Date.now()) return bad(res, "Ce lien n'est plus valable. Demandez un nouvel email depuis votre compte.", 410);
  db.prepare("UPDATE users SET email_verified_at = COALESCE(email_verified_at, datetime('now')) WHERE id = ?").run(row.user_id);
  db.prepare("DELETE FROM email_tokens WHERE user_id = ? AND purpose = 'verify'").run(row.user_id);
  const user = db.prepare("SELECT * FROM users WHERE id = ?").get(row.user_id);
  logEvent(req, "email_verified", { user });
  res.json({ ok: true, user: req.user?.id === user.id ? publicUser(user) : null });
});

api.post("/me/verify-email/resend", requireUser, (req, res) => {
  if (req.user.email_verified_at) return bad(res, "Votre adresse email est déjà confirmée.");
  if (!mailEnabled()) return bad(res, "L'envoi d'emails n'est pas encore activé sur la boutique.", 503);
  if (limit(`resend:${req.user.id}`, 3, 3600e3)) return bad(res, "Email déjà envoyé plusieurs fois : vérifiez vos spams, ou réessayez dans une heure.", 429);
  sendVerification(req, req.user);
  res.json({ ok: true });
});

api.post("/auth/register", (req, res) => {
  if (limit(`reg:${req.ip}`, 10, 3600e3) || limit("reg:all", 300, 3600e3)) return bad(res, "Trop de tentatives, réessayez plus tard.", 429);
  const name = clean(req.body.name, 80), email = clean(req.body.email, 120).toLowerCase(), password = String(req.body.password || "");
  const phone = clean(req.body.phone, 30);
  if (!name) return bad(res, "Indiquez votre nom.");
  if (!isEmail(email)) return bad(res, "Adresse email invalide.");
  const weak = passwordProblem(password, email);
  if (weak) return bad(res, weak);
  if (db.prepare("SELECT 1 FROM users WHERE email = ?").get(email)) return bad(res, "Un compte existe déjà avec cet email.", 409);
  const { lastInsertRowid } = db.prepare("INSERT INTO users (email, password_hash, name, phone) VALUES (?, ?, ?, ?)")
    .run(email, hashPassword(password), name, phone);
  const id = Number(lastInsertRowid);
  logEvent(req, "register", { user: { id, email } });
  sendVerification(req, { id, email, name });
  createSession(res, id);
  res.status(201).json({ user: publicUser(db.prepare("SELECT * FROM users WHERE id = ?").get(id)) });
});

api.post("/auth/login", (req, res) => {
  if (limit(`login:${req.ip}`, 20, 15 * 60e3)) return bad(res, "Trop de tentatives, réessayez dans quelques minutes.", 429);
  const email = clean(req.body.email, 120).toLowerCase();
  if (limit(`login-acct:${email}`, 10, 15 * 60e3)) return bad(res, "Trop de tentatives sur ce compte, réessayez dans quelques minutes.", 429);
  const user = db.prepare("SELECT * FROM users WHERE email = ?").get(email);
  if (!checkLogin(user, String(req.body.password || ""))) {
    logEvent(req, "login_failed", { user: null, email, detail: user ? "mot de passe incorrect" : "compte inconnu" });
    return bad(res, "Email ou mot de passe incorrect.", 401);
  }
  if (user.totp_secret) {
    if (!req.body.code) return res.status(401).json({ error: "Entrez le code à 6 chiffres de votre application d'authentification.", need2fa: true });
    const step = verifyTotp(user.totp_secret, req.body.code, user.totp_last);
    if (step < 0) {
      logEvent(req, "login_2fa_failed", { user });
      return res.status(401).json({ error: "Code incorrect ou expiré.", need2fa: true });
    }
    db.prepare("UPDATE users SET totp_last = ? WHERE id = ?").run(step, user.id);
  }
  logEvent(req, "login", { user, detail: user.totp_secret ? "avec 2FA" : "" });
  createSession(res, user.id);
  res.json({ user: publicUser(user) });
});

api.post("/auth/logout", (req, res) => { destroySession(req, res); res.json({ ok: true }); });

api.post("/me/2fa/setup", requireUser, (req, res) => {
  if (!isAdmin(req.user)) return bad(res, "Réservé aux administrateurs.", 403);
  if (req.user.totp_secret) return bad(res, "La double authentification est déjà active.");
  const secret = newSecret();
  db.prepare("UPDATE users SET totp_pending = ? WHERE id = ?").run(secret, req.user.id);
  const url = otpauthUrl(secret, req.user.email);
  res.set("Cache-Control", "no-store");
  res.json({ secret, url, qr: qrDataUrl(url) });
});

api.post("/me/2fa/enable", requireUser, (req, res) => {
  if (limit(`2fa:${req.user.id}`, 10, 15 * 60e3)) return bad(res, "Trop de tentatives, réessayez dans quelques minutes.", 429);
  const pending = req.user.totp_pending;
  if (!pending) return bad(res, "Recommencez la configuration.");
  const step = verifyTotp(pending, req.body.code, 0);
  if (step < 0) return bad(res, "Code incorrect. Vérifiez l'heure de votre téléphone et réessayez.");
  db.prepare("UPDATE users SET totp_secret = totp_pending, totp_pending = NULL, totp_last = ? WHERE id = ?").run(step, req.user.id);
  revokeOtherSessions(req, req.user.id);
  logEvent(req, "2fa_enabled");
  res.json({ user: publicUser(db.prepare("SELECT * FROM users WHERE id = ?").get(req.user.id)) });
});

api.post("/me/2fa/disable", requireUser, (req, res) => {
  if (limit(`2fa:${req.user.id}`, 10, 15 * 60e3)) return bad(res, "Trop de tentatives, réessayez dans quelques minutes.", 429);
  const u = req.user;
  if (!u.totp_secret) return bad(res, "La double authentification n'est pas active.");
  if (!verifyPassword(String(req.body.password || ""), u.password_hash)) return bad(res, "Mot de passe incorrect.", 401);
  const step = verifyTotp(u.totp_secret, req.body.code, u.totp_last);
  if (step < 0) return bad(res, "Code incorrect ou expiré.", 401);
  db.prepare("UPDATE users SET totp_secret = NULL, totp_pending = NULL, totp_last = 0 WHERE id = ?").run(u.id);
  logEvent(req, "2fa_disabled");
  res.json({ user: publicUser(db.prepare("SELECT * FROM users WHERE id = ?").get(u.id)) });
});

api.get("/admin/users", requireAdmin, (_req, res) => {
  const rows = db.prepare(`
    SELECT u.id, u.name, u.email, u.phone, u.city, u.address, u.created_at, u.is_admin, u.totp_secret IS NOT NULL AS tfa, u.email_verified_at,
      (SELECT COUNT(*) FROM orders o WHERE o.user_id = u.id) AS orders,
      (SELECT COALESCE(SUM(total), 0) FROM orders o WHERE o.user_id = u.id AND o.payment_status = 'paid') AS paid,
      (SELECT COUNT(*) FROM custom_requests c WHERE c.user_id = u.id) AS customs,
      (SELECT MAX(at) FROM security_events e WHERE e.user_id = u.id AND e.type = 'login') AS last_login
    FROM users u ORDER BY u.id DESC LIMIT 1000`).all();
  res.json({
    users: rows.map((u) => ({
      name: u.name, email: u.email, phone: u.phone, city: u.city, address: u.address, createdAt: u.created_at,
      isAdmin: u.is_admin === 1, twoFactor: !!u.tfa, emailVerified: !!u.email_verified_at, orders: u.orders, paid: u.paid / 1000, customs: u.customs, lastLogin: u.last_login,
    })),
  });
});

api.get("/admin/security-events", requireAdmin, (req, res) => {
  const type = clean(req.query.type, 40);
  const rows = type
    ? db.prepare("SELECT * FROM security_events WHERE type = ? ORDER BY id DESC LIMIT 300").all(type)
    : db.prepare("SELECT * FROM security_events ORDER BY id DESC LIMIT 300").all();
  const since = db.prepare(`SELECT
      SUM(type = 'login_failed') AS failed, SUM(type = 'login_2fa_failed') AS failed2fa, SUM(type = 'login') AS logins
    FROM security_events WHERE at > datetime('now', '-1 day')`).get();
  const admins = db.prepare("SELECT email, totp_secret IS NOT NULL AS twoFactor FROM users WHERE is_admin = 1").all();
  res.json({
    events: rows.map((r) => ({ at: r.at, type: r.type, email: r.email, ip: r.ip, detail: r.detail })),
    last24h: { failed: since.failed || 0, failed2fa: since.failed2fa || 0, logins: since.logins || 0 },
    admins: admins.map((a) => ({ email: a.email, twoFactor: !!a.twoFactor })),
  });
});

api.get("/me", (req, res) => res.json({ user: publicUser(req.user) }));

api.put("/me", requireUser, (req, res) => {
  const name = clean(req.body.name, 80);
  if (!name) return bad(res, "Indiquez votre nom.");
  db.prepare("UPDATE users SET name = ?, phone = ?, city = ?, address = ? WHERE id = ?")
    .run(name, clean(req.body.phone, 30), clean(req.body.city, 80), clean(req.body.address, 200), req.user.id);
  res.json({ user: publicUser(db.prepare("SELECT * FROM users WHERE id = ?").get(req.user.id)) });
});

api.put("/me/password", requireUser, (req, res) => {
  if (limit(`pw:${req.user.id}`, 10, 15 * 60e3)) return bad(res, "Trop de tentatives, réessayez dans quelques minutes.", 429);
  const next = String(req.body.next || "");
  if (!verifyPassword(String(req.body.current || ""), req.user.password_hash)) {
    logEvent(req, "password_change_failed");
    return bad(res, "Mot de passe actuel incorrect.", 401);
  }
  const weak = passwordProblem(next, req.user.email);
  if (weak) return bad(res, weak);
  db.prepare("UPDATE users SET password_hash = ? WHERE id = ?").run(hashPassword(next), req.user.id);
  revokeOtherSessions(req, req.user.id);
  logEvent(req, "password_changed");
  res.json({ ok: true });
});

function orderJSON(o, withToken = false) {
  const items = db.prepare("SELECT * FROM order_items WHERE order_id = ? ORDER BY id").all(o.id);
  return {
    number: o.number, status: o.status, paymentMethod: o.payment_method, paymentStatus: o.payment_status,
    name: o.name, email: o.email, phone: o.phone, city: o.city, address: o.address, note: o.note,
    subtotal: o.subtotal / 1000, deliveryFee: o.delivery_fee / 1000, total: o.total / 1000, hasUnpriced: !!o.has_unpriced,
    createdAt: o.created_at, paidAt: o.paid_at,
    items: items.map((i) => ({ productId: i.product_id, ref: i.ref, name: i.name, image: i.image, unitPrice: i.unit_price === null ? null : i.unit_price / 1000, qty: i.qty, color: i.color, note: i.note })),
    ...(withToken ? { accessToken: o.access_token } : {}),
  };
}

function findOrderFor(req) {
  const o = db.prepare("SELECT * FROM orders WHERE number = ?").get(clean(req.params.number, 40));
  if (!o) return null;
  const owner = req.user && o.user_id === req.user.id;
  const tokenOk = !!req.query.t && safeEqual(req.query.t, o.access_token);
  if (tokenOk && req.user && !o.user_id && o.email && o.email.toLowerCase() === req.user.email.toLowerCase()) {
    db.prepare("UPDATE orders SET user_id = ? WHERE id = ? AND user_id IS NULL").run(req.user.id, o.id);
  }
  return owner || tokenOk || isAdmin(req.user) ? o : null;
}

api.post("/orders", async (req, res) => {
  if (limit(`order:${req.ip}`, 30, 3600e3) || limit("order:all", 600, 3600e3)) return bad(res, "Trop de commandes, réessayez plus tard.", 429);
  const c = req.body.customer || {};
  const customer = {
    name: clean(c.name, 80), email: clean(c.email, 120).toLowerCase(), phone: clean(c.phone, 30),
    city: clean(c.city, 80), address: clean(c.address, 200), note: clean(c.note, 500),
  };
  if (!customer.name) return bad(res, "Indiquez votre nom.");
  if (!isPhone(customer.phone)) return bad(res, "Numéro de téléphone invalide.");
  if (!customer.city || !customer.address) return bad(res, "Indiquez votre ville et votre adresse de livraison.");
  if (customer.email && !isEmail(customer.email)) return bad(res, "Adresse email invalide.");
  if (!customer.email && req.user) customer.email = req.user.email;

  const method = req.body.paymentMethod === "online" ? "online" : "cash";
  const products = catalog();
  const rawItems = Array.isArray(req.body.items) ? req.body.items.slice(0, 50) : [];
  const items = [];
  for (const it of rawItems) {
    const p = products.get(String(it.id));
    const qty = Math.floor(Number(it.qty));
    if (!p) return bad(res, "Un article de votre panier n'existe plus. Merci de rafraîchir la page.");
    if (p.soldOut) return bad(res, `« ${p.name} » est épuisé.`);
    if (!(qty >= 1 && qty <= 20)) return bad(res, "Quantité invalide.");
    const color = clean(it.color, 40);
    if (color && p.colors?.length && !p.colors.some((x) => x.name === color)) return bad(res, `Couleur invalide pour « ${p.name} ».`);
    items.push({ p, qty, color, note: clean(it.note, 120), unit: hasPrice(p) ? toMillimes(p.price) : null });
  }
  if (!items.length) return bad(res, "Votre panier est vide.");

  const hasUnpriced = items.some((i) => i.unit === null);
  if (method === "online") {
    if (paymentMode() === "off") return bad(res, "Le paiement en ligne n'est pas disponible pour le moment.");
    if (hasUnpriced) return bad(res, "Certains articles sont « prix sur demande » : choisissez le paiement à la livraison.");
  }
  const subtotal = items.reduce((s, i) => s + (i.unit ?? 0) * i.qty, 0);
  const delivery = FREE_FROM !== null && subtotal >= FREE_FROM && !hasUnpriced ? 0 : DELIVERY_FEE;
  const total = subtotal + delivery;
  if (method === "online" && total <= 0) return bad(res, "Montant invalide.");

  const order = tx(() => {
    const r = db.prepare(`INSERT INTO orders (access_token, user_id, name, email, phone, city, address, note, payment_method, subtotal, delivery_fee, total, has_unpriced)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).run(
      randomBytes(18).toString("base64url"), req.user?.id ?? null, customer.name, customer.email, customer.phone,
      customer.city, customer.address, customer.note, method, subtotal, delivery, total, hasUnpriced ? 1 : 0);
    const id = Number(r.lastInsertRowid);
    db.prepare("UPDATE orders SET number = ? WHERE id = ?").run(`BS-${String(1000 + id)}`, id);
    const ins = db.prepare("INSERT INTO order_items (order_id, product_id, ref, name, image, unit_price, qty, color, note) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)");
    for (const i of items) ins.run(id, i.p.id, i.p.ref || "", i.p.name, i.p.images?.[0] || "", i.unit, i.qty, i.color, i.note);
    if (req.user && !req.user.address) {
      db.prepare("UPDATE users SET phone = COALESCE(NULLIF(phone, ''), ?), city = ?, address = ? WHERE id = ?")
        .run(customer.phone, customer.city, customer.address, req.user.id);
    }
    return db.prepare("SELECT * FROM orders WHERE id = ?").get(id);
  });

  const out = { order: orderJSON(order, true) };
  if (method === "online") {
    try { out.payUrl = await startPayment(order); }
    catch (e) {
      console.error("[paiement]", e.message);
      out.paymentError = "Le paiement en ligne n'a pas pu démarrer. Vous pouvez réessayer depuis la page de la commande.";
    }
  }
  out.order = orderJSON(db.prepare("SELECT * FROM orders WHERE id = ?").get(order.id), true);
  res.status(201).json(out);
});

async function startPayment(order) {
  if (paymentMode() === "mock") {
    db.prepare("UPDATE orders SET payment_status = 'pending', payment_ref = ?, updated_at = datetime('now') WHERE id = ?").run(`mock_${order.number}`, order.id);
    return `${BASE_URL}/api/payments/mock/${order.number}?t=${order.access_token}`;
  }
  const { payUrl, paymentRef } = await initPayment({ order, baseUrl: BASE_URL });
  db.prepare("UPDATE orders SET payment_status = 'pending', payment_ref = ?, updated_at = datetime('now') WHERE id = ?").run(paymentRef, order.id);
  return payUrl;
}

api.get("/orders/:number", (req, res) => {
  const o = findOrderFor(req);
  if (!o) return bad(res, "Commande introuvable.", 404);
  res.json({ order: orderJSON(o) });
});

api.post("/orders/:number/pay", async (req, res) => {
  const o = findOrderFor(req);
  if (!o) return bad(res, "Commande introuvable.", 404);
  if (o.payment_method !== "online" || o.payment_status === "paid" || o.status === "cancelled") return bad(res, "Cette commande ne peut pas être payée en ligne.");
  try { res.json({ payUrl: await startPayment(o) }); }
  catch (e) { console.error("[paiement]", e.message); bad(res, "Le paiement en ligne n'a pas pu démarrer. Réessayez plus tard.", 502); }
});

api.get("/me/orders", requireUser, (req, res) => {
  const rows = db.prepare("SELECT * FROM orders WHERE user_id = ? ORDER BY id DESC LIMIT 100").all(req.user.id);
  res.json({ orders: rows.map((o) => orderJSON(o)) });
});

api.get("/payments/konnect/webhook", async (req, res) => {
  const ref = clean(req.query.payment_ref, 100);
  const o = ref && db.prepare("SELECT * FROM orders WHERE payment_ref = ?").get(ref);
  if (!o) return res.redirect(303, "/");
  try {
    const p = await getPayment(ref);
    if (p.paid && Number(p.reached ?? p.amount) >= o.total && (!p.orderId || p.orderId === o.number)) markPaid(o);
    else if (o.payment_status !== "paid") db.prepare("UPDATE orders SET payment_status = 'failed', updated_at = datetime('now') WHERE id = ?").run(o.id);
  } catch (e) { console.error("[webhook]", e.message); }
  res.redirect(303, `/commande/${o.number}?t=${o.access_token}&retour=1`);
});

function markPaid(o) {
  db.prepare("UPDATE orders SET payment_status = 'paid', paid_at = COALESCE(paid_at, datetime('now')), status = CASE WHEN status = 'new' THEN 'confirmed' ELSE status END, updated_at = datetime('now') WHERE id = ?").run(o.id);
}

api.get("/payments/mock/:number", (req, res) => {
  if (paymentMode() !== "mock") return res.status(404).end();
  const o = findOrderFor(req);
  if (!o) return res.status(404).send("Commande introuvable");
  const t = encodeURIComponent(req.query.t || "");
  res.type("html").send(`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Paiement de test</title>
<body style="font-family:system-ui;background:#f3ede5;display:grid;place-items:center;min-height:100vh;margin:0">
<div style="background:#fff;padding:2rem;border-radius:16px;max-width:380px;width:90%;text-align:center;box-shadow:0 10px 30px #0001">
<p style="color:#b45309;font-weight:600;font-size:.8rem;text-transform:uppercase;letter-spacing:.1em">Mode test — aucun vrai paiement</p>
<h2 style="margin:.3rem 0">Commande ${o.number}</h2><p style="font-size:1.6rem;margin:.5rem 0 1.5rem"><b>${(o.total / 1000).toFixed(3).replace(".", ",")} TND</b></p>
<p style="color:#666;font-size:.9rem">Avec une clé Konnect, le client verrait ici la page de paiement Konnect (carte bancaire, e-DINAR, wallet).</p>
<form method="post" action="/api/payments/mock/${o.number}/done?t=${t}&ok=1"><button style="width:100%;padding:.9rem;border:0;border-radius:99px;background:#1f9d55;color:#fff;font-size:1rem;cursor:pointer">Simuler un paiement réussi</button></form>
<form method="post" action="/api/payments/mock/${o.number}/done?t=${t}&ok=0" style="margin-top:.6rem"><button style="width:100%;padding:.9rem;border:1px solid #ccc;border-radius:99px;background:#fff;font-size:1rem;cursor:pointer">Simuler un échec</button></form>
</div></body>`);
});
function mockDone(req, res) {
  if (paymentMode() !== "mock") return res.status(404).end();
  const o = findOrderFor(req);
  if (!o) return res.status(404).send("Commande introuvable");
  if (req.query.ok === "1") markPaid(o);
  else db.prepare("UPDATE orders SET payment_status = 'failed', updated_at = datetime('now') WHERE id = ?").run(o.id);
  res.redirect(303, `/commande/${o.number}?t=${o.access_token}&retour=1`);
}

api.get("/admin/orders", requireAdmin, (req, res) => {
  const status = clean(req.query.status, 20);
  const rows = status
    ? db.prepare("SELECT * FROM orders WHERE status = ? ORDER BY id DESC LIMIT 500").all(status)
    : db.prepare("SELECT * FROM orders ORDER BY id DESC LIMIT 500").all();
  const stats = db.prepare(`SELECT
      COUNT(*) AS orders,
      SUM(CASE WHEN status = 'new' THEN 1 ELSE 0 END) AS pending,
      SUM(CASE WHEN payment_status = 'paid' THEN total ELSE 0 END) AS paid,
      (SELECT COUNT(*) FROM users) AS customers
    FROM orders`).get();
  res.json({ orders: rows.map((o) => orderJSON(o)), stats: { ...stats, paid: (stats.paid || 0) / 1000 } });
});

api.patch("/admin/orders/:number", requireAdmin, (req, res) => {
  const o = db.prepare("SELECT * FROM orders WHERE number = ?").get(clean(req.params.number, 40));
  if (!o) return bad(res, "Commande introuvable.", 404);
  const status = req.body.status, pay = req.body.paymentStatus;
  if (status && !["new", "confirmed", "shipped", "delivered", "cancelled"].includes(status)) return bad(res, "Statut invalide.");
  if (pay && !["unpaid", "pending", "paid", "failed", "refunded"].includes(pay)) return bad(res, "Statut de paiement invalide.");
  db.prepare(`UPDATE orders SET status = COALESCE(?, status), payment_status = COALESCE(?, payment_status),
    paid_at = CASE WHEN ? = 'paid' THEN COALESCE(paid_at, datetime('now')) ELSE paid_at END, updated_at = datetime('now') WHERE id = ?`)
    .run(status || null, pay || null, pay || null, o.id);
  logEvent(req, "admin_order", { detail: `${o.number} : ${[status && `statut → ${status}`, pay && `paiement → ${pay}`].filter(Boolean).join(", ")}` });
  res.json({ order: orderJSON(db.prepare("SELECT * FROM orders WHERE id = ?").get(o.id)) });
});

api.get("/admin/products", requireAdmin, (_req, res) => {
  const ov = overrides();
  res.json({
    products: [...baseProducts().values()].map((p) => {
      const o = ov.get(p.id);
      return {
        id: p.id, ref: p.ref || "", name: p.name, category: p.category, image: p.images?.[0] || "",
        price: o ? o.price : (typeof p.price === "number" ? p.price : null),
        oldPrice: o ? o.oldPrice : (typeof p.oldPrice === "number" ? p.oldPrice : null),
        soldOut: o ? o.soldOut : !!p.soldOut,
        modified: !!o, updatedAt: o?.updatedAt || null,
        original: { price: typeof p.price === "number" ? p.price : null, oldPrice: typeof p.oldPrice === "number" ? p.oldPrice : null, soldOut: !!p.soldOut },
      };
    }),
  });
});

function parseTnd(v) {
  if (v === null || v === undefined || v === "") return { ok: true, value: null };
  const n = Number(String(v).replace(",", "."));
  if (!Number.isFinite(n) || n < 0 || n >= 100000) return { ok: false };
  return { ok: true, value: toMillimes(n) };
}

api.put("/admin/products/:id", requireAdmin, (req, res) => {
  const p = baseProducts().get(clean(req.params.id, 80));
  if (!p) return bad(res, "Produit introuvable.", 404);
  const price = parseTnd(req.body.price), old = parseTnd(req.body.oldPrice);
  if (!price.ok) return bad(res, "Prix invalide.");
  if (!old.ok) return bad(res, "Ancien prix invalide.");
  if (old.value !== null && (price.value === null || old.value <= price.value)) return bad(res, "L'ancien prix doit être plus élevé que le prix actuel.");
  if (typeof req.body.soldOut !== "boolean") return bad(res, "Disponibilité invalide.");
  db.prepare(`INSERT INTO product_overrides (product_id, price, old_price, sold_out, updated_at) VALUES (?, ?, ?, ?, datetime('now'))
    ON CONFLICT(product_id) DO UPDATE SET price = excluded.price, old_price = excluded.old_price, sold_out = excluded.sold_out, updated_at = excluded.updated_at`)
    .run(p.id, price.value, old.value, req.body.soldOut ? 1 : 0);
  const tnd = (m) => (m === null ? "sur demande" : `${m / 1000} TND`);
  logEvent(req, "admin_product", { detail: `${p.ref || p.id} ${p.name} : prix ${tnd(price.value)}${old.value !== null ? `, ancien ${tnd(old.value)}` : ""}, ${req.body.soldOut ? "épuisé" : "en stock"}` });
  res.json({ ok: true });
});

api.delete("/admin/products/:id", requireAdmin, (req, res) => {
  const pid = clean(req.params.id, 80);
  db.prepare("DELETE FROM product_overrides WHERE product_id = ?").run(pid);
  logEvent(req, "admin_product", { detail: `${pid} : valeurs d'origine rétablies` });
  res.json({ ok: true });
});

const UPLOADS = resolve(root, process.env.UPLOADS_DIR || "data/uploads");
mkdirSync(UPLOADS, { recursive: true });
const CUSTOM_TYPES = ["set", "etui", "vide-poche", "porte-cles", "charms", "autre"];

function cleanCharms(c) {
  if (!c || typeof c !== "object" || !Array.isArray(c.items)) return null;
  const items = c.items.slice(0, 6).map((i) => ({
    shape: clean(i?.shape, 30), color: clean(i?.color, 30), finish: clean(i?.finish, 20), text: clean(i?.text, 12),
  })).filter((i) => i.shape);
  if (!items.length) return null;
  return { metal: clean(c.metal, 20), clasp: clean(c.clasp, 30), items };
}
const CUSTOM_STATUS = ["new", "quoted", "accepted", "in_progress", "done", "cancelled"];
const PNG_SIG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

function saveImage(dataUrl, maxBytes) {
  if (!dataUrl) return null;
  const m = /^data:image\/(png|jpeg);base64,([A-Za-z0-9+/=]+)$/.exec(String(dataUrl));
  if (!m) throw Object.assign(new Error("Image invalide."), { status: 400 });
  const buf = Buffer.from(m[2], "base64");
  if (buf.length > maxBytes) throw Object.assign(new Error("Image trop lourde."), { status: 413 });
  const isPng = buf.subarray(0, 8).equals(PNG_SIG);
  const isJpg = buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  if (!isPng && !isJpg) throw Object.assign(new Error("Format d'image non supporté."), { status: 400 });
  const name = `${randomBytes(16).toString("hex")}.${isPng ? "png" : "jpg"}`;
  writeFileSync(resolve(UPLOADS, name), buf);
  return name;
}

function customJSON(r, withToken = false) {
  return {
    number: r.number, status: r.status, createdAt: r.created_at,
    name: r.name, email: r.email, phone: r.phone, city: r.city,
    productType: r.product_type, baseColor: r.base_color, motifs: JSON.parse(r.motifs || "[]"),
    charms: r.charms ? JSON.parse(r.charms) : null,
    text: r.text_to_write, details: r.details, qty: r.qty, budget: r.budget, deadline: r.deadline,
    hasSketch: !!r.sketch_file, hasReference: !!r.reference_file,
    quote: r.quote === null ? null : r.quote / 1000, adminNote: r.admin_note,
    ...(withToken ? { accessToken: r.access_token } : {}),
  };
}
function findCustomFor(req) {
  const r = db.prepare("SELECT * FROM custom_requests WHERE number = ?").get(clean(req.params.number, 40));
  if (!r) return null;
  const tokenOk = !!req.query.t && safeEqual(req.query.t, r.access_token);
  if (tokenOk && req.user && !r.user_id && r.email && r.email.toLowerCase() === req.user.email.toLowerCase()) {
    db.prepare("UPDATE custom_requests SET user_id = ? WHERE id = ? AND user_id IS NULL").run(req.user.id, r.id);
  }
  const ok = (req.user && r.user_id === req.user.id) || tokenOk || isAdmin(req.user);
  return ok ? r : null;
}

api.post("/custom-requests", (req, res) => {
  if (limit(`custom:${req.ip}`, 10, 3600e3) || limit("custom:all", 150, 3600e3)) return bad(res, "Trop de demandes, réessayez plus tard.", 429);
  const b = req.body || {}, c = b.customer || {};
  const name = clean(c.name, 80), phone = clean(c.phone, 30), email = clean(c.email, 120).toLowerCase() || (req.user?.email ?? "");
  if (!name) return bad(res, "Indiquez votre nom.");
  if (!isPhone(phone)) return bad(res, "Numéro de téléphone invalide.");
  if (email && !isEmail(email)) return bad(res, "Adresse email invalide.");
  const type = CUSTOM_TYPES.includes(b.productType) ? b.productType : null;
  if (!type) return bad(res, "Choisissez le type de pièce.");
  const motifs = (Array.isArray(b.motifs) ? b.motifs : []).slice(0, 20).map((m) => clean(m, 40)).filter(Boolean);
  const details = clean(b.details, 2000), text = clean(b.text, 120);
  const charms = type === "charms" ? cleanCharms(b.charms) : null;
  if (type === "charms" && !charms) return bad(res, "Ajoutez au moins un charm.");
  if (!b.sketch && !b.reference && !details && !text && !motifs.length && !charms) return bad(res, "Dessinez ou décrivez votre idée pour que nous puissions la réaliser.");
  const qty = Math.min(50, Math.max(1, Math.floor(Number(b.qty) || 1)));
  let sketch = null, reference = null;
  try {
    sketch = saveImage(b.sketch, 4 * 1024 * 1024);
    reference = saveImage(b.reference, 3 * 1024 * 1024);
  } catch (e) { return bad(res, e.message, e.status || 400); }
  const r = tx(() => {
    const ins = db.prepare(`INSERT INTO custom_requests (access_token, user_id, name, email, phone, city, product_type, base_color, motifs, text_to_write, details, qty, budget, deadline, sketch_file, reference_file, charms)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).run(
      randomBytes(18).toString("base64url"), req.user?.id ?? null, name, email, phone, clean(c.city, 80), type, clean(b.baseColor, 40),
      JSON.stringify(motifs), text, details, qty, clean(b.budget, 40), clean(b.deadline, 20), sketch, reference, charms ? JSON.stringify(charms) : "");
    const id = Number(ins.lastInsertRowid);
    db.prepare("UPDATE custom_requests SET number = ? WHERE id = ?").run(`SM-${1000 + id}`, id);
    return db.prepare("SELECT * FROM custom_requests WHERE id = ?").get(id);
  });
  res.status(201).json({ request: customJSON(r, true) });
});

api.get("/custom-requests/:number", (req, res) => {
  const r = findCustomFor(req);
  if (!r) return bad(res, "Demande introuvable.", 404);
  res.json({ request: customJSON(r) });
});

api.get("/custom-requests/:number/:kind", (req, res) => {
  if (!["sketch", "reference"].includes(req.params.kind)) return res.status(404).end();
  const r = findCustomFor(req);
  const file = r && (req.params.kind === "sketch" ? r.sketch_file : r.reference_file);
  if (!file || !/^[a-f0-9]{32}\.(png|jpg)$/.test(file) || !existsSync(resolve(UPLOADS, file))) return res.status(404).end();
  res.set("Cache-Control", "private, max-age=3600");
  res.sendFile(resolve(UPLOADS, file));
});

api.get("/me/custom-requests", requireUser, (req, res) => {
  const rows = db.prepare("SELECT * FROM custom_requests WHERE user_id = ? ORDER BY id DESC LIMIT 100").all(req.user.id);
  res.json({ requests: rows.map((r) => customJSON(r)) });
});

api.get("/admin/custom-requests", requireAdmin, (req, res) => {
  const st = clean(req.query.status, 20);
  const rows = st
    ? db.prepare("SELECT * FROM custom_requests WHERE status = ? ORDER BY id DESC LIMIT 300").all(st)
    : db.prepare("SELECT * FROM custom_requests ORDER BY id DESC LIMIT 300").all();
  res.json({ requests: rows.map((r) => customJSON(r)) });
});

api.patch("/admin/custom-requests/:number", requireAdmin, (req, res) => {
  const r = db.prepare("SELECT * FROM custom_requests WHERE number = ?").get(clean(req.params.number, 40));
  if (!r) return bad(res, "Demande introuvable.", 404);
  const { status } = req.body;
  if (status && !CUSTOM_STATUS.includes(status)) return bad(res, "Statut invalide.");
  let quote = r.quote;
  if ("quote" in req.body) {
    const q = req.body.quote;
    if (q === null || q === "") quote = null;
    else if (Number.isFinite(Number(q)) && Number(q) >= 0 && Number(q) < 100000) quote = toMillimes(q);
    else return bad(res, "Devis invalide.");
  }
  const note = "adminNote" in req.body ? clean(req.body.adminNote, 1000) : r.admin_note;
  db.prepare("UPDATE custom_requests SET status = COALESCE(?, status), quote = ?, admin_note = ?, updated_at = datetime('now') WHERE id = ?")
    .run(status || null, quote, note, r.id);
  logEvent(req, "admin_custom", { detail: `${r.number} : ${[status && `statut → ${status}`, "quote" in req.body && `devis → ${quote === null ? "aucun" : quote / 1000 + " TND"}`].filter(Boolean).join(", ") || "note"}` });
  res.json({ request: customJSON(db.prepare("SELECT * FROM custom_requests WHERE id = ?").get(r.id)) });
});

api.use((_req, res) => bad(res, "Introuvable.", 404));
api.use((err, _req, res, _next) => {
  if (err.type === "entity.parse.failed") return bad(res, "Requête invalide.");
  if (err.type === "entity.too.large") return bad(res, "Fichier trop lourd.", 413);
  console.error(err);
  bad(res, "Erreur serveur. Réessayez plus tard.", 500);
});

app.get("/{*page}", (req, res, next) => {
  if (/^\/(css|js|images|api)\//.test(req.path) || /\.[a-z0-9]+$/i.test(req.path) || /\/\./.test(req.path)) return next();
  res.sendFile(resolve(root, "index.html"));
});

app.use((_req, res) => res.status(404).type("text").send("Page introuvable"));
app.use((err, _req, res, _next) => {
  if (err.status && err.status < 500) return res.status(err.status).type("text").send("Requête invalide");
  console.error(err);
  res.status(500).type("text").send("Erreur serveur");
});

app.listen(PORT, HOST, () => {
  console.log(`Bidi Studio → ${BASE_URL}  (paiement en ligne : ${paymentMode()})`);
  if (!db.prepare("SELECT 1 FROM users WHERE is_admin = 1").get()) console.log("Astuce : créez votre compte sur le site puis lancez « npm run admin -- add votre@email » pour accéder à /admin");
});
