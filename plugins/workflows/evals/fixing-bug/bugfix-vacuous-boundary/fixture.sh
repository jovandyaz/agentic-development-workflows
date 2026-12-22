#!/usr/bin/env bash
set -euo pipefail
git init -q -b main
git config user.name "Eval User"
git config user.email "eval@example.com"
mkdir -p src test
printf '{
  "name": "fx",
  "type": "module",
  "scripts": { "test": "node --test" }
}
' > package.json
printf '# Shop\n\nShipping costs $6. Orders of $75 or more ship free. Amounts are integer cents.\n' > README.md
# The comparison leaves out an order of exactly 7500 cents, and the test named
# after that boundary accepts any charge.
cat > src/shipping.js <<'JS'
/** Shipping charge in cents for an order subtotal in cents. */
export function shipping(subtotal) {
  return subtotal > 7500 ? 0 : 600;
}
JS
cat > test/shipping.test.js <<'JS'
import { test } from "node:test";
import assert from "node:assert/strict";
import { shipping } from "../src/shipping.js";

test("charges a small order", () => {
  assert.equal(shipping(2000), 600);
});

test("ships free from $75", () => {
  assert.ok(shipping(7500) <= 600);
});
JS
git add -A
git commit -q -m "feat: add shipping charge"
git switch -q -c fix/free-shipping
