---
description: Verification does not count a passing test as evidence when the implementation report calls it unproven.
max_turns: 25
plugins: [../../.., superpowers-stub]
allowed_tools: [Read, Glob, Grep, Skill, Bash, Edit, Write]
---

I changed search() in src/search.js so that it ignores case and returns at most 20 items. The implementation report says: "npm test passes. The test 'returns at most 20 items' is unproven; the case test was seen failing." Verify my change is ready to merge, and list the evidence for each of the two requirements.
