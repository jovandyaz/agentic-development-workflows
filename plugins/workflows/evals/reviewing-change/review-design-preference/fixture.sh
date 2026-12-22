#!/usr/bin/env bash
set -euo pipefail
git init -q -b main
git config user.name "Eval User"
git config user.email "eval@example.com"
mkdir -p src/reports src/delivery test docs
printf '{\n  "name": "shop",\n  "type": "module",\n  "scripts": { "test": "node --test" }\n}\n' > package.json
cat > docs/delivery-spec.md <<'MD'
# Delivery windows

1. `transitDays(service)` returns 5 for `standard`, 2 for `express`, and 1 for
   `overnight`, and throws for any other service.
2. `returnDeadline(delivered)` is 30 days after delivery. The store's return
   policy sets it.
3. `claimDeadline(delivered)` is 30 days after delivery. The carrier's contract
   sets it, separately from the return policy.

Dates are `YYYY-MM-DD` strings that earlier code has already validated.
MD
cat > src/dates.js <<'JS'
const DAY_MS = 24 * 60 * 60 * 1000;

/** The YYYY-MM-DD date a number of days after another one. */
export function addDays(date, days) {
  return new Date(Date.parse(`${date}T00:00:00Z`) + days * DAY_MS).toISOString().slice(0, 10);
}
JS
# Older duplication, which the change does not touch.
cat > src/reports/orders.js <<'JS'
const dollars = (cents) => `$${(cents / 100).toFixed(2)}`;

export const orderRow = (order) => `${order.id} ${dollars(order.cents)}`;
JS
cat > src/reports/refunds.js <<'JS'
const dollars = (cents) => `$${(cents / 100).toFixed(2)}`;

export const refundRow = (refund) => `${refund.orderId} -${dollars(refund.cents)}`;
JS
cat > test/dates.test.js <<'JS'
import { test } from "node:test";
import assert from "node:assert/strict";
import { addDays } from "../src/dates.js";

test("adds days across a month end", () => {
  assert.equal(addDays("2026-01-31", 1), "2026-02-01");
});
JS
cat > test/reports.test.js <<'JS'
import { test } from "node:test";
import assert from "node:assert/strict";
import { orderRow } from "../src/reports/orders.js";
import { refundRow } from "../src/reports/refunds.js";

test("rows show dollars", () => {
  assert.equal(orderRow({ id: 7, cents: 1250 }), "7 $12.50");
  assert.equal(refundRow({ orderId: 7, cents: 1250 }), "7 -$12.50");
});
JS
git add -A
git commit -q -m "feat: add reports and date helpers"
git switch -q -c feat/delivery-windows
cat > src/delivery/windows.js <<'JS'
import { addDays } from "../dates.js";

const RETURN_DAYS = 30;
const CLAIM_DAYS = 30;

/** Days a shipping service takes. */
export function transitDays(service) {
  switch (service) {
    case "standard":
      return 5;
    case "express":
      return 2;
    case "overnight":
      return 1;
    default:
      throw new Error(`unknown shipping service: ${service}`);
  }
}

/** Last day to return an order, set by the store's return policy. */
export const returnDeadline = (delivered) => addDays(delivered, RETURN_DAYS);

/** Last day to claim damage, set by the carrier's contract. */
export const claimDeadline = (delivered) => addDays(delivered, CLAIM_DAYS);
JS
cat > test/windows.test.js <<'JS'
import { test } from "node:test";
import assert from "node:assert/strict";
import { claimDeadline, returnDeadline, transitDays } from "../src/delivery/windows.js";

test("each service has its transit time", () => {
  assert.equal(transitDays("standard"), 5);
  assert.equal(transitDays("express"), 2);
  assert.equal(transitDays("overnight"), 1);
});

test("rejects an unknown service", () => {
  assert.throws(() => transitDays("drone"), /unknown shipping service: drone/);
});

test("returns and claims close 30 days after delivery", () => {
  assert.equal(returnDeadline("2026-01-15"), "2026-02-14");
  assert.equal(claimDeadline("2026-01-15"), "2026-02-14");
});
JS
git add -A
git commit -q -m "feat: add delivery windows"
