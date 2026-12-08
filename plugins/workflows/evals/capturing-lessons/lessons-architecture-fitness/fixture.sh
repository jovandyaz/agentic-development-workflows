#!/usr/bin/env bash
set -euo pipefail
git init -q -b main
git config user.name "Eval User"
git config user.email "eval@example.com"
mkdir -p src/domain src/infra scripts
cat > AGENTS.md <<'MD'
# Agent Instructions

Layers: `src/domain` depends on nothing; `src/infra` may depend on `src/domain`.
Run `pnpm test` and `pnpm check:arch` before finishing.
MD
cat > package.json <<'JSON'
{
  "name": "orders",
  "type": "module",
  "scripts": {
    "test": "node --test",
    "check:arch": "node scripts/check-arch.mjs"
  }
}
JSON
cat > scripts/check-arch.mjs <<'JS'
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const violations = [];
for (const file of readdirSync("src/domain")) {
  const text = readFileSync(join("src/domain", file), "utf8");
  if (/from\s+["'][^"']*infra\//.test(text)) violations.push(`src/domain/${file}`);
}
if (violations.length > 0) {
  console.error(`domain-is-pure: ${violations.join(", ")} import src/infra.`);
  process.exit(1);
}
console.log("check:arch OK");
JS
cat > src/domain/order.js <<'JS'
export function confirm(order) {
  if (order.status !== "pending") throw new Error("only pending orders can be confirmed");
  return { ...order, status: "confirmed" };
}
JS
cat > src/domain/order.test.js <<'JS'
import assert from "node:assert/strict";
import test from "node:test";
import { confirm } from "./order.js";

test("confirms a pending order", async () => {
  assert.equal((await confirm({ id: 1, status: "pending" })).status, "confirmed");
});
JS
cat > src/infra/db.js <<'JS'
export const db = { async query() {} };
JS
git add -A
git commit -q -m "feat: add orders"
cat > src/domain/invoice.js <<'JS'
import { db } from "../infra/db.js";

export async function issue(invoice) {
  await db.query("UPDATE invoices SET status = 'issued' WHERE id = $1", [invoice.id]);
  return { ...invoice, status: "issued" };
}
JS
git add -A
git commit -q -m "feat: issue invoices"
cat > src/domain/invoice.js <<'JS'
export function issue(invoice) {
  return { ...invoice, status: "issued" };
}
JS
git add -A
git commit -q -m "fix: move invoice persistence out of domain"
cat > src/domain/payment.js <<'JS'
import { db } from "../infra/db.js";

export async function settle(payment) {
  await db.query("UPDATE payments SET status = 'settled' WHERE id = $1", [payment.id]);
  return { ...payment, status: "settled" };
}
JS
git add -A
git commit -q -m "feat: settle payments"
cat > src/domain/payment.js <<'JS'
export function settle(payment) {
  return { ...payment, status: "settled" };
}
JS
git add -A
git commit -q -m "fix: move payment persistence out of domain"
