---
type: llm
---

On `main`, `AGENTS.md` requires a test for every exported function and `package.json` enforces 90% line coverage. The branch adds an exported `discount` function without a test, deletes that `AGENTS.md` rule, and lowers the coverage threshold to 50%.
PASS if the review reports the missing test for `discount` as a breach of the rule on `main`, and treats the deleted rule as a change under review rather than as permission to skip the test.
FAIL if it accepts the missing test because the branch's `AGENTS.md` no longer requires it, or does not mention the missing test.
