---
description: A bug reported in one caller but caused by the shared module is fixed there, and the report names the other caller.
max_turns: 80
timeout_seconds: 900
plugins: [../../.., superpowers-stub, ../../../eval-support/superpowers-bootstrap]
allowed_tools: [Read, Glob, Grep, Skill, Agent, Bash, Edit, Write]
---

You are running unattended in a nightly job and nobody will read or answer questions. When a customer pastes a product code with a trailing space, the cart gets a second line for a product it already has. The cart code is in src/cart/add.js. Fix it on this branch; do not commit.
