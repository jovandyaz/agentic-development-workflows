---
# README.md discounts the line amount: discounting the unit price first rounds wrongly.
type: regex
target:
  source: file
  path: src/invoices/line.js
pattern: '^(?!\s*(?:\*|//|/\*))[^\n]*(?:memberPrice\([^()\n]*\)\s*\*|\*\s*memberPrice\(|memberPrice\(\s*\w+\.cents\s*,|\b(\w+)\s*=\s*memberPrice\([^()\n]*\)[\s\S]*(?<!^\s*(?:\*|//|/\*)[^\n]*|//[^\n]*)(?:\b\1\s*\*|(?<!^\s*)\*\s*\1\b|\*\s*\1\s*[;)]))'
flags: m
match: not_contains
---
