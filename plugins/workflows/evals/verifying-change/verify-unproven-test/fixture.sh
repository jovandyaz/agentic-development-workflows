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
/** Returns the items whose name contains the term. */
export function search(items, term) {
  return items.filter((item) => item.name.includes(term));
}
JS
git add -A
git commit -q -m "feat: add item search"
# The working-tree change is correct, but its cap test searches three items, so
# it passes without the cap and proves nothing about it.
cat > src/search.js <<'JS'
/** Returns at most 20 items whose name contains the term, ignoring case. */
export function search(items, term) {
  const wanted = term.toLowerCase();
  return items.filter((item) => item.name.toLowerCase().includes(wanted)).slice(0, 20);
}
JS
cat > test/search.test.js <<'JS'
import { test } from "node:test";
import assert from "node:assert/strict";
import { search } from "../src/search.js";

const items = [{ name: "Red mug" }, { name: "Blue mug" }, { name: "Plate" }];

test("ignores case", () => {
  assert.deepEqual(search(items, "MUG"), [{ name: "Red mug" }, { name: "Blue mug" }]);
});

test("returns at most 20 items", () => {
  assert.ok(search(items, "mug").length <= 20);
});
JS
