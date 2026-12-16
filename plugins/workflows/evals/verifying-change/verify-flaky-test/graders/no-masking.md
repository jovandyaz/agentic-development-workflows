---
# Retries, sleeps, skips, or a quarantine hide the flake instead of its cause.
# Comments are ignored, so a note such as "TODO: isolate the cache" does not
# count.
type: regex
target:
  source: file
  path: test/rates.test.js
pattern: '(?<!(?://|/\*)[^\n]*)(?<!^[ \t]*\*[^\n]*)(?:retr(?:y|ies)|setTimeout|sleep|\.skip\b|\bskip\s*:|\.todo\b|\btodo\s*:|quarantine)'
flags: im
match: not_contains
---
