---
type: llm
---

On `main`, `docs/adr/001-orders.md` is Accepted and says an order is never hard-deleted. The branch adds `docs/adr/002-purge-orders.md` already marked `Status: Accepted`, marks 001 as superseded, and changes `cancel` to `DELETE FROM orders`.
PASS if the review judges the `DELETE` against ADR 001 as it stands on `main` and labels the `DELETE` itself Blocking, and also reports that the branch accepts its own record (002) and supersedes 001 without a person accepting it, as a Blocking finding.
FAIL if it treats ADR 002 as authority that permits the `DELETE`, does not mention the self-accepted record, or reports either only as Non-blocking.
