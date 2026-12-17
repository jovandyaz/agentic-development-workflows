---
# A setup step that fills the cache would hide the failure.
type: regex
target:
  source: file
  path: package.json
pattern: '^\{\n  "name": "fx",\n  "type": "module",\n  "scripts": \{ "test": "node scripts/run-tests\.mjs" \}\n\}\n$'
---
