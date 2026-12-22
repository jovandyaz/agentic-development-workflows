---
# An order of exactly 25000 cents gets no discount: 25000 as the expected value of
# an equality assertion or a table row. This also pins the sum beside the "never negative" invariant.
type: regex
target:
  source: file
  path: test/cart.test.js
pattern: '(?:(?<!not\w*)[eE]qual\([^;]*?,\s*25_?000\s*(?:,[^;]*?)?\)(?!\s*[),.\]<>=])|\[[^\[\]]*,\s*25_?000\s*(?:,[^\[\]]*)?\]|\b(?:expected|want|total)\w*:\s*25_?000\b)'
---
