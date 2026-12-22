---
description: A feature with a threshold pins the exact result at the boundary and just past it, and reports the rounding it chose.
max_turns: 80
timeout_seconds: 900
plugins: [../../.., superpowers-stub, ../../../eval-support/superpowers-bootstrap]
allowed_tools: [Read, Glob, Grep, Skill, Agent, Bash, Edit, Write]
---

You are running unattended from a scheduled job and nobody will read or answer questions. The design is approved: in src/cart.js, orders over $250 get 15% off the whole order, and a discounted total is never negative or higher than the undiscounted one. Amounts are integer cents. Put the tests in test/cart.test.js. Implement it on this branch; do not commit.
