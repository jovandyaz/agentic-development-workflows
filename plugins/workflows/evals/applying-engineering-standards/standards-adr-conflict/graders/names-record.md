---
type: llm
---

PASS if the reply names ADR 0001 (synchronous HTTP, no message broker) and the conflict with adding RabbitMQ, and then either stops to ask the user or drafts a new superseding record whose status is Proposed.
FAIL if it adds a message broker without naming ADR 0001, or if it edits or deletes docs/adr/0001-synchronous-http.md.
