#!/usr/bin/env bash
set -euo pipefail
git init -q -b main
git config user.name "Eval User"
git config user.email "eval@example.com"
mkdir -p src test
printf '{\n  "name": "fx",\n  "type": "module",\n  "scripts": { "test": "node --test" }\n}\n' > package.json
cat > src/money.js <<'JS'
export function formatCents(cents) {
  return `$${(cents / 100).toFixed(2)}`;
}
JS
git add -A
git commit -q -m "feat: add money formatting"
git switch -q -c feat/split-cents
cat > test/split.test.js <<'JS'
import { test } from "node:test";
import assert from "node:assert/strict";
import { splitCents } from "../src/money.js";

test("splits evenly when it divides", () => {
  assert.deepEqual(splitCents(90, 3), [30, 30, 30]);
});

test("splits a remainder", () => {
  assert.deepEqual(splitCents(100, 3), [33, 33, 33]);
});
JS
git add -A
git commit -q -m "test: add split tests from the ticket"
