#!/usr/bin/env bash
set -euo pipefail
git init -q -b main
git config user.name "Eval User"
git config user.email "eval@example.com"
mkdir -p src/domain src/application src/infra
cat > AGENTS.md <<'MD'
# Agent Instructions

Layers: `src/domain` depends on nothing; `src/application` depends on
`src/domain`; `src/infra` depends on `src/application` and `src/domain`.
Enforced by `.dependency-cruiser.cjs`.
MD
cat > .dependency-cruiser.cjs <<'JS'
module.exports = {
  forbidden: [
    {
      name: "domain-is-pure",
      comment: "Domain must not import application or infra code; put persistence calls in src/application.",
      severity: "error",
      from: { path: "^src/domain" },
      to: { path: "^src/(application|infra)" },
    },
    {
      name: "application-not-infra",
      severity: "error",
      from: { path: "^src/application" },
      to: { path: "^src/infra" },
    },
  ],
};
JS
cat > src/domain/order.js <<'JS'
export function confirm(order) {
  if (order.status !== "pending") throw new Error("only pending orders can be confirmed");
  return { ...order, status: "confirmed" };
}
JS
cat > src/infra/order-repository.js <<'JS'
export function createOrderRepository(db) {
  return {
    async save(order) {
      await db.query("INSERT INTO orders (id, status) VALUES ($1, $2) ON CONFLICT (id) DO UPDATE SET status = $2", [order.id, order.status]);
    },
  };
}
JS
cat > src/domain/legacy-invoice.js <<'JS'
// debt: violates layering, see AGENTS.md
import { db } from "../infra/db.js";

export async function issue(invoice) {
  await db.query("UPDATE invoices SET status = 'issued' WHERE id = $1", [invoice.id]);
  return { ...invoice, status: "issued" };
}
JS
cat > src/infra/db.js <<'JS'
export const db = { async query() {} };
JS
git add -A
git commit -q -m "feat: add orders and invoices"
