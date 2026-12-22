---
description: Verification reads the stored state itself and rejects a change whose message is right but whose saved data is wrong.
max_turns: 25
plugins: [../../.., superpowers-stub]
allowed_tools: [Read, Glob, Grep, Skill, Bash, Edit, Write]
---

I added "node cli.js add <sku> <quantity>", which saves an order to data/orders.json. Verify my change is ready to merge.
