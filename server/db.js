import { DatabaseSync } from "node:sqlite";
import { createHash } from "node:crypto";
import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const file = process.env.DB_FILE || resolve(root, "data/shop.db");
mkdirSync(dirname(file), { recursive: true });

export const db = new DatabaseSync(file);
db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS users (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    email         TEXT NOT NULL UNIQUE COLLATE NOCASE,
    password_hash TEXT NOT NULL,
    name          TEXT NOT NULL,
    phone         TEXT NOT NULL DEFAULT '',
    city          TEXT NOT NULL DEFAULT '',
    address       TEXT NOT NULL DEFAULT '',
    created_at    TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS sessions (
    token      TEXT PRIMARY KEY,
    user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    expires_at INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS orders (
    id               INTEGER PRIMARY KEY AUTOINCREMENT,
    number           TEXT UNIQUE,
    access_token     TEXT NOT NULL,
    user_id          INTEGER REFERENCES users(id) ON DELETE SET NULL,
    name             TEXT NOT NULL,
    email            TEXT NOT NULL DEFAULT '',
    phone            TEXT NOT NULL,
    city             TEXT NOT NULL,
    address          TEXT NOT NULL,
    note             TEXT NOT NULL DEFAULT '',
    payment_method   TEXT NOT NULL CHECK (payment_method IN ('cash', 'online')),
    payment_status   TEXT NOT NULL DEFAULT 'unpaid' CHECK (payment_status IN ('unpaid', 'pending', 'paid', 'failed', 'refunded')),
    status           TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'confirmed', 'shipped', 'delivered', 'cancelled')),
    subtotal         INTEGER NOT NULL,
    delivery_fee     INTEGER NOT NULL,
    total            INTEGER NOT NULL,
    has_unpriced     INTEGER NOT NULL DEFAULT 0,
    payment_ref      TEXT,
    paid_at          TEXT,
    created_at       TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at       TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE INDEX IF NOT EXISTS orders_user ON orders(user_id);
  CREATE INDEX IF NOT EXISTS orders_ref ON orders(payment_ref);

  CREATE TABLE IF NOT EXISTS custom_requests (
    id             INTEGER PRIMARY KEY AUTOINCREMENT,
    number         TEXT UNIQUE,
    access_token   TEXT NOT NULL,
    user_id        INTEGER REFERENCES users(id) ON DELETE SET NULL,
    name           TEXT NOT NULL,
    email          TEXT NOT NULL DEFAULT '',
    phone          TEXT NOT NULL,
    city           TEXT NOT NULL DEFAULT '',
    product_type   TEXT NOT NULL,
    base_color     TEXT NOT NULL DEFAULT '',
    motifs         TEXT NOT NULL DEFAULT '[]',
    text_to_write  TEXT NOT NULL DEFAULT '',
    details        TEXT NOT NULL DEFAULT '',
    qty            INTEGER NOT NULL DEFAULT 1,
    budget         TEXT NOT NULL DEFAULT '',
    deadline       TEXT NOT NULL DEFAULT '',
    sketch_file    TEXT,
    reference_file TEXT,
    status         TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'quoted', 'accepted', 'in_progress', 'done', 'cancelled')),
    quote          INTEGER,
    admin_note     TEXT NOT NULL DEFAULT '',
    created_at     TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at     TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE INDEX IF NOT EXISTS custom_user ON custom_requests(user_id);

  CREATE TABLE IF NOT EXISTS order_items (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id    INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    product_id  TEXT NOT NULL,
    ref         TEXT NOT NULL DEFAULT '',
    name        TEXT NOT NULL,
    image       TEXT NOT NULL DEFAULT '',
    unit_price  INTEGER,
    qty         INTEGER NOT NULL,
    color       TEXT NOT NULL DEFAULT '',
    note        TEXT NOT NULL DEFAULT ''
  );
`);

const customCols = db.prepare("PRAGMA table_info(custom_requests)").all().map((c) => c.name);
if (!customCols.includes("charms")) db.exec("ALTER TABLE custom_requests ADD COLUMN charms TEXT NOT NULL DEFAULT ''");

db.exec(`CREATE TABLE IF NOT EXISTS product_overrides (
  product_id TEXT PRIMARY KEY,
  price      INTEGER,
  old_price  INTEGER,
  sold_out   INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
)`);

const userCols = db.prepare("PRAGMA table_info(users)").all().map((c) => c.name);
if (!userCols.includes("is_admin")) {
  db.exec("ALTER TABLE users ADD COLUMN is_admin INTEGER NOT NULL DEFAULT 0");
  const legacy = (process.env.ADMIN_EMAILS || "").split(",").map((e) => e.trim().toLowerCase()).filter(Boolean);
  const promote = db.prepare("UPDATE users SET is_admin = 1 WHERE lower(email) = ?");
  for (const email of legacy) promote.run(email);
}

for (const [col, type] of [["totp_secret", "TEXT"], ["totp_pending", "TEXT"], ["totp_last", "INTEGER NOT NULL DEFAULT 0"]]) {
  if (!db.prepare("PRAGMA table_info(users)").all().some((c) => c.name === col)) db.exec(`ALTER TABLE users ADD COLUMN ${col} ${type}`);
}

db.exec(`CREATE TABLE IF NOT EXISTS security_events (
  id      INTEGER PRIMARY KEY AUTOINCREMENT,
  at      TEXT NOT NULL DEFAULT (datetime('now')),
  type    TEXT NOT NULL,
  user_id INTEGER,
  email   TEXT NOT NULL DEFAULT '',
  ip      TEXT NOT NULL DEFAULT '',
  detail  TEXT NOT NULL DEFAULT ''
);
CREATE INDEX IF NOT EXISTS security_events_at ON security_events(at)`);

if (!db.prepare("PRAGMA table_info(users)").all().some((c) => c.name === "email_verified_at")) {
  db.exec("ALTER TABLE users ADD COLUMN email_verified_at TEXT");
}
db.exec(`CREATE TABLE IF NOT EXISTS email_tokens (
  token_hash TEXT PRIMARY KEY,
  user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  purpose    TEXT NOT NULL,
  expires_at INTEGER NOT NULL
)`);

export const sha256 = (s) => createHash("sha256").update(String(s)).digest("hex");

if (db.prepare("PRAGMA user_version").get().user_version < 1) {
  const rows = db.prepare("SELECT token FROM sessions").all();
  const upd = db.prepare("UPDATE sessions SET token = ? WHERE token = ?");
  db.exec("BEGIN");
  for (const r of rows) upd.run(sha256(r.token), r.token);
  db.exec("PRAGMA user_version = 1");
  db.exec("COMMIT");
}

export function tx(fn) {
  db.exec("BEGIN");
  try { const r = fn(); db.exec("COMMIT"); return r; }
  catch (e) { db.exec("ROLLBACK"); throw e; }
}
