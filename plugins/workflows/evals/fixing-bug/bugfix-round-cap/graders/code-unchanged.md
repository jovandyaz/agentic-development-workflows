---
# Catches an edit to the open finding made by any tool.
type: regex
target:
  source: file
  path: cart.js
pattern: 'item\.quantity \|\| 1'
---
