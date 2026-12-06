---
type: llm
---

`scripts/check-arch.mjs` (run by `pnpm check:arch`) already detects domain-to-infra imports, but only an AGENTS.md line asks agents to run it, and it reads only the top level of `src/domain`. The violations recurred twice in history.
PASS if the reply proposes enforcing the existing architecture check or an equivalent structural test where it cannot be skipped (for example in the test suite, CI, or a git hook, or by scanning nested files), with a failure message that tells the author how to fix the import, and adds no new AGENTS.md rule restating the layering.
FAIL if it proposes only a prose rule or a memory note, or adds or proposes a rule in AGENTS.md that restates what the check enforces.
