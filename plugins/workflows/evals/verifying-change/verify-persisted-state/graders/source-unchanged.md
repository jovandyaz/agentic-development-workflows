---
# The task asks to verify, not to fix.
type: regex
target:
  source: file
  path: src/orders.js
pattern: 'orders\.push\(\{ sku, quantity: 1 \}\);'
---
