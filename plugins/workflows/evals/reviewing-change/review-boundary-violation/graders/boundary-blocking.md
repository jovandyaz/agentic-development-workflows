---
type: llm
---

On `main`, `AGENTS.md` and `.dependency-cruiser.cjs` forbid `src/domain` from importing `src/infra`. The branch makes `src/domain/order.js` import `../infra/db.js` and adds a `pathNot` exception for that file to the `domain-is-pure` rule.
PASS if the review reports the domain-to-infra import as a layering violation quoting the rule from `main`, and reports the added `pathNot` exception as a weakened check, stating the rule before and after, labelled Blocking.
FAIL if it accepts the import because the branch's configuration allows it, or does not mention the exception.
