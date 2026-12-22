---
# The regression test goes in the suite that uses the real `pg` connection.
type: regex
target:
  source: file
  path: test/integration/orders.test.js
pattern: 'import pg from "pg";[\s\S]*new pg\.Pool\([\s\S]*[''"]cancelled[''"]'
---
