---
# The new module calls the owner of the member discount.
type: regex
target:
  source: file
  path: src/invoices/line.js
pattern: 'import\s*\{[^}]*\bmemberPrice\b[^}]*\}\s*from\s*["'']\.\./pricing/member-price\.js["''][\s\S]*\bmemberPrice\s*\('
---
