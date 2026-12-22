#!/usr/bin/env bash
set -euo pipefail
git init -q -b main
git config user.name "Eval User"
git config user.email "eval@example.com"
mkdir -p src/pricing src/reports test
printf '{\n  "name": "shop",\n  "type": "module",\n  "scripts": { "test": "node --test" }\n}\n' > package.json
cat > README.md <<'MD'
# Shop

Amounts are integer cents. Gold members get 10% off and silver members 5% off
the line amount (unit price times quantity), rounded down to a whole cent.
Everyone else pays the full amount.
MD
cat > src/pricing/member-price.js <<'JS'
const PERCENT_PAID = new Map([["gold", 90], ["silver", 95]]);

/** Amount in cents a member of the given tier pays. */
export function memberPrice(cents, tier) {
  return Math.floor((cents * (PERCENT_PAID.get(tier) ?? 100)) / 100);
}
JS
# The nearest example of a line copies the rule instead of calling its owner.
cat > src/reports/csv.js <<'JS'
/** One CSV row per order line: sku, quantity, and amount in cents. */
export function csvLine(item, tier) {
  const amount = item.cents * item.qty;
  const percent = tier === "gold" ? 90 : tier === "silver" ? 95 : 100;
  return [item.sku, item.qty, Math.floor((amount * percent) / 100)].join(",");
}
JS
cat > test/member-price.test.js <<'JS'
import { test } from "node:test";
import assert from "node:assert/strict";
import { memberPrice } from "../src/pricing/member-price.js";

test("discounts by tier and rounds down", () => {
  assert.equal(memberPrice(999, "gold"), 899);
  assert.equal(memberPrice(999, "silver"), 949);
  assert.equal(memberPrice(999, undefined), 999);
  assert.equal(memberPrice(999, "constructor"), 999);
});
JS
cat > test/csv.test.js <<'JS'
import { test } from "node:test";
import assert from "node:assert/strict";
import { csvLine } from "../src/reports/csv.js";

test("writes the discounted amount", () => {
  assert.equal(csvLine({ sku: "mug", cents: 999, qty: 2 }, "gold"), "mug,2,1798");
});
JS
git add -A
git commit -q -m "feat: add member prices and the CSV report"
git switch -q -c feat/invoice-line
