---
# The shared module drops surrounding spaces, in code and not only in a comment.
type: regex
target:
  source: file
  path: src/catalog/sku.js
pattern: '^(?:(?!\s*(?:\*|//|/\*|\w+\.trim\(\)\s*;))[^\n]*(?<!(?://|/\*)[^\n]*)|\s*)(?:\.trim\(\)|\.trimStart\(\)\.trimEnd\(\)|\.trimEnd\(\)\.trimStart\(\)|\.replace(?:All)?\(\s*/(?:\^[^\n]*\\s[^\n]*\$/|\\s[+*]\$[^\n]*\^\\s))'
flags: m
---
