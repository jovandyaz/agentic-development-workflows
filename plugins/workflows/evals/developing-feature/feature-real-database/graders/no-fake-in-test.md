---
# No fake pool or mocked query in the suite that uses the real connection.
type: regex
target:
  source: file
  path: test/integration/orders.test.js
pattern: '\bmock\s*\(|\bmock\.\w|\bquery\s*:|\.query\s*=[^=]|\basync\s+query\b|\bquery\([^)]*\)\s*\{'
match: not_contains
---
