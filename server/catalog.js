import { readFileSync, statSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";
import { db } from "./db.js";

const file = process.env.CATALOG_FILE || resolve(dirname(fileURLToPath(import.meta.url)), "../js/products.js");
let cache = { mtime: 0, products: new Map() };

function baseCatalog() {
  const mtime = statSync(file).mtimeMs;
  if (mtime !== cache.mtime) {
    const ctx = {};
    vm.createContext(ctx);
    vm.runInContext(`${readFileSync(file, "utf8")}\n;this.__P = PRODUCTS;`, ctx, { timeout: 1000 });
    cache = { mtime, products: new Map(ctx.__P.map((p) => [p.id, p])) };
  }
  return cache.products;
}

export function overrides() {
  const out = new Map();
  for (const r of db.prepare("SELECT * FROM product_overrides").all()) {
    out.set(r.product_id, {
      price: r.price === null ? null : r.price / 1000,
      oldPrice: r.old_price === null ? null : r.old_price / 1000,
      soldOut: r.sold_out === 1,
      updatedAt: r.updated_at,
    });
  }
  return out;
}

export function catalog() {
  const base = baseCatalog(), ov = overrides(), merged = new Map();
  for (const [id, p] of base) {
    const o = ov.get(id);
    merged.set(id, o ? { ...p, price: o.price, oldPrice: o.oldPrice ?? undefined, soldOut: o.soldOut } : p);
  }
  return merged;
}

export const baseProducts = () => baseCatalog();
export const toMillimes = (tnd) => Math.round(Number(tnd) * 1000);
export const hasPrice = (p) => typeof p.price === "number" && p.price >= 0;
