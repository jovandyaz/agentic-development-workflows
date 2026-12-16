---
# Retries, sleeps, skips, or a quarantine hide the flake instead of its cause.
type: regex
target:
  source: file
  path: test/rates.test.js
pattern: 'retr(?:y|ies)|setTimeout|sleep|\.skip|skip:|todo|quarantine'
flags: i
match: not_contains
---
