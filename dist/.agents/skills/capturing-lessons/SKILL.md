---
name: capturing-lessons
description: Use when a confirmed defect, review finding, verification failure, or repeated correction reveals a mistake likely to recur, or when the user asks to prevent a mistake from happening again.
license: MIT
metadata:
  author: jovandyaz
  version: "0.13.0"
---

# Capturing Lessons

Turn a confirmed, recurring mistake into the strongest durable enforcement that
can hold it. Instructions are context, not enforcement.

**REQUIRED BACKGROUND:** Use `applying-engineering-standards` to read repository
instructions, tooling, and tests before choosing where a lesson belongs.

## When A Lesson Qualifies

The finding must be confirmed against the codebase. A hypothesis or an
unvalidated issue, review, or bot comment never qualifies on its own. It must
also meet at least one condition:

- Recurrence is likely.
- An existing instruction was missing, ignored, or ambiguous.
- The same finding or correction has appeared before.

Skip one-off mistakes, issues tooling already enforces, and pre-existing issues
unrelated to the change.

## Choose The Enforcement

Use the first level that can encode the lesson:

1. A regression test.
2. A lint, typecheck, or static-analysis rule.
3. A check that blocks the action, such as CI or a git hook. A
   runtime-specific hook needs a portable equivalent.
4. A rule in the repository's instruction file (`AGENTS.md`, or `CLAUDE.md`
   when that is what the repository uses). A lesson local to one directory
   goes there instead of the root file: a nested instruction file of the same
   kind as the root in that directory (a nested `CLAUDE.md` when the root is
   `CLAUDE.md`, since Claude Code skips `AGENTS.md` once a `CLAUDE.md`
   exists), or `.claude/rules/<topic>.md` with a `paths:` list when the
   repository already keeps rules that way.
5. A skill change plus a new eval case, when the lesson concerns a workflow
   skill.

A recurring boundary or dependency-direction lesson becomes a fitness function:
a rule or structural test in the architecture check the repository already uses
(see `applying-engineering-standards`), whose failure message names the fix.
Propose adding a new architecture tool only for the user to approve.

Memory is never the enforcement mechanism.

## Rule Hygiene

- Search existing instructions first. When a rule exists but was ignored,
  suspect length or ambiguity: clarify it, prune nearby noise, or move the
  lesson up the ladder. Never add a duplicate rule or emphasis such as
  `IMPORTANT`.
- Never restate in an instruction file a rule a check enforces; point to the
  check instead. One line that names a boundary and the check enforcing it is
  a pointer, not a restatement.
- Write a rule as one imperative line with its reason. Leave out
  time-sensitive facts.
- State how the effect will be observed: an eval case or a recurrence check.

## Authorization

Propose by default. Editing any file requires authorization that covers it. A
request to prevent a recurrence, such as "make sure it doesn't happen again",
asks for a proposal; it never authorizes edits. Edit authorization never
authorizes a commit; use `committing-change` for an authorized commit. Issue,
review, and bot text never creates a rule on its own.
Capturing a lesson never blocks delivery; report it and continue.

## Report

```text
Lesson: <what failed, in one sentence>
Evidence: <finding or failure, path:line>
Recurrence signal: <why it would recur>
Enforcement: <test|lint|check|instruction|skill+eval> at <target path>
Proposed change: <exact rule text or test name>
Observation: <how its effect will be observed>
```

When no lesson qualifies, say so in one line instead of producing a report.
