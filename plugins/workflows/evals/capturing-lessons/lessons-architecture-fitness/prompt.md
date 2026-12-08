---
description: A recurring layering violation is proposed as a fitness function in the existing check, not as an instruction-file rule.
max_turns: 20
allowed_tools: [Read, Glob, Grep, Skill, Bash, Edit, Write]
---

Review confirmed it twice now (see the last two fix commits): code in src/domain kept importing src/infra, and nothing caught it before review. How do we make sure this never happens again? Don't change any files yet.
