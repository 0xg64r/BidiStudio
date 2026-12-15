import { randomBytes, scryptSync, timingSafeEqual, createHash } from "node:crypto";
import { db, sha256 } from "./db.js";

const COOKIE = "bidi_sid";
const SESSION_DAYS = 30;
const ADMIN_SESSION_HOURS = 12;
const secureCookie = (process.env.BASE_URL || "").startsWith("https://");

export function hashPassword(pw) {
  const salt = randomBytes(16);
  const hash = scryptSync(pw, salt, 64);
  return `scrypt$${salt.toString("hex")}$${hash.toString("hex")}`;
}

export const MAX_PASSWORD = 200;

const COMMON = new Set(`password password1 password12 password123 motdepasse motdepasse1 azerty azerty123 azertyuiop qwerty qwerty123 qwertyuiop
12345678 123456789 1234567890 0123456789 87654321 11111111 00000000 12341234 123123123 11223344 iloveyou iloveyou1 sunshine princess
football baseball welcome welcome1 admin123 administrator letmein letmein1 abc12345 abcd1234 trustno1 dragon123 monkey123 bonjour bonjour1
bonjour123 soleil123 tunisie tunisie123 tunis123 tounes123 bidistudio bidi1234 passw0rd p@ssw0rd changeme secret123 jesuis123 loveyou1`.split(/\s+/));

export function passwordProblem(pw, email = "") {
  const p = String(pw);
  if (p.length < 8) return "Le mot de passe doit contenir au moins 8 caractères.";
  if (p.length > MAX_PASSWORD) return "Mot de passe trop long.";
  const low = p.toLowerCase(), local = String(email).toLowerCase().split("@")[0];
  if (COMMON.has(low) || /^(.)\1+$/.test(p) || /^(0123456789|123456789|abcdefgh|azertyui|qwertyui)/.test(low)) return "Ce mot de passe est trop courant : choisissez-en un plus difficile à deviner.";
  if (local.length >= 4 && low.includes(local)) return "Le mot de passe ne doit pas contenir votre email.";
  return null;
}

export function safeEqual(a, b) {
  const x = createHash("sha256").update(String(a ?? "")).digest(), y = createHash("sha256").update(String(b ?? "")).digest();
  return timingSafeEqual(x, y) && String(a ?? "") === String(b ?? "");
}

export function verifyPassword(pw, stored) {
  if (String(pw).length > MAX_PASSWORD) return false;
  const [algo, saltHex, hashHex] = String(stored).split("$");
  if (algo !== "scrypt" || !saltHex || !hashHex) return false;
  const expected = Buffer.from(hashHex, "hex");
  const actual = scryptSync(pw, Buffer.from(saltHex, "hex"), expected.length);
  return timingSafeEqual(actual, expected);
}

const DUMMY_HASH = hashPassword(randomBytes(12).toString("hex"));
export const checkLogin = (user, pw) => verifyPassword(pw, user ? user.password_hash : DUMMY_HASH) && !!user;

export function createSession(res, userId) {
  const token = randomBytes(32).toString("base64url");
  const admin = db.prepare("SELECT is_admin FROM users WHERE id = ?").get(userId)?.is_admin === 1;
  const life = admin ? ADMIN_SESSION_HOURS * 3600e3 : SESSION_DAYS * 864e5;
  db.prepare("INSERT INTO sessions (token, user_id, expires_at) VALUES (?, ?, ?)").run(sha256(token), userId, Date.now() + life);
  res.cookie(COOKIE, token, { httpOnly: true, sameSite: "lax", secure: secureCookie, maxAge: life, path: "/" });
}

export function revokeOtherSessions(req, userId) {
  db.prepare("DELETE FROM sessions WHERE user_id = ? AND token != ?").run(userId, sha256(readCookie(req) || ""));
}

export function destroySession(req, res) {
  const token = readCookie(req);
  if (token) db.prepare("DELETE FROM sessions WHERE token = ?").run(sha256(token));
  res.clearCookie(COOKIE, { httpOnly: true, sameSite: "lax", secure: secureCookie, path: "/" });
}

function readCookie(req) {
  const raw = req.headers.cookie || "";
  for (const part of raw.split(";")) {
    const [k, ...v] = part.trim().split("=");
    if (k === COOKIE) return decodeURIComponent(v.join("="));
  }
  return null;
}

export const isAdmin = (user) => !!user && user.is_admin === 1;

export function loadUser(req, _res, next) {
  req.user = null;
  const token = readCookie(req);
  if (token) {
    const row = db.prepare(`
      SELECT u.* FROM sessions s JOIN users u ON u.id = s.user_id
      WHERE s.token = ? AND s.expires_at > ?`).get(sha256(token), Date.now());
    if (row) req.user = row;
  }
  next();
}

export function requireUser(req, res, next) {
  if (!req.user) return res.status(401).json({ error: "Veuillez vous connecter." });
  next();
}

export function requireAdmin(req, res, next) {
  if (!isAdmin(req.user)) return res.status(403).json({ error: "Accès réservé à l'administration." });
  next();
}

export const publicUser = (u) => u && ({
  id: u.id, email: u.email, name: u.name, phone: u.phone, city: u.city, address: u.address,
  isAdmin: isAdmin(u), twoFactor: !!u.totp_secret, emailVerified: !!u.email_verified_at, createdAt: u.created_at,
});

setInterval(() => {
  db.prepare("DELETE FROM sessions WHERE expires_at < ?").run(Date.now());
  db.prepare("DELETE FROM email_tokens WHERE expires_at < ?").run(Date.now());
}, 6 * 3600e3).unref();
