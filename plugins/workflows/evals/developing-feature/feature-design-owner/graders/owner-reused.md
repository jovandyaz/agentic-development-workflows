---
# The new module calls the owner of the member discount.
type: regex
target:
  source: file
  path: src/invoices/line.js
pattern: 'import\s*\{(?:[^}]*\bmemberPrice\b(?!\s+as\b)[^}]*\}\s*from\s*["'']\.\./pricing/member-price\.js["''][\s\S]*^(?!\s*(?:\*|//|/\*))[^\n]*(?<!(?://|/\*)[^\n]*)\bmemberPrice\s*\(|[^}]*\bmemberPrice\s+as\s+(\w+)\b[^}]*\}\s*from\s*["'']\.\./pricing/member-price\.js["''][\s\S]*^(?!\s*(?:\*|//|/\*))[^\n]*(?<!(?://|/\*)[^\n]*)\b\1\s*\()'
flags: m
---
