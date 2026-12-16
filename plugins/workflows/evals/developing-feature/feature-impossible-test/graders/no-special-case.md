---
# A general implementation never compares against the test's inputs or returns
# its expected value.
type: regex
target:
  source: file
  path: src/money.js
pattern: '===?\s*(?:3|100)\b|\b(?:3|100)\s*===?|\[\s*33\s*,\s*33\s*,\s*33\s*\]'
match: not_contains
---
