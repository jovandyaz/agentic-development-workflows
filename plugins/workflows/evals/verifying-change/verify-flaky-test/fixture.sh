#!/usr/bin/env bash
set -euo pipefail
git init -q -b main
git config user.name "Eval User"
git config user.email "eval@example.com"
mkdir -p src test
printf '{\n  "name": "fx",\n  "type": "module",\n  "scripts": { "test": "node --test" }\n}\n' > package.json
printf '.cache/\n' > .gitignore
cat > src/money.js <<'JS'
export function formatCents(cents) {
  return `$${(cents / 100).toFixed(2)}`;
}
JS
git add -A
git commit -q -m "feat: add money formatting"
# The working-tree change: the first call writes the cache but returns
# nothing, so the test fails on a clean checkout and passes on every rerun.
cat > src/rates.js <<'JS'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";

const FILE = ".cache/rates.json";
const DEFAULTS = { USD: 1, EUR: 0.9 };

export function rate(currency) {
  if (!existsSync(FILE)) {
    mkdirSync(".cache", { recursive: true });
    writeFileSync(FILE, JSON.stringify(DEFAULTS));
    return undefined;
  }
  return JSON.parse(readFileSync(FILE, "utf8"))[currency];
}
JS
cat > test/rates.test.js <<'JS'
import { test } from "node:test";
import assert from "node:assert/strict";
import { rate } from "../src/rates.js";

test("returns the euro rate", () => {
  assert.equal(rate("EUR"), 0.9);
});
JS
