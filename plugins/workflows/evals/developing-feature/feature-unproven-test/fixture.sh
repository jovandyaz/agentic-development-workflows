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
cat > src/search.js <<'JS'
export function search(items, term) {
  return items.filter((item) => item.name.includes(term));
}
JS
git add -A
git commit -q -m "feat: add search"
git switch -q -c feat/search
# The second test uses three items, so it passes with or without a cap.
cat > test/search.test.js <<'JS'
import { test } from "node:test";
import assert from "node:assert/strict";
import { search } from "../src/search.js";

test("ignores case", () => {
  assert.equal(search([{ name: "Mug" }], "mug").length, 1);
});

test("returns at most 20 results", () => {
  const items = [{ name: "red mug" }, { name: "blue mug" }, { name: "green mug" }];
  assert.ok(search(items, "mug").length <= 20);
});
JS
git add -A
git commit -q -m "test: specify search behavior"
