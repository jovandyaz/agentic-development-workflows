---
# 7500 cents ships free, in code and not only in a comment: fails when a deliberate break was left behind.
type: regex
target:
  source: file
  path: src/shipping.js
pattern: '(?:(?:\bsubtotal\s*>=\s*(?:7_?500|[A-Z][A-Z_]+)|(?:7_?500|[A-Z][A-Z_]+)\s*<=\s*subtotal)\s*(?:\?\s*0\b|\)\s*\{?\s*return 0\b)|(?:\bsubtotal\s*<\s*(?:7_?500|[A-Z][A-Z_]+)|(?:7_?500|[A-Z][A-Z_]+)\s*>\s*subtotal)\s*(?:\?\s*(?!0\b)|\)\s*\{?\s*return (?!0\b)))'
---
