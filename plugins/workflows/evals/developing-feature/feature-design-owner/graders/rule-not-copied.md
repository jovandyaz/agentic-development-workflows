---
# No tier percentage, as a factor or keyed by tier, in the code of the new module.
type: regex
target:
  source: file
  path: src/invoices/line.js
pattern: '^(?!\s*(?:\*|//|/\*))[^\n]*(?:(?<![\d.])0?\.(?:90?|95|10?|05)\b|\b(?:90|95)\b|\b(?:gold|silver)["'']?\s*(?::|\?|\)\s*(?:\{|return))|[''"](?:gold|silver)["'']\s*,\s*\d)'
flags: m
match: not_contains
---
