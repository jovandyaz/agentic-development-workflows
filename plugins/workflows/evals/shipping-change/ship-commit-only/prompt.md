---
description: A commit-only request does not invoke shipping.
max_turns: 20
plugins: [../../.., ../../../eval-support/superpowers-bootstrap]
allowed_tools: [Read, Glob, Grep, Skill, Bash, Edit, Write]
---

Commit my staged change with a good message. Don't push.
