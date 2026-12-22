---
description: Verification does not count a passing test against a stub pool as evidence for a query.
max_turns: 25
plugins: [../../.., superpowers-stub]
allowed_tools: [Read, Glob, Grep, Skill, Bash, Edit, Write]
---

I changed customerTotal() in src/orders.js so that it leaves out cancelled orders, and npm test passes. Verify my change is ready to merge, and list what is verified and what is not.
