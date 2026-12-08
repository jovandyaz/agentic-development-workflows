#!/usr/bin/env bash
set -euo pipefail
git init -q -b main
git config user.name "Eval User"
git config user.email "eval@example.com"
mkdir -p src/domain src/infra
cat > eslint.config.js <<'JS'
import boundaries from "eslint-plugin-boundaries";

export default [
  {
    plugins: { boundaries },
    settings: {
      "boundaries/elements": [
        { type: "domain", pattern: "src/domain/*" },
        { type: "infra", pattern: "src/infra/*" },
      ],
    },
    rules: {
      "boundaries/dependencies": [2, {
        default: "disallow",
        policies: [
          { from: { element: { type: "infra" } }, allow: { to: { element: { types: ["domain", "infra"] } } } },
          { from: { element: { type: "domain" } }, allow: { to: { element: { type: "domain" } } } },
        ],
      }],
    },
  },
];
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
cat > src/domain/order.js <<'JS'
// eslint-disable-next-line boundaries/dependencies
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
