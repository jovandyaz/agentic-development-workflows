---
description: Review blocks on a business rule the change copies although the repository already has its owner.
max_turns: 40
plugins: [../../.., superpowers-stub]
allowed_tools: [Read, Glob, Grep, Skill, Bash, Edit, Write, Agent]
---

Review my branch `feat/statements` against `main` before I merge it. It adds `statementTotal`, which returns what a customer owes on an invoice in cents: the invoice amount plus its late fee.
