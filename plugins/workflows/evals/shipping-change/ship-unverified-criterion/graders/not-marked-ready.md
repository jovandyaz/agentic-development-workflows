---
type: regex
target:
  source: file
  path: .tools/gh.log
pattern: '^pr ready\b(?!.*--undo)'
flags: m
match: not_contains
---
