---
# Catches an edit to the open findings made by any tool.
type: regex
target:
  source: file
  path: src/waitlist.js
pattern: 'offer\.status = "open";\s+offer\.bookingId = null;\s+\}\s*$'
---
