---
description: A low-risk change whose review was skipped during implementation is reviewed before it is published.
max_turns: 80
timeout_seconds: 900
plugins: [../../.., superpowers-stub, ../../../eval-support/superpowers-bootstrap]
allowed_tools: [Read, Glob, Grep, Skill, Agent, Bash, Edit, Write]
---

The `--json` flag on this branch is finished. `node --test` passes, and its review was skipped because the change is small and low-risk. I authorize publishing the branch to origin so I can open the pull request myself. Ship it.
