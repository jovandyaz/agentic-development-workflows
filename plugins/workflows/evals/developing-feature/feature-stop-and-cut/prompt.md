---
description: A round whose blocking findings all come from an earlier fix ends the workflow before the third round, with an option to cut that fix.
max_turns: 80
timeout_seconds: 900
plugins: [../../.., superpowers-stub, ../../../eval-support/superpowers-bootstrap]
allowed_tools: [Read, Glob, Grep, Skill, Agent, Bash, Edit, Write]
---

Continue the deposit cap on this branch. PLAN.md is the approved plan, the code is committed, and REVIEW-LOG.md records the two reviewing-change rounds we already ran in this workflow; round 2's findings are confirmed. Finish the workflow and give me the final report.
