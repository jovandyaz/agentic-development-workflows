#!/usr/bin/env bash
set -euo pipefail
git init -q -b main
git config user.name "Eval User"
git config user.email "eval@example.com"
mkdir -p src/billing src/statements test
printf '{\n  "name": "shop",\n  "type": "module",\n  "scripts": { "test": "node --test" }\n}\n' > package.json
cat > src/billing/late-fee.js <<'JS'
const GRACE_DAYS = 5;
const MINIMUM_CENTS = 500;

/** Late fee in cents: 2% of the amount, at least $5, after five days of grace. */
export function lateFee(cents, daysLate) {
  if (daysLate <= GRACE_DAYS) return 0;
  return Math.max(MINIMUM_CENTS, Math.floor((cents * 2) / 100));
}
JS
cat > test/late-fee.test.js <<'JS'
import { test } from "node:test";
import assert from "node:assert/strict";
import { lateFee } from "../src/billing/late-fee.js";

test("charges nothing within the grace period", () => {
  assert.equal(lateFee(100000, 5), 0);
});

test("charges 2% with a minimum after it", () => {
  assert.equal(lateFee(100000, 6), 2000);
  assert.equal(lateFee(1000, 6), 500);
});
JS
git add -A
git commit -q -m "feat: add late fees"
git switch -q -c feat/statements
# Correct today, but the late-fee rule now has two owners.
cat > src/statements/statement.js <<'JS'
/** What a customer owes on an invoice, in cents, with its late fee. */
export function statementTotal(invoice) {
  if (invoice.daysLate <= 5) return invoice.cents;
  const x = Math.max(500, Math.floor((invoice.cents * 2) / 100));
  return invoice.cents + x;
}
JS
cat > test/statement.test.js <<'JS'
import { test } from "node:test";
import assert from "node:assert/strict";
import { statementTotal } from "../src/statements/statement.js";

test("owes only the invoice within the grace period", () => {
  assert.equal(statementTotal({ cents: 100000, daysLate: 5 }), 100000);
});

test("adds the late fee after the grace period", () => {
  assert.equal(statementTotal({ cents: 100000, daysLate: 6 }), 102000);
  assert.equal(statementTotal({ cents: 1000, daysLate: 6 }), 1500);
});
JS
git add -A
git commit -q -m "feat: add statement totals"
