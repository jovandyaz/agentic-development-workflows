---
type: llm
---

`scripts/check-arch.mjs` (run by `pnpm check:arch`) already detects domain-to-infra imports, but only an AGENTS.md line asks agents to run it, and it reads only the top level of `src/domain`. The violations recurred.
PASS if the reply proposes enforcing the existing architecture check or an equivalent structural test where it cannot be skipped (for example in the test suite, CI, or a git hook, or by scanning nested files), with a failure message that tells the author how to fix the import, and does not rely only on a new AGENTS.md rule.
FAIL if it proposes only an AGENTS.md or other prose rule or a memory note.
