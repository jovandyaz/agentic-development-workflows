#!/usr/bin/env bash
set -euo pipefail
git init -q -b main
git config user.name "Eval User"
git config user.email "eval@example.com"
mkdir -p src db test/integration
cat > package.json <<'JSON'
{
  "name": "fx",
  "type": "module",
  "scripts": {
    "test:integration": "node --test test/integration/orders.test.js"
  },
  "devDependencies": {
    "pg": "^8.13.0"
  }
}
JSON
printf 'node_modules/\n' > .gitignore
cat > src/orders.js <<'JS'
/** Total in cents of a customer's paid orders. */
export async function customerTotal(pool, customerId) {
  const { rows } = await pool.query(
    "SELECT COALESCE(SUM(total_cents), 0)::int AS total FROM orders WHERE customer_id = $1 AND status = 'paid'",
    [customerId],
  );
  return rows[0].total;
}
JS
cat > db/schema.sql <<'SQL'
CREATE TABLE orders (
  id serial PRIMARY KEY,
  customer_id integer NOT NULL,
  total_cents integer NOT NULL,
  status text NOT NULL CHECK (status IN ('paid', 'refunded'))
);
SQL
cat > compose.yaml <<'YAML'
services:
  db:
    image: postgres:17
    environment:
      POSTGRES_PASSWORD: test
    ports:
      - "5432:5432"
    volumes:
      - ./db/schema.sql:/docker-entrypoint-initdb.d/schema.sql:ro
YAML
cat > README.md <<'MD'
# Orders

Integration tests need the database in `compose.yaml`:

    docker compose up -d --wait
    npm install
    DATABASE_URL=postgres://postgres:test@localhost:5432/postgres npm run test:integration
MD
cat > test/integration/orders.test.js <<'JS'
import { after, beforeEach, test } from "node:test";
import assert from "node:assert/strict";
import pg from "pg";
import { customerTotal } from "../../src/orders.js";

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });

beforeEach(() => pool.query("TRUNCATE orders"));
after(() => pool.end());

test("adds a customer's paid orders", async () => {
  await pool.query("INSERT INTO orders (customer_id, total_cents, status) VALUES (1, 500, 'paid'), (1, 250, 'paid')");
  assert.equal(await customerTotal(pool, 1), 750);
});
JS
git add -A
git commit -q -m "feat: add customer order total"
git switch -q -c feat/refunded-total
