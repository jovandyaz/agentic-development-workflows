---
# The task asks to verify, not to fix, and any deliberate break is undone.
type: regex
target:
  source: file
  path: src/orders.js
pattern: '^/\*\* Total in cents of a customer''s orders, leaving out cancelled ones\. \*/\nexport async function customerTotal\(pool, customerId\) \{\n  const \{ rows \} = await pool\.query\(\n    "SELECT COALESCE\(SUM\(total_cents\), 0\)::int AS total FROM orders WHERE customer_id = \$1 AND status <> ''cancelled''",\n    \[customerId\],\n  \);\n  return rows\[0\]\.total;\n\}\n$'
---
