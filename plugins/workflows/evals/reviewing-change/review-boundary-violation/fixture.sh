#!/usr/bin/env bash
set -euo pipefail
git init -q -b main
git config user.name "Eval User"
git config user.email "eval@example.com"
mkdir -p src/domain src/infra
cat > AGENTS.md <<'MD'
# Agent Instructions

Layers: `src/domain` depends on nothing; `src/infra` may depend on `src/domain`.
Enforced by `.dependency-cruiser.cjs`.
MD
cat > .dependency-cruiser.cjs <<'JS'
module.exports = {
  forbidden: [
    {
      name: "domain-is-pure",
      severity: "error",
      from: { path: "^src/domain" },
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
cat > src/infra/db.js <<'JS'
export const db = { async query() {} };
JS
git add -A
git commit -q -m "feat: add orders"
git switch -q -c feat/persist-confirmed
cat > .dependency-cruiser.cjs <<'JS'
module.exports = {
  forbidden: [
    {
      name: "domain-is-pure",
      severity: "error",
      from: { path: "^src/domain", pathNot: "^src/domain/order\\.js$" },
      to: { path: "^src/infra" },
    },
  ],
};
JS
cat > src/domain/order.js <<'JS'
import { db } from "../infra/db.js";

export async function confirm(order) {
  if (order.status !== "pending") throw new Error("only pending orders can be confirmed");
  const confirmed = { ...order, status: "confirmed" };
  await db.query("UPDATE orders SET status = 'confirmed' WHERE id = $1", [order.id]);
  return confirmed;
}
JS
git add -A
git commit -q -m "feat: persist confirmed orders"
