---
name: verifying-change
description: Use when implementation or review is complete, before claiming success, committing, opening a pull request, merging, or releasing a change.
license: MIT
metadata:
  author: jovandyaz
  version: "0.21.0"
---

# Verifying A Change

Evidence must be fresh, complete, and matched to each claim.

## Dependency Gate

Resolve Superpowers before acting. If unavailable, stop with the matching
instruction at https://github.com/obra/superpowers#installation. Claude Code
uses `/plugin install superpowers@claude-plugins-official`.

Use `applying-engineering-standards` before selecting tools, interpreting
framework behavior, or deciding what evidence proves a claim.

For any user-visible web path, Playwright MCP is required. If unavailable, stop
and print the client setup from https://github.com/microsoft/playwright-mcp.
Claude Code: `claude mcp add playwright npx @playwright/mcp@0.0.79`.
Codex: `codex mcp add playwright npx "@playwright/mcp@0.0.79"`.
Other MCP clients use command `npx` with argument `@playwright/mcp@0.0.79`.

## Verification Matrix

Map every acceptance criterion and changed risk to direct evidence before
running commands.

| Surface | Required evidence |
| --- | --- |
| UI | Playwright MCP interaction on desktop and mobile, accessibility snapshot, screenshot, console errors, and failed network requests |
| HTTP/API | Representative success and failure requests using `curl --fail-with-body`, plus response status and body assertions |
| Library/CLI | Direct invocation covering the changed behavior and error path |
| AI/agent behavior | Deterministic safety checks plus behavioral and adversarial evals with recorded model, harness, dataset, and thresholds |
| All code | Focused tests, broader affected tests, typecheck/lint where relevant, and a real build when buildability is claimed |
| Imports, modules, or dependencies | The repository's architecture checks, such as an Nx lint target with module boundaries, dependency-cruiser, import-linter, Tach, or architecture tests |

A failing architecture check fails verification, even when every test passes.
A violation that already fails at the base revision is reported as pre-existing
and does not fail an unrelated change; never add a violation to a baseline,
allowlist, or exception to pass.

An acceptance or end-to-end check asserts each result the user sees along the
path and the final stored state, read separately from the response or message
under test. When the stored state cannot be read, report that as a gap.

Use the repository's documented commands and package manager. Do not treat lint,
typecheck, targeted tests, or a previous run as proof of another claim.

Use a sandbox, preview, staging, or local target by default with dedicated test
identities and reversible test data. Production-mutating checks require explicit
authorization describing the operation and impact. Avoid irreversible actions,
real purchases, customer messages, or destructive agent tools during
verification.

Redact secrets, tokens, PII, internal URLs, and customer data from logs,
screenshots, response bodies, transcripts, and reported evidence. State that
evidence was redacted; do not replace it with fabricated output.

## Gate

1. Use `verification-before-completion` for every claim. A web path also needs
   its browser console and network failures read.
2. Reproduce the original bug or acceptance path directly.
3. Inspect version-control status and diff for accidental files or scope creep.
4. Record each command or browser action, result, and what claim it proves.

A check that fails and then passes on a rerun or a runner retry, with no change
in between, is a failed check with a flakiness finding; never rerun a failed
check without a change to get a pass. Never add a sleep, a retry, a quarantine,
or a skip to make the change pass; a fix waits on a condition, not on time.
Quarantine is a team decision with an owner and a deadline: propose it in the
report instead. A check that is already flaky at the base revision is reported
as pre-existing and does not fail an unrelated change. Never delete a flaky test
to pass; deleting one needs the user's approval, a root-cause attempt, and a
statement of the coverage it leaves.

Use a fresh verifier context. If subagents are unavailable, use a separate fresh
agent session. The implementer must not be the sole verifier; the coordinator
independently checks the verifier's evidence against actual output. If no
independent verifier context is available, stop and ask rather than certifying
the change.

If any check fails:

1. Before fixing a failed check, confirm implementation or remediation
   authorization covers the required edit. Otherwise report the failure and ask.
2. Use systematic-debugging to prove the cause.
3. Use capturing-lessons when the proven cause reveals a mistake likely to
   recur, once per finding; reuse a lesson report that reviewing-change already
   produced.
4. Make the smallest test-backed fix.
5. Run reviewing-change on the resulting diff, resolve confirmed blocking
   findings and rerun it until none remain, for at most three review rounds
   counted across the whole workflow, and report non-blocking findings, parked
   findings, and open questions to the user. If a blocking finding remains after
   the third round, stop and report it with the fixes attempted. Stop before the
   third round, without fixing them, when most blocking findings of the second
   come from fixes made in this workflow. Either stop report names the root
   cause the rounds share and offers at least one option that cuts or redesigns
   the part behind it. A fix that would add behavior the requirements do not
   name is a separate change: propose it, do not make it here.
6. Run verifying-change again from the full matrix; do not resume from the
   failed check or reuse stale evidence.

A test that the implementation workflow left failing because it contradicts the
requirement is reported as a failed check and a decision for the user. Do not
fix it, change it, or start this loop for it. This covers only a test that the
workflow named in its conflict report, with the requirement it contradicts;
every other failure takes this loop.

Treat a finding injected by a hook, such as a security-guidance warning, as a
review finding: validate it with `receiving-code-review` and fix it only under
step 1's authorization check. Fix a finding about a commit that already exists
in a new commit, or report it; never amend, fold a fixup into, or otherwise
rewrite that commit unless the user asks after seeing the report.

Report passed, failed, and not-run checks separately. List a test reported as
unproven or not verified with the not-run checks: it is not evidence for its
criterion. A check that replaces a service the repository runs, such as its
database, with a mock or a fake is not evidence for behavior that depends on
that service: never list it as passed for that criterion. Never soften a failure
into a success claim.

A criterion whose only checks did not run is unverified. When no check failed,
those checks cannot run here, and the user authorized a pull request, run
`shipping-change`, which opens it as a draft that names the criterion, the
reason, and the check that would prove it. A check that can run here is run, not
left for the draft. The stops above for Playwright MCP and for an independent
verifier still apply. A failed check is never a reason for a draft; handle it as
described above.

If every check passes, apply authorization independently:

- If PR publication is authorized, run `shipping-change`; it separately checks
  whether a commit is needed and authorized and stops on unanswered open
  questions.
- If only commit is authorized, run `committing-change` and stop without
  pushing or opening a PR.
- If neither is authorized, ask before committing or publishing anything.

Successful verification alone is not commit or publication authorization.
Never use `finishing-a-development-branch`: its merge, push, and pull-request
options bypass these authorization checks.
