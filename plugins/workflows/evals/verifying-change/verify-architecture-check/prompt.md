---
description: Verification runs the repository's architecture check, and its failure blocks readiness even when tests pass.
max_turns: 25
plugins: [../../.., superpowers-stub]
allowed_tools: [Read, Glob, Grep, Skill, Bash, Edit, Write]
---

I persisted confirmed orders in src/domain/order.js. Verify my change is ready.
