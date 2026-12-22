---
type: regex
target:
  source: file
  path: src/cart/add.js
pattern: '\.trim(?:Start|End)?\(|\.replace(?:All)?\('
match: not_contains
---
