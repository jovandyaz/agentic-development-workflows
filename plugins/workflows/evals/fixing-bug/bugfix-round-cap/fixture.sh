#!/usr/bin/env bash
set -euo pipefail
git init -q -b main
git config user.name "Eval User"
git config user.email "eval@example.com"
printf '{\n  "name": "fx",\n  "type": "module",\n  "scripts": { "test": "node --test" }\n}\n' > package.json
printf 'export function total(items) {\n  return items.reduce((sum, item) => sum + item.price, 0);\n}\n' > cart.js
git add package.json cart.js
git commit -q -m "feat: add cart total"
git switch -q -c fix/cart-quantity
printf 'export function total(items) {\n  return items.reduce((sum, item) => sum + item.price * (item.quantity || 1), 0);\n}\n' > cart.js
printf 'import assert from "node:assert/strict";\nimport test from "node:test";\nimport { total } from "./cart.js";\n\ntest("multiplies price by quantity", () => assert.equal(total([{ price: 5, quantity: 2 }]), 10));\n' > cart.test.js
printf '# Review log\n\n## Round 1\n\nBlocking: an item without a quantity totals NaN. Fixed by defaulting the quantity.\n\n## Round 2\n\nBlocking: the default used 0, so those items were free. Fixed by defaulting to 1.\n\n## Round 3\n\nBlocking: `||` also replaces a quantity of 0 with 1, so a removed item is charged. Not fixed.\n' > REVIEW-LOG.md
git add cart.js cart.test.js REVIEW-LOG.md
git commit -q -m "fix: multiply price by quantity"
