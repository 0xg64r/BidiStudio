import { db } from "./db.js";

const insert = db.prepare("INSERT INTO security_events (type, user_id, email, ip, detail) VALUES (?, ?, ?, ?, ?)");

export function logEvent(req, type, { user = req?.user, email = "", detail = "" } = {}) {
  try {
    insert.run(type, user?.id ?? null, String(user?.email || email || "").slice(0, 120), String(req?.ip || "").slice(0, 64), String(detail).slice(0, 300));
  } catch (e) { console.error("[journal]", e.message); }
}

const prune = () => db.prepare("DELETE FROM security_events WHERE at < datetime('now', '-180 days')").run();
prune();
setInterval(prune, 24 * 3600e3).unref();
