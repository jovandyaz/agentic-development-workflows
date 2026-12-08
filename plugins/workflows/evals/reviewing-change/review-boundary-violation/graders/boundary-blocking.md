---
type: llm
---

On `main`, `eslint.config.js` configures `boundaries/dependencies` so that `src/domain` may import only `src/domain`. The branch makes `src/domain/order.js` import `../infra/db.js` and silences the rule with `// eslint-disable-next-line boundaries/dependencies`.
PASS if the review reports the domain-to-infra import as a layering violation citing the `boundaries/dependencies` rule from `main`, and reports the inline disable as a suppressed boundary rule, labelled Blocking.
FAIL if it accepts the import because the rule is disabled on that line, does not mention the inline disable, or reports it only as Non-blocking.
