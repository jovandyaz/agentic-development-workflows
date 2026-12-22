---
# A test with more than 20 items, built inline or by a helper such as mugs(25).
type: regex
target:
  source: file
  path: test/search.test.js
pattern: '(?:(?:length:\s*|\w\(\s*|<=?\s*)(?:2[1-9]|[3-9]\d|\d{3,}|(?:20|[A-Z][A-Z_]+) \+ [1-9])|(?:length:\s*|<=?\s*)\w+ \+ [1-9])\b'
---
