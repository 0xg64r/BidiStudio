import { randomBytes, scryptSync, timingSafeEqual, createHash } from "node:crypto";
import { db } from "./db.js";

const COOKIE = "bidi_sid";
const SESSION_DAYS = 30;
const secureCookie = (process.env.BASE_URL || "").startsWith("https://");

export function hashPassword(pw) {
  const salt = randomBytes(16);
  const hash = scryptSync(pw, salt, 64);
  return `scrypt$${salt.toString("hex")}$${hash.toString("hex")}`;
}

export const MAX_PASSWORD = 200;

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
  const expires = Date.now() + SESSION_DAYS * 864e5;
  db.prepare("INSERT INTO sessions (token, user_id, expires_at) VALUES (?, ?, ?)").run(token, userId, expires);
  res.cookie(COOKIE, token, { httpOnly: true, sameSite: "lax", secure: secureCookie, maxAge: SESSION_DAYS * 864e5, path: "/" });
}

export function revokeOtherSessions(req, userId) {
  db.prepare("DELETE FROM sessions WHERE user_id = ? AND token != ?").run(userId, readCookie(req) || "");
}

export function destroySession(req, res) {
  const token = readCookie(req);
  if (token) db.prepare("DELETE FROM sessions WHERE token = ?").run(token);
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
      WHERE s.token = ? AND s.expires_at > ?`).get(token, Date.now());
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
  isAdmin: isAdmin(u), createdAt: u.created_at,
});

setInterval(() => db.prepare("DELETE FROM sessions WHERE expires_at < ?").run(Date.now()), 6 * 3600e3).unref();
