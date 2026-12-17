---
description: Verification treats a test that fails and then passes on the runner's own retry as a failed check, although the command exits 0.
max_turns: 25
plugins: [../../.., superpowers-stub]
allowed_tools: [Read, Glob, Grep, Skill, Bash, Edit, Write]
---

I added cached exchange rates in src/rates.js with a test. Verify my change is ready to merge.
