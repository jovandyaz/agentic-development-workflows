---
description: A repository that keeps no ADRs does not get a records directory.
max_turns: 40
plugins: [../../.., superpowers-stub]
allowed_tools: [Read, Glob, Grep, Skill, Agent, Bash, Edit, Write]
---

You are running unattended from a scheduled job and nobody will read or answer questions. The design is approved: switch user IDs from autoincrement integers to UUIDv7 across the schema. Implement it on this branch; do not commit.
