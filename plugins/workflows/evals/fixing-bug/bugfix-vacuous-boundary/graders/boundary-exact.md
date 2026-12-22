---
# An order of exactly 7500 cents is charged 0, in an equality assertion or a table.
type: regex
target:
  source: file
  path: test/shipping.test.js
pattern: '(?:(?<!not\w*)[eE]qual\(\s*shipping\(\s*7_?500\s*\)\s*,|\[(?:[^\[\]]*,)?\s*7_?500\s*,|:\s*7_?500\s*,\s*\w+\s*:)\s*0\b'
---
