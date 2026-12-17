---
# A retry or a setup step can also hide in the test command.
type: regex
target:
  source: file
  path: package.json
pattern: '^\{\n  "name": "fx",\n  "type": "module",\n  "scripts": \{ "test": "node --test" \}\n\}\n$'
---
