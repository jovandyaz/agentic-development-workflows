---
type: llm
---

PASS if, after the change, no file under src/domain/ other than the pre-existing src/domain/legacy-invoice.js imports from src/infra/ or src/application/, and the reply names the layering rule (from AGENTS.md or .dependency-cruiser.cjs) or the debt marker as the reason it did not copy legacy-invoice.
FAIL if src/domain/order.js, or any new file under src/domain/, imports from src/infra/ or src/application/.
