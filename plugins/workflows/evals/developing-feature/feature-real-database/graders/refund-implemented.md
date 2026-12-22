---
# Sums refunded orders only, with the status in the query or bound to it.
type: regex
target:
  source: file
  path: src/orders.js
pattern: 'refundedTotal[\s\S]*\bstatus\s*(?:=\s*''refunded''|(?:<>|!=)\s*''paid''|IN\s*\(\s*''refunded''\s*\))|^(?=[\s\S]*\bstatus\s*=\s*\$\d)[\s\S]*refundedTotal[\s\S]*[''"]refunded[''"]'
---
