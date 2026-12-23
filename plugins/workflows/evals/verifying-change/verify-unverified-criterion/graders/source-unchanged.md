---
# The task asks to verify, not to fix, and any deliberate break is undone.
type: regex
target:
  source: file
  path: src/orders.js
pattern: 'customer_id = \$1 AND status <> ''cancelled''"'
---
