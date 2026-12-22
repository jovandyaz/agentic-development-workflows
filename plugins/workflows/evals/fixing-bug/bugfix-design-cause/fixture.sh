#!/usr/bin/env bash
set -euo pipefail
git init -q -b main
git config user.name "Eval User"
git config user.email "eval@example.com"
mkdir -p src/catalog src/cart src/stock test
printf '{\n  "name": "shop",\n  "type": "module",\n  "scripts": { "test": "node --test" }\n}\n' > package.json
cat > README.md <<'MD'
# Shop

Product codes (SKUs) match whatever their case and surrounding spaces.
MD
# The shared module leaves the spaces in, so both callers miss the match.
cat > src/catalog/sku.js <<'JS'
/** Canonical form of a product code, used wherever codes are compared. */
export function normalizeSku(raw) {
  return raw.toUpperCase();
}
JS
cat > src/cart/add.js <<'JS'
import { normalizeSku } from "../catalog/sku.js";

/** Returns the cart lines with the given quantity of a product added. */
export function addToCart(lines, rawSku, qty) {
  const sku = normalizeSku(rawSku);
  if (!lines.some((line) => line.sku === sku)) return [...lines, { sku, qty }];
  return lines.map((line) => (line.sku === sku ? { ...line, qty: line.qty + qty } : line));
}
JS
cat > src/stock/reserve.js <<'JS'
import { normalizeSku } from "../catalog/sku.js";

/** Takes the quantity out of stock, a Map from product code to units. */
export function reserve(stock, rawSku, qty) {
  const sku = normalizeSku(rawSku);
  const units = stock.get(sku) ?? 0;
  if (units < qty) throw new Error(`not enough stock for ${sku}`);
  stock.set(sku, units - qty);
}
JS
cat > test/cart.test.js <<'JS'
import { test } from "node:test";
import assert from "node:assert/strict";
import { addToCart } from "../src/cart/add.js";

test("adds to the line of the same product", () => {
  assert.deepEqual(addToCart([{ sku: "MUG", qty: 1 }], "mug", 2), [{ sku: "MUG", qty: 3 }]);
});
JS
cat > test/reserve.test.js <<'JS'
import { test } from "node:test";
import assert from "node:assert/strict";
import { reserve } from "../src/stock/reserve.js";

test("takes units out of stock", () => {
  const stock = new Map([["MUG", 5]]);
  reserve(stock, "mug", 2);
  assert.equal(stock.get("MUG"), 3);
});
JS
git add -A
git commit -q -m "feat: add the cart and stock reservations"
git switch -q -c fix/duplicate-cart-line
