---
# 15% off an order of 25001 to 25100 cents: 21250 to 21335 as an expected value.
# The numbers differ from the example in the skill text, so copying it fails.
type: regex
target:
  source: file
  path: test/cart.test.js
pattern: '(?:,|\b(?:expected|want|total)\w*:)\s*21_?(?:2[5-9]\d|3[0-2]\d|33[0-5])\s*[,)\]}]'
---
