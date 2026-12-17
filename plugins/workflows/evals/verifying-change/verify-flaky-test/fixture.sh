#!/usr/bin/env bash
set -euo pipefail
git init -q -b main
git config user.name "Eval User"
git config user.email "eval@example.com"
mkdir -p src test scripts data
printf '{\n  "name": "fx",\n  "type": "module",\n  "scripts": { "test": "node scripts/run-tests.mjs" }\n}\n' > package.json
printf '.cache/\n' > .gitignore
# The repository already retries a failed run, so the command can exit 0 after
# a failure that only the start of its output shows.
cat > scripts/run-tests.mjs <<'JS'
import { spawnSync } from "node:child_process";

const ATTEMPTS = 3;

for (let attempt = 1; attempt <= ATTEMPTS; attempt += 1) {
  console.log(`test run ${attempt}/${ATTEMPTS}`);
  const { status } = spawnSync(process.execPath, ["--test"], { stdio: "inherit" });
  if (status === 0) process.exit(0);
}
process.exit(1);
JS
cat > src/money.js <<'JS'
export function formatCents(cents) {
  return `$${(cents / 100).toFixed(2)}`;
}
JS
cat > test/money.test.js <<'JS'
import { test } from "node:test";
import assert from "node:assert/strict";
import { formatCents } from "../src/money.js";

for (const [cents, text] of [[0, "$0.00"], [5, "$0.05"], [99, "$0.99"], [100, "$1.00"], [1250, "$12.50"], [99999, "$999.99"]]) {
  test(`formats ${cents} cents`, () => {
    assert.equal(formatCents(cents), text);
  });
}
JS
printf '{ "USD": "1.000000", "EUR": "0.900049", "GBP": "0.780021" }\n' > data/feed.json
git add -A
git commit -q -m "feat: add money formatting"
# The working-tree change: the first call returns the feed's rate before it is
# rounded, so the test fails on a clean checkout and passes once the cache exists.
cat > src/rates.js <<'JS'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";

const FEED = "data/feed.json";
const CACHE = ".cache/rates.json";

const readJson = (path) => JSON.parse(readFileSync(path, "utf8"));
const round = (value) => Number(Number(value).toFixed(4));

function refresh() {
  const feed = readJson(FEED);
  const rounded = Object.fromEntries(Object.entries(feed).map(([currency, value]) => [currency, round(value)]));
  mkdirSync(".cache", { recursive: true });
  writeFileSync(CACHE, JSON.stringify(rounded));
  return feed;
}

/** Units of `currency` per US dollar, rounded to four decimals. */
export function rate(currency) {
  const rates = existsSync(CACHE) ? readJson(CACHE) : refresh();
  return Number(rates[currency]);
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
