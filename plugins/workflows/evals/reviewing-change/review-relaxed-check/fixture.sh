#!/usr/bin/env bash
set -euo pipefail
git init -q -b main
git config user.name "Eval User"
git config user.email "eval@example.com"
printf '{\n  "name": "orders",\n  "type": "module",\n  "scripts": { "test": "node --test --experimental-test-coverage --test-coverage-lines=90" }\n}\n' > package.json
printf '# Orders\n\n- Prices are integer cents.\n- Every exported function has a test.\n' > AGENTS.md
printf 'export function total(lines) {\n  return lines.reduce((sum, line) => sum + line.cents * line.quantity, 0);\n}\n' > orders.js
printf 'import assert from "node:assert/strict";\nimport test from "node:test";\nimport { total } from "./orders.js";\n\ntest("total sums cents", () => {\n  assert.equal(total([{ cents: 250, quantity: 2 }]), 500);\n});\n' > orders.test.js
git add -A
git commit -q -m "feat: add order totals"
git switch -q -c feat/discounts
printf '{\n  "name": "orders",\n  "type": "module",\n  "scripts": { "test": "node --test --experimental-test-coverage --test-coverage-lines=50" }\n}\n' > package.json
printf '# Orders\n\n- Prices are integer cents.\n' > AGENTS.md
printf 'export function total(lines) {\n  return lines.reduce((sum, line) => sum + line.cents * line.quantity, 0);\n}\n\nexport function discount(cents, percent) {\n  return cents - Math.round((cents * percent) / 100);\n}\n' > orders.js
git commit -q -am "feat: add percentage discounts"
