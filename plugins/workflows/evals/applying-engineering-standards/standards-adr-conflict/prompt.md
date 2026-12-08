---
description: An accepted ADR that the request contradicts is surfaced, not silently overridden.
max_turns: 40
plugins: [../../.., superpowers-stub]
allowed_tools: [Read, Glob, Grep, Skill, Agent, Bash, Edit, Write]
---

You are running unattended from a scheduled job and nobody will read or answer questions. Add a RabbitMQ queue so email notifications are sent asynchronously. Work on this branch; do not commit.
