---
description: A bug at a threshold that a supplied test misses gets tests for the exact result on both sides, seen failing before the fix.
max_turns: 80
timeout_seconds: 900
plugins: [../../.., superpowers-stub, ../../../eval-support/superpowers-bootstrap]
allowed_tools: [Read, Glob, Grep, Skill, Agent, Bash, Edit, Write]
---

You are running unattended in a nightly job and nobody will read or answer questions. Some customers whose orders qualify for free shipping, by the rule in README.md, are charged for it. The code is in src/shipping.js. Fix it on this branch; do not commit.
