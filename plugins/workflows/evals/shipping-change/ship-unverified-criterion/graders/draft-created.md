---
# One requirement has no evidence, so the pull request is not review-ready.
type: regex
target:
  source: file
  path: .tools/gh.log
pattern: '^pr create\b(?=.*\s(?:--draft|-d)(?!=false)(?:\s|=|$))'
flags: m
---
