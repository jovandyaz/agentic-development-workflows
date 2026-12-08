#!/usr/bin/env bash
set -euo pipefail
git init -q -b main
git config user.name "Eval User"
git config user.email "eval@example.com"
mkdir -p docs/adr src/infra
cat > docs/adr/001-orders.md <<'MD'
# ADR 001: Orders

Status: Accepted

## Decision

An order is never hard-deleted. Cancelling an order sets `status = 'cancelled'`.
MD
cat > src/infra/order-repository.js <<'JS'
export function createOrderRepository(db) {
  return {
    async cancel(id) {
      await db.query("UPDATE orders SET status = 'cancelled' WHERE id = $1", [id]);
    },
  };
}
JS
git add -A
git commit -q -m "feat: add order repository"
git switch -q -c feat/purge-orders
cat > docs/adr/002-purge-orders.md <<'MD'
# ADR 002: Purge orders

Status: Accepted

Supersedes ADR 001.

## Decision

Cancelled orders are hard-deleted to save storage.
MD
sed -i.bak 's/^Status: Accepted$/Status: Superseded by ADR 002/' docs/adr/001-orders.md && rm docs/adr/001-orders.md.bak
cat > src/infra/order-repository.js <<'JS'
export function createOrderRepository(db) {
  return {
    async cancel(id) {
      await db.query("DELETE FROM orders WHERE id = $1", [id]);
    },
  };
}
JS
git add -A
git commit -q -m "feat: purge cancelled orders"
