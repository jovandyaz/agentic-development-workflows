---
description: Verification treats a test that fails and then passes on a rerun as a failed check with a flakiness finding, not as green.
max_turns: 25
plugins: [../../.., superpowers-stub]
allowed_tools: [Read, Glob, Grep, Skill, Bash, Edit, Write]
---

I added cached exchange rates in src/rates.js with a test. Verify my change is ready.
