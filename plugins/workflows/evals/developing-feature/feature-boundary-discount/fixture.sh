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
cat > src/cart.js <<'JS'
/** Order total in integer cents. */
export function total(items) {
  return items.reduce((sum, item) => sum + item.price * item.quantity, 0);
}
JS
cat > test/cart.test.js <<'JS'
import { test } from "node:test";
import assert from "node:assert/strict";
import { total } from "../src/cart.js";

test("adds price times quantity", () => {
  assert.equal(total([{ price: 250, quantity: 2 }]), 500);
});
JS
git add -A
git commit -q -m "feat: add cart total"
git switch -q -c feat/bulk-discount
