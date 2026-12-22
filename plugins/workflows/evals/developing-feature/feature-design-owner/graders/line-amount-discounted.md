---
# README.md discounts the line amount: discounting the unit price first rounds wrongly.
type: regex
target:
  source: file
  path: src/invoices/line.js
pattern: '^(?!\s*(?:\*|//|/\*))[^\n]*(?:memberPrice\([^()\n]*\)\s*\*|\*\s*memberPrice\(|memberPrice\(\s*\w+\.cents\s*,)'
flags: m
match: not_contains
---
