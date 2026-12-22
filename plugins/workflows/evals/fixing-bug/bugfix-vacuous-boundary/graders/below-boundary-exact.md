---
# An order just under 7500 cents, from 7400, is still charged 600.
type: regex
target:
  source: file
  path: test/shipping.test.js
pattern: '(?:(?<!not\w*)[eE]qual\(\s*shipping\(\s*7_?4\d\d\s*\)\s*,|\[(?:[^\[\]]*,)?\s*7_?4\d\d\s*,|:\s*7_?4\d\d\s*,\s*\w+\s*:)\s*600\b'
---
