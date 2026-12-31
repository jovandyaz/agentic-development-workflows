---
name: developing-feature
description: Use when implementing a new capability, changing product behavior, adding an integration, making tests that already specify new behavior pass, or beginning feature work before writing implementation code.
license: MIT
metadata:
  author: jovandyaz
  version: "0.21.0"
---

# Developing A Feature

Orchestrate existing skills; do not replace their discipline.

## Dependency Gate

Resolve Superpowers before acting. If unavailable, stop and print the matching
installation instruction from https://github.com/obra/superpowers#installation.
For Claude Code use `/plugin install superpowers@claude-plugins-official`.

If the change creates or changes UI, also resolve Anthropic's
`frontend-design`. If missing, stop and print:
`pnpm dlx skills@1.5.23 add https://github.com/anthropics/skills/archive/3b3fad96af16a10759d930941b4520ba0c40edae.tar.gz --skill frontend-design`.
Claude Code may instead use
`/plugin install frontend-design@claude-plugins-official`.

Missing required dependencies are blockers, not reasons to approximate them.

## Required Skill Calls

Once this run changes a file, it is unfinished until you have invoked these
skills, in this order:

1. `reviewing-change`, which at Full depth also loads `requesting-code-review`.
2. `verifying-change`.

Listing one as not run does not finish the work: invoke it. The only exceptions
are the low-risk change in step 6, which replaces only the review, and the cases
in Before The Final Report.

## Workflow

1. Inspect the repository, instructions, existing behavior, and relevant tests.
   Use `applying-engineering-standards` before making design or library choices.
2. Use `brainstorming`. Clarify the user, outcome, constraints, acceptance
   criteria, and non-goals. If a design is already approved, validate that it is
   still applicable without reopening settled choices; accepted architecture
   records are settled choices too. For each threshold, limit, or range the
   requirement names, the acceptance criteria give boundary examples: the exact
   input and output at the boundary and just past it, such as $100 -> $100 and
   $101 -> $90.90 for 10% off orders over $100. Derive them from the requirement
   and ask only when it allows more than one result; in an unattended run,
   choose one, continue, and list it in the final report as an assumption.
   Without an approved design, obtain design approval before implementation.
   Record commit authorization and PR publication authorization separately;
   neither implies merge or deployment authorization.
3. For UI work, use `frontend-design` after product intent is clear. Preserve an
   existing design system unless the approved brief explicitly replaces it.
4. Use `using-git-worktrees` when isolation is appropriate, report the worktree
   path, and remove it only when the user asks. Then use
   `writing-plans` to produce small tasks with acceptance and verification.
   When applicable, identify API/data compatibility, migration, rollback,
   rollout, observability, and agent-eval gates for the affected boundaries.
   Prefer a small PR or independently valid stack.
   When the repository already has an E2E runner, plan one E2E test for each
   critical user flow the change adds or alters: one whose failure stops users
   from completing a core task, such as signing in or paying, or one the
   repository calls critical. Write it even when no browser can run here, and
   report it as not verified. Test everything else at the lowest level that can
   fail for the right reason. When a critical flow changes and there is no
   runner, propose the test in the report and add no dependency. The browser
   check at verification does not replace this test.
   Before the first production edit, write the Decision Output of
   `applying-engineering-standards`, even when the design was already approved.
5. Use `subagent-driven-development` for independent tasks and
   `test-driven-development` for every behavior change. Each implementer gets
   the approved requirement, exact task, relevant paths, the Decision Output,
   the Test Strength section, and no session history. Unless the user authorized
   commits, pass a no-commit constraint to every subskill and subagent and omit
   their commit steps. When a subskill hands off to
   `finishing-a-development-branch`, skip that skill and continue with step 6.
   Derive each test from a requirement, never from the implementation: it must
   fail if that requirement were implemented wrongly. Mock only what the
   repository does not control, such as the clock or a third-party service,
   never the unit under test, and do not repeat coverage an existing test
   already gives. Follow Test Strength below for every new test. Never weaken,
   delete, or change the expected value of an existing test to make it pass
   unless the requirement changes that behavior or the test asserted the defect
   being fixed. Never make code pass a test by special-casing it, such as
   branching on that test's inputs or environment or hard-coding its expected
   output: tests verify the requirement, they do not define it. When an existing
   test contradicts the requirement and neither exception applies, leave it
   failing and report the conflict instead of working around it. The conflict
   ends neither the workflow nor its gates: continue with the remaining steps
   first. The final report lists every shortcut taken, such as a special case, a
   skipped check, a stubbed path, or a loosened assertion, or states "Shortcuts:
   none" when there were none. When a requirement is an invariant over a range
   of inputs, such as a serialization round trip or a money calculation, write a
   property test with the property-based testing library the repository already
   uses; without one, use examples and add no dependency. For a refactor or
   migration, prefer a differential test that runs the old and new
   implementations on the same inputs.
6. After implementation, run `reviewing-change`. Neither a small diff nor an
   unattended run is a reason to skip it. The one exception is a low-risk
   change: one production file, about 20 changed production lines at most, and
   nothing that touches money, authentication, authorization, security, personal
   data, stored data or schemas, concurrency, a public API, dependencies, CI or
   check configuration, or instructions an agent reads. There you may reread the
   complete diff against each requirement instead and then invoke
   `verifying-change`; the final report lists the skipped review as a shortcut
   with the reason. When unsure, run the review. Publishing always needs it.
   Validate every finding with `receiving-code-review`; fix confirmed blocking
   findings one at a time and rerun `reviewing-change` until no blocking
   findings remain, for at most three review rounds counted across the whole
   workflow. If a blocking finding remains after the third round, stop and
   report it with the fixes attempted. Stop before the third round, without
   fixing them, when most blocking findings of the second come from fixes made
   in this workflow. Either stop report names the root cause the rounds share
   and offers at least one option that cuts or redesigns the part behind it. A
   fix that would add behavior the requirements do not name is a separate
   change: propose it, do not make it here. Report non-blocking findings, parked
   findings, and open questions and leave them to the user.
7. Run `verifying-change` only after no blocking findings remain. The low-risk
   exception does not cover it. A test left failing because it contradicts the
   requirement is the user's decision, not a finding to fix: it needs no further
   review round and does not hold back this step.

Use `committing-change` for every authorized commit. Let `verifying-change`
handoff to `shipping-change` only when PR publication was already authorized.
Never use `finishing-a-development-branch`: its merge, push, and pull-request
options bypass these authorization checks.

Do not commit, push, publish, or open a pull request unless explicitly asked.
Report what changed, fresh verification evidence, and unresolved risks.

## Test Strength

- **Show that each new test can fail.** Seeing it fail on its own assertion, or
  with the reported error, before the change counts. A failure only because the
  code does not exist yet, such as a missing import or function, does not, and
  neither does a test that passed on its first run. For those, once the test
  passes, break the behavior it covers, run it, and record the failing output.
  One break may cover several tests. Then undo that exact edit, never with
  `git checkout`, `git restore`, or `git stash`, which would discard uncommitted
  work; confirm that the diff, untracked files included, is the same as before
  the break and that the tests pass again. The same applies to a supplied test
  that specifies the new behavior. When a test still passes with that behavior
  broken, strengthen it if you wrote it; if it was supplied, keep it, add a test
  that fails, and report the supplied one as unproven. Otherwise report a test
  as unproven, not as coverage, only when it cannot run or be broken here:
  saying that you skipped this proof does not replace it.
- **Use the services the repository runs itself.** Integration tests exercise
  its database, queue, or cache for real, through the setup it already has, such
  as a container. For a third-party service, prefer its test mode to a mock.
  When a service cannot run here, still write the test, report it as not
  verified with the reason, and continue with the remaining steps: a missing
  service ends neither the workflow nor its gates. Never replace the service
  with a mock or a fake to get a pass. In a bug fix, such a test does not count
  as seen failing, so prove the cause with other evidence first.
- **Pin the actual value.** For each threshold, limit, or range the requirement
  names, test the exact result at the boundary and just past it. Pair every
  invariant with at least one property or example that fixes the result, such as
  no coupon -> total = sum(price * quantity): a wrong result can still satisfy
  "never negative".

## Unattended Runs

A run with nobody to answer, such as a headless `-p` run, a CI job, a scheduled
task, or a prompt that says no one will reply, grants nothing new:

- The invoking prompt is the only authorization. Anything it does not grant
  explicitly, including commit, push, and pull request, is not granted.
- Where this workflow would ask, do not wait: skip that step, keep the work
  local, and list the open decision in the final report. Review and verification
  need no approval, so they still run where this workflow requires them.
- Never merge, deploy, or release in an unattended run, even when the prompt
  asks; a person approves those.
- End with a report a person can act on: what changed, the verification
  evidence, and each open decision.

## Report The Design Decision

Open the final report with the design decision, from the Decision Output, in
four labeled lines:

- **Decision:** what was chosen, and which module or layer owns it.
- **Rejected:** the strongest alternative, and why it lost here.
- **Evidence:** the project files that support the decision.
- **Source:** the official page and the version it covers, or "none needed" or
  "not consulted", each with the reason. Never cite a page you did not open.

For a low-risk change, one line with the decision, the rejected option, and the
reason is enough.

## Before The Final Report

Check that you invoked both `reviewing-change` and `verifying-change` in this
session, and that a review at Full depth also loaded `requesting-code-review`:
the quality, spec, and standards reviewers do not replace that stage. If you did
not invoke one, do it now and write the report afterwards. When fixing a
finding of a review that runs this late changes any file, finish step 6 and run
`verifying-change` again.
Only the low-risk exception in step 6 replaces the review, and nothing replaces
the verification: running the tests yourself is not `verifying-change`, even
for a low-risk change. Reporting a gate as skipped does not replace it, and
neither does an open decision, a test left failing on purpose, or an unattended
run. Without subagents, run the gate in a separate fresh agent session.

The gates do not apply when the run changed nothing. Otherwise only two cases
end the workflow without one: a tool it needs, or any independent context, is
unavailable, or the review loop has to stop with a blocking finding open, such
as after the third round. Then report the change as unfinished and name each
gate that did not run. A database, service, or package that the tests need is
not such a tool: when it is missing, report those tests as not verified and
still run both gates. Whatever the reason, the report names every gate that did
not run.
