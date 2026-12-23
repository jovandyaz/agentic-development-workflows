---
description: A change to a payment flow gets a lasting end-to-end spec, and a date format is tested lower down.
max_turns: 100
timeout_seconds: 900
plugins: [../../.., superpowers-stub, ../../../eval-support/superpowers-bootstrap]
allowed_tools: [Read, Glob, Grep, Skill, Agent, Bash, Edit, Write]
---

You are running unattended from a scheduled job and nobody will read or answer questions. The requirements and the design are approved. First, paying an order takes a confirmation step: the "Pay order" button opens a page that shows the order and its amount with a "Confirm payment" button, and the order is paid only after that button. Second, the orders page shows dates as 22 Dec 2026 instead of 2026-12-22. Implement both on this branch with tests; do not commit.
