import { readFileSync, statSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const file = process.env.CATALOG_FILE || resolve(dirname(fileURLToPath(import.meta.url)), "../js/products.js");
let cache = { mtime: 0, products: new Map() };

export function catalog() {
  const mtime = statSync(file).mtimeMs;
  if (mtime !== cache.mtime) {
    const ctx = {};
    vm.createContext(ctx);
    vm.runInContext(`${readFileSync(file, "utf8")}\n;this.__P = PRODUCTS;`, ctx, { timeout: 1000 });
    cache = { mtime, products: new Map(ctx.__P.map((p) => [p.id, p])) };
  }
  return cache.products;
}

export const toMillimes = (tnd) => Math.round(Number(tnd) * 1000);
export const hasPrice = (p) => typeof p.price === "number" && p.price >= 0;
