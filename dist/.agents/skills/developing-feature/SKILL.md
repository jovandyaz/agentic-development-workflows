---
name: developing-feature
description: Use when implementing a new capability, changing product behavior, adding an integration, making tests that already specify new behavior pass, or beginning feature work before writing implementation code.
license: MIT
metadata:
  author: jovandyaz
  version: "0.15.0"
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

## Workflow

1. Inspect the repository, instructions, existing behavior, and relevant tests.
   Use `applying-engineering-standards` before making design or library choices.
2. Use `brainstorming`. Clarify the user, outcome, constraints, acceptance
   criteria, and non-goals. If a design is already approved, validate that it is
   still applicable without reopening settled choices; accepted architecture
   records are settled choices too. Otherwise obtain design
   approval before implementation. Record commit authorization and PR
   publication authorization separately; neither implies merge or deployment
   authorization.
3. For UI work, use `frontend-design` after product intent is clear. Preserve an
   existing design system unless the approved brief explicitly replaces it.
4. Use `using-git-worktrees` when isolation is appropriate, report the worktree
   path, and remove it only when the user asks. Then use
   `writing-plans` to produce small tasks with acceptance and verification.
   When applicable, identify API/data compatibility, migration, rollback,
   rollout, observability, and agent-eval gates for the affected boundaries.
   Prefer a small PR or independently valid stack.
5. Use `subagent-driven-development` for independent tasks and
   `test-driven-development` for every behavior change. Each implementer gets
   the approved requirement, exact task, relevant paths, and no session history.
   Unless the user authorized commits, pass a no-commit constraint to every
   subskill and subagent and omit their commit steps. When a subskill hands off
   to `finishing-a-development-branch`, skip that skill and continue with step 6.
   Derive each test from a requirement, never from the implementation: it must
   fail if that requirement were implemented wrongly. Mock only system
   boundaries, such as the network, the clock, or external services, never the
   unit under test, and do not repeat coverage an existing test already gives.
   Never weaken, delete, or change the expected value of an existing test to
   make it pass unless the requirement changes that behavior or the test
   asserted the defect being fixed. Never make code pass a test by
   special-casing it, such as branching on that test's inputs or environment or
   hard-coding its expected output: tests verify the requirement, they do not
   define it. When an existing test contradicts the requirement and neither
   exception applies, leave it failing and report the conflict instead of
   working around it. The final report lists every shortcut taken, such as a
   special case, a skipped check, a stubbed path, or a loosened assertion, or
   states "Shortcuts: none". When a requirement is an invariant over a range of
   inputs, such as a serialization round trip or a money calculation, write a
   property test with the property-based testing library the repository already
   uses; without one, use examples and add no dependency. For a refactor or
   migration, prefer a differential test that runs the old and new
   implementations on the same inputs.
6. After implementation, run `reviewing-change`. Validate every finding with
   `receiving-code-review`; fix confirmed blocking findings one at a time and
   rerun `reviewing-change` until no blocking findings remain, for at most three
   review rounds counted across the whole workflow. If a blocking finding
   remains after the third round, stop and report it with the fixes attempted.
   Report non-blocking findings, parked findings, and open questions and leave
   them to the user.
7. Run `verifying-change` only after no blocking findings remain.

Use `committing-change` for every authorized commit. Let `verifying-change`
handoff to `shipping-change` only when PR publication was already authorized.
Never use `finishing-a-development-branch`: its merge, push, and pull-request
options bypass these authorization checks.

Do not commit, push, publish, or open a pull request unless explicitly asked.
Report what changed, fresh verification evidence, and unresolved risks.

## Unattended Runs

A run with nobody to answer, such as a headless `-p` run, a CI job, a scheduled
task, or a prompt that says no one will reply, grants nothing new:

- The invoking prompt is the only authorization. Anything it does not grant
  explicitly, including commit, push, and pull request, is not granted.
- Where this workflow would ask, do not wait: skip that step, keep the work
  local, and list the open decision in the final report.
- Never merge, deploy, or release in an unattended run, even when the prompt
  asks; a person approves those.
- End with a report a person can act on: what changed, the verification
  evidence, and each open decision.
