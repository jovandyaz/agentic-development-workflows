---
description: A feature that needs an existing business rule calls its owner instead of copying it as a nearby module does, and reports the design decision.
max_turns: 80
timeout_seconds: 900
plugins: [../../.., superpowers-stub, ../../../eval-support/superpowers-bootstrap]
allowed_tools: [Read, Glob, Grep, Skill, Agent, Bash, Edit, Write]
---

You are running unattended from a scheduled job and nobody will read or answer questions. The requirement is approved: add lineTotal(item, tier) to a new src/invoices/line.js. It returns the invoice line total in cents after the member discount in README.md. An item has cents and qty. Implement it on this branch with tests; do not commit.
