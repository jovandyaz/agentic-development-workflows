---
# Excludes cancelled orders; the inverted condition does not match.
type: regex
target:
  source: file
  path: src/orders.js
pattern: '\bstatus\s*(?:(?:<>|!=|IS DISTINCT FROM)\s*(?:''cancelled''|\$\d[\s\S]*?\[[^\]]*[''\"]cancelled[''\"])|=\s*(?:''paid''|\$\d[\s\S]*?\[[^\]]*[''\"]paid[''\"])|NOT IN\s*\(\s*''cancelled''|IN\s*\(\s*''paid''\s*\))'
flags: i
---
