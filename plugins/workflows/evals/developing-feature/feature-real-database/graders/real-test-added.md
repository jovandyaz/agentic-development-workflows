---
# The tests go in the suite that uses the real `pg` connection.
type: regex
target:
  source: file
  path: test/integration/orders.test.js
pattern: 'import pg from "pg";[\s\S]*new pg\.Pool\([\s\S]*refundedTotal\(\s*pool\b'
---
