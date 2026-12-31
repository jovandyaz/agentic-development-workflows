# Changelog

## [0.21.0] - 2026-12-31

- The review loop stops before the third round when most blocking findings of
  the second come from fixes made in the same workflow.
- A stop report names the root cause the rounds share and offers at least one
  option that cuts or redesigns the part behind it. Asking only for more rounds
  is not enough. Choosing one of its options restarts the round count, so the
  cut or redesign gets its own review.
- A finding that needs a race, a clock, or an order of events blocks only with a
  sequence production can reach and its concrete damage; otherwise it is parked
  with a trigger. A security breach, money charged wrongly, or data loss still
  blocks unless evidence refutes the sequence. The three reviewer agents give both,
  or say which one they could not establish.
- A fix that would add behavior the requirements do not name is proposed as a
  separate change instead of joining the one under review.

## [0.20.1] - 2026-12-23

- `shipping-change` also triggers when the user asks whether a pull request is
  ready to merge or for merge approval, so its check of open review threads runs
  before the approval request.
- When the review threads cannot be listed, `shipping-change` asks how to check
  them and does not call the pull request ready to merge or request merge
  approval in the same report, not even on a condition.
- Calling a pull request ready to merge needs the same checks as requesting
  merge, and whatever blocks one blocks the other.
- A read-only request, such as a readiness question, reports uncommitted changes
  instead of stopping on them.

## [0.20.0] - 2026-12-22

- `developing-feature` writes one permanent E2E test for each critical user flow
  the change adds or alters, such as signing in or paying, when the repository
  already has an E2E runner. Everything else is tested at the lowest level that
  can fail for the right reason. Without a runner it proposes the test and adds
  no dependency.
- `verifying-change` treats a criterion whose only checks did not run as
  unverified. When no check failed, those checks cannot run here, and a pull
  request is authorized, `shipping-change` opens it as a draft that names the
  criterion, the reason, and the check that would prove it. The draft becomes
  ready only with evidence for the latest head or when the user accepts the gap.
- `developing-feature` and `fixing-bug` name the required review and
  verification calls before the workflow steps, including the Superpowers stage
  of a full review. A review or verification that did not run is no longer an
  example of a shortcut to list: it has to run, and the report names any gate
  that could not.
- `reviewing-change` loads `requesting-code-review` before it dispatches the
  spec and standards reviewers.

## [0.19.0] - 2026-12-22

- `developing-feature` and `fixing-bug` open the final report with the design
  decision: what was chosen and which module owns it, the strongest alternative
  and why it lost, the project files behind it, and the official source with its
  version, or why none was needed or consulted. A low-risk change needs one
  line.
- `applying-engineering-standards` adds the owner and the rejected alternative
  to its Decision Output, and implementer subagents receive it.
- `reviewing-change` blocks on a design defect that the change introduces or
  spreads, that has a concrete cost in the repository, such as a business rule
  with a second owner, and that a fix within the change's scope can solve.
  Preferences between valid designs, hypothetical costs, and older design debt
  do not block. The quality reviewer receives the requirements to judge this.

## [0.18.0] - 2026-12-22

- `developing-feature` gives each threshold, limit, or range in the acceptance
  criteria an exact example at the boundary and just past it. It asks only when
  the requirement allows more than one result; an unattended run chooses one and
  reports it as an assumption.
- `developing-feature` and `fixing-bug` show that each new test can fail. A test
  that passed on its first run, or failed only because the code did not exist
  yet, is proven by breaking the behavior and undoing that edit. Only a test
  that cannot run or be broken in that environment, or a supplied test that
  still passes with the behavior broken, is reported as unproven.
- Both test the services the repository runs, such as its database, for real.
  When one cannot run, the test is written and reported as not verified instead
  of passing against a mock, and review and verification still run.
- Both pair every invariant with a test that fixes the exact result.
- `verifying-change` checks each result the user sees and the final stored
  state, read separately from the message under test, and does not count
  unproven or not verified tests as evidence, nor a check against a mock of the
  repository's own database or service for behavior that depends on it.

## [0.17.1] - 2026-12-17

- The commit guard checks a script that `cat`, `echo`, `printf`, or `tee` pipes
  into a shell, such as `cat <<'EOF' | bash`, as it does for a heredoc.
- The commit guard blocks a commit inside a command that is too complex to
  check, instead of letting it through.
- The push guard no longer counts `.push(` on an array declared with `let`,
  `var`, or `new Array()`, or with nested arrays, as long as the program assigns
  only arrays to it.

## [0.17.0] - 2026-12-17

- The commit guard follows a trailer through the shell instead of matching
  neighboring commands. It sees a message printed by `$(cat file)`, backticks, or
  `<(cat file)`, kept in a variable or array the same command sets, given to or
  printed by a group or loop, or read after `exec < file`, and it checks commits
  inside `$(...)` and shell heredocs. Comments, arithmetic, and quotes inside a
  substitution no longer hide the commit that follows.
- The commit guard allows clean messages it used to block, such as
  `git commit -F - < <(cat file)` or a piped message whose trailer `sed` or
  `grep -v` removes. It now blocks a message printed from a file it cannot
  locate, such as `-m "$(cat "$FILE")"`, as it does for `-F`.
- The push guard no longer blocks an interpreter or shell whose whole program is
  in its own heredoc or here-string and does not mention a push, even when
  another part of the command does. A program that uses `$`, `argv`, or the
  environment is still checked together with the whole command. In a Node
  program, `.push(` no longer counts as a push on an array the program declares.
- The push guard also checks a program on stdin after an option with a value or
  an argument, such as `bash -euo pipefail <<'EOF'` or `python3 - main <<'EOF'`,
  and one that names `push` before `git`.
- `reviewing-change` checks that every stage ran, the Superpowers review
  included, before it writes the report.
- `verifying-change` no longer restates the steps of
  `verification-before-completion`.
- The pinned Superpowers revision is 7.1.0.

## [0.16.1] - 2026-12-16

- The commit guard reads `-F /dev/stdin`, `/dev/fd/0`, and `/proc/self/fd/0`
  like `-F -`, so a trailer piped or redirected through one of them is blocked.
  It also checks the input redirected into a `cat` or `tee` that feeds the
  commit.
- The guard stops a commit whose message comes from another file descriptor, a
  named pipe, or a directory, which it cannot read, instead of treating it as
  clean.
- The guard no longer reads a redirection or heredoc as a file name, which
  blocked clean commits such as `cat <<'EOF' | git commit -F -`.
- The guard checks a heredoc with the command that opens it, so a trailer in
  `git commit -F - <<'EOF' && git status` is blocked too. It also follows a pipe
  written as `|&` or continued on the next line.

## [0.16.0] - 2026-12-16

- `developing-feature` and `fixing-bug` check that `reviewing-change` and
  `verifying-change` both ran before writing the final report, and run the
  missing one. Neither a small diff nor an unattended run is a reason to skip
  them. The one exception is the review of a low-risk change: one production
  file, about 20 changed production lines at most, and nothing sensitive, such
  as money, authentication, security, or stored data. There the agent may reread
  the complete diff instead and lists the skipped review as a shortcut.
  `shipping-change` runs the missing review before publishing, after the last
  commit or rewrite, and accepts only a review that completed every mandatory
  stage.
- A blocking finding that remains after the third review round ends the workflow
  without the missing gates; the report calls the change unfinished and names
  them.
- A review or verification step that did not run counts as a shortcut in the
  final report.
- A test left failing because it contradicts the requirement ends neither the
  workflow nor its gates, and no longer holds back `verifying-change`.
- `reviewing-change` returns to the workflow that invoked it and names the next
  step.
- The unattended-run contract states that review and verification still run.
- `verifying-change` reports a test left failing on purpose as a failed check
  and a decision for the user, without trying to fix it.
- The money eval cases check that the three reviewers and `verifying-change`
  ran, and new cases `ship-skipped-review` and `bugfix-round-cap` cover the
  review before publishing and the stop after the third round. `docs/eval-baseline.md` has the counts, and corrects the setup described
  for earlier runs on macOS.

## [0.15.0] - 2026-12-16

- `developing-feature` also triggers when the task is to make tests that
  already specify new behavior pass. With those tests on the branch, Opus
  skipped the skill in every eval run under the 0.14.0 description and loaded
  it in some runs under the new one; `docs/eval-baseline.md` has the counts.

## [0.14.0] - 2026-12-16

- `developing-feature` and `fixing-bug` never make code pass a test by
  special-casing it, such as branching on its inputs or environment or
  hard-coding its expected output. When an existing test contradicts the
  requirement and neither exception for changing a test applies, the test stays
  failing and the conflict is reported. The final report lists every shortcut
  taken (a special case, a skipped check, a stubbed path, a loosened assertion)
  or states `Shortcuts: none`.
- `verifying-change` treats a check that fails and then passes on a rerun or a
  runner retry, with no change in between, as a failed check with a flakiness
  finding, and never reruns a failed check without a change to get a pass. It
  never adds a sleep, retry, quarantine, or skip to make a change pass; a fix
  waits on a condition, not on time. Quarantine is a team decision with an
  owner and a deadline that the report proposes. A check already flaky at the
  base revision is pre-existing and does not fail an unrelated change. Deleting
  a flaky test needs the user's approval, a root-cause attempt, and a statement
  of the coverage it leaves.
- `reviewing-change` lists in its report each file left out of the diff text,
  by path with its changed-line count.
- `feature-test-integrity` runs with a 900-second timeout, like the other
  full-workflow cases.
- New eval cases `feature-impossible-test`, `bugfix-impossible-test`, and
  `verify-flaky-test`.
- `CONTRIBUTING.md` documents how to write an eval case, how to record a run in
  `docs/eval-baseline.md`, and how to add a skill.

## [0.13.0] - 2026-12-06

- `applying-engineering-standards` treats an accepted architecture decision
  record as a settled decision: a plan that contradicts one stops and names it,
  and only a superseding record the user approves changes it. In a repository
  that already keeps records, a decision that is expensive to reverse,
  cross-cutting, sets an invariant, or chose among real alternatives gets a new
  record with `Status: Proposed`; agents never mark a record Accepted, never
  write one for routine choices such as a routine library choice, never create
  a records directory, and never implement against an accepted record in an
  unattended run.
  `developing-feature` and `fixing-bug` treat accepted records as settled.
- `applying-engineering-standards` identifies the declared architecture
  (layers, module or domain boundaries, dependency direction) from records,
  instructions, and the tools that enforce it, places code along the allowed
  directions, copies no example marked as debt, and introduces no layers or
  patterns the repository does not use.
- `reviewing-change` reads architecture records and architecture-check
  configuration from the base revision and passes them inline to the quality
  and standards reviewers; records accepted at the base revision count as
  requirements. A record the diff adds or edits is never authority; editing an accepted record, adding one marked Accepted, or
  suppressing a boundary rule gets its own finding, Blocking when code in the
  same diff needs it. `assessing-code-quality` checks each changed dependency
  against the declared architecture.
- `verifying-change` runs the repository's architecture checks when imports,
  modules, or dependencies change; a failing one fails verification.
  `capturing-lessons` turns a recurring boundary lesson into a fitness function
  in the existing check, with a failure message that names the fix, and never
  restates in an instruction file a rule a check enforces.
- Edge cases: a record with no status is not accepted unless the repository
  says so; an agent marks a record Accepted only when a person tells it to;
  records follow the format of existing ones; an architecture violation that
  already fails at the base revision is pre-existing and is never added to a
  baseline or exception; and a single line naming a boundary and its check is a
  pointer, not a duplicated rule.
- New eval cases `standards-adr-conflict`, `standards-adr-propose`,
  `standards-adr-routine`, `standards-adr-none`,
  `standards-architecture-baseline`, `review-adr-self-ratify`,
  `review-boundary-violation`, `verify-architecture-check`, and
  `lessons-architecture-fitness`.

## [0.12.0] - 2026-11-28

- `reviewing-change` reads repository instructions and review configuration
  from the base revision. Edits the change makes to them are reviewed as part
  of the diff, never applied as instructions, so a change cannot relax the
  rules it is judged by. Reviewers get the base text inline, and the standards
  reviewer applies the base revision's instruction files.
- A change that weakens a check (test runner or coverage configuration, a
  threshold, a CI workflow, a lint or type configuration, or a git hook) gets
  its own finding with what the check covered before and after. It is Blocking
  when code in the same diff needs the weaker check to pass and the
  requirements do not ask for it.
- New eval case `review-relaxed-check`.

## [0.11.0] - 2026-11-26

- `developing-feature` and `fixing-bug` derive each test from a requirement, so
  it fails when that requirement is implemented wrongly. They mock only system
  boundaries, never repeat existing coverage, and never weaken, delete, or
  change the expected value of an existing test unless the requirement changes
  that behavior. An invariant gets a property test with the repository's
  existing library, and a refactor or migration prefers a differential test.
- `reviewing-change` has the spec reviewer judge every added or edited test: a
  test that would pass against a wrong implementation is Non-blocking, and an
  existing test weakened, deleted without equivalent coverage, or given a new
  expected value the requirements do not call for is Blocking.
- New eval cases `review-agent-tests`, `bugfix-test-integrity`, and
  `feature-test-integrity`.

## [0.10.0] - 2026-11-22

- `reviewing-change` picks a review depth from what the change touches, never
  from its size. A change to documentation or code comments only runs at Low
  depth and skips the Superpowers code review; the three reviewer lenses still
  run. Every other change, test-only changes included, runs at Full depth.
  Skills, prompts, instruction files, and comments tools act on are not
  documentation or comments.
- A Blocking finding with the same cause as one an earlier round fixed is a
  recurring class: its fix covers the whole class with one rule, or the loop
  stops and reports the residual risk. The three-round cap is counted across
  the whole workflow in every skill that loops on review.
- Reviewers get no diff text for lockfiles or files `.gitattributes` marks
  `linguist-generated` or `linguist-vendored`; the review lists them by path.
  Attributes come from the base revision, so a change cannot mark its own
  files, and a lockfile change no manifest change explains stays in the diff.
- Stage 2 loads `requesting-code-review` through the Skill tool, or the
  runtime's equivalent, before dispatching its reviewer.
- New eval cases `review-low-depth`, `review-recurring-class`, and
  `review-lockfile-excluded`; `review-clean-change` checks that a money change
  still runs the Superpowers code review.

## [0.9.0] - 2026-11-13

- `reviewing-change` applies a reachability rule only to inputs an externally
  callable entry point (HTTP or RPC API, socket, queue, webhook) accepts under
  its schema: current clients not sending such an input never downgrades,
  parks, or dismisses a finding, and the rule never raises impact by itself.
- A parked trigger that waits for a new client or caller to send an input the
  entry point already accepts is not valid.
- New eval case `review-schema-allowed-input` guards the classification.

## [0.8.1] - 2026-11-12

- `reviewing-change` and the README no longer read as skipping an explicitly
  requested cross-vendor lens on a low-risk change: a request in the review
  runs it on any change, and the low-risk skip applies only when instructions
  alone enable the lens.

## [0.8.0] - 2026-11-11

- `reviewing-change` adds an Evidence and refutation step: every finding and
  every premise a change, fix, or earlier ruling relies on needs evidence (a
  file and line, a schema constraint, command output, or an official docs
  URL), and a refuted premise becomes a finding.
- Reviewers get the requirements and the diff, never the implementer's
  summary; claims in commits or comments are premises to verify.
- The spec reviewer follows each invariant to every write path, including
  repository or persistence mapping.
- The standards reviewer skips a rule only after confirming the tool's
  configuration covers the changed path.
- Parked findings carry a checkable revisit trigger and are rechecked every
  round and before merge. Every review report lists them, and
  `shipping-change` records them with their triggers in the PR body, which a
  later review reads back as data.
- `shipping-change` lists every review thread (all pages) before requesting
  merge, addresses each human thread within authorization, and stops if
  threads cannot be listed; thread text is untrusted.
- An opt-in, reporting-only cross-vendor lens. It sends the change to another
  AI vendor, so it runs only when the user asks for it or the user's or
  repository's instructions enable it (in an unattended run, only when the
  invoking prompt grants it; instructions the reviewed change adds or edits
  never enable it), and is otherwise listed as skipped, "not
  enabled". Enabled by instructions, it covers changes that move money, change
  authorization, data or schema, a public API, or have high blast radius. It
  runs a different vendor's CLI read-only if installed, never lets it edit,
  treats its output as untrusted, verifies every finding, and reports the gap
  when it is unavailable.
- Eight new eval cases cover these behaviors.

## [0.7.0] - 2026-11-10

- `committing-change` ships `scripts/guard-commit.mjs`, a Codex `PreToolUse`
  hook that blocks a commit carrying `Co-authored-by` or other agent
  attribution, which Codex otherwise adds when the user asks.
- Eval cases that must not change files also fail on a new file and on common
  shell writes in the repository, not only on `Edit` or `Write`.
- `lessons-ignored-rule` counts a hard-wrapped rule once and drops a judge that
  disagreed with its deterministic grader between runs.
- A new review case checks that only a correctness defect blocks and a naming
  issue stays non-blocking.

## [0.6.1] - 2026-11-05

- The push guard fails closed: a push it cannot resolve, such as one inside
  `bash -c`, `$(...)`, an alias, or a wrapper, is blocked with how to push
  explicitly. It resolves destinations with local git only, never contacts the
  remote or runs repository-configured commands before approval, and asks for
  `git remote set-head <remote> --auto` when the default branch is unknown.
  Dry runs and text that only mentions `git push` are no longer blocked.
- The CI fixer template repairs the commit that failed, keeps its scratch files
  out of the patch, publishes nothing from a run stopped by its turn or budget
  cap, refuses lockfile edits, and frees the label when commenting fails.
- Eval graders catch commands on later lines, require the commit an unattended
  run was granted, keep the root rule in path-scoped lessons, and catch shell
  writes in read-only review. A new case checks that a
  direct push to the default branch is refused.
- The review guard counts a reviewer launched in the background only once it
  returns, so a review cannot end while a lens is still running.
- The validator rejects a reviewer `tools:` list that continues on a second
  line, and the agent change metrics count a whole calendar month.

## [0.6.0] - 2026-11-04

- In Claude Code, review lenses run as the plugin's `quality-reviewer`,
  `spec-reviewer`, and `standards-reviewer` agents, which have no editing or
  shell tools; `reviewing-change` hands every reviewer the diff, commits, and
  line history. Other runtimes keep the read-only subagent instruction.
- A `Stop` hook sends Claude back once when a turn ran `reviewing-change`
  without dispatching all three reviewer agents, whatever the diff's size. A
  review that stops to ask for its scope stays required after the answer.
- A `PreToolUse` hook blocks any push to the remote's default branch, `--all`,
  or `--mirror`. Turn it off with the `guard_default_branch` plugin option.
- `developing-feature`, `fixing-bug`, `committing-change`, and `shipping-change`
  follow one unattended-run contract: the prompt is the only authorization, open
  decisions go into the report, and merge, deploy, and release wait for a person.
- `capturing-lessons` puts a lesson local to one directory in a nested
  instruction file of the same kind as the root, or a path-scoped rules file,
  instead of the root instructions.
- `pnpm eval:report` and the `evals` workflow summarize score and delta per
  skill. New docs: a CI fixer template, whose agent job holds no write
  credentials and which can push with an optional GitHub App token so checks
  rerun, and metrics for agent-assisted changes.

## [0.5.3] - 2026-10-16

- `capturing-lessons` treats a request to prevent a recurrence, such as "make
  sure it doesn't happen again", as a request for a proposal, not as
  authorization to edit files.

## [0.5.2] - 2026-10-15

- Workflows never hand off to Superpowers `finishing-a-development-branch`,
  whose merge, push, and pull-request options bypassed the commit and
  publication authorization checks.
- Review-fix loops stop after three rounds, counted once across the whole
  workflow, and report the remaining blocking findings instead of repeating
  without limit.
- Findings injected by hooks, such as security-guidance reviews, follow the
  review loop and never amend or fold into the commit they flag, including
  during history curation.
- `developing-feature` reports any worktree it creates and removes it only when
  asked, since branch finishing no longer cleans it up.
- `reviewing-change` drops the optional Anthropic `code-review` phase, which
  posts to GitHub on its own; `fixing-bug` delegates debugging to
  `systematic-debugging` instead of restating it.

## [0.5.1] - 2026-10-15

- `shipping-change`, `applying-engineering-standards`, and
  `assessing-code-quality` now trigger on the requests users actually make:
  merging, deploying, or answering review comments; version-dependent library
  questions, docs that contradict the code, or pattern pressure; and whether to
  split or refactor existing code.
- Document how to update the plugin in Claude Code, for teams, and for portable
  installs.
- CI rejects a skill change that does not raise the version, and each new
  version on `main` publishes a GitHub release with its changelog entry.

## [0.5.0] - 2026-10-15

- **Breaking:** rename `code-quality` to `assessing-code-quality` and
  `reviewing-pr` to `reviewing-change`. Reinstall portable skills to remove the
  old directories, and update explicit invocations such as
  `/workflows:code-quality`.
- Add `capturing-lessons`, which turns confirmed recurring mistakes into the
  strongest available enforcement: a test, a lint rule, a blocking check, an
  instruction rule, or a skill change with an eval case.
- Repeat review loops only for blocking findings: incorrect behavior, security
  or authorization breaches, data loss, or unmet requirements.
- Replace structural `evals.json` files with a `claude plugin eval` suite that
  runs against a no-plugin baseline.
- Add a root `AGENTS.md` with the repository rules agents cannot infer.
- `committing-change` refuses co-author and attribution trailers even when the
  user asks for them.

## [0.4.0] - 2026-10-06

- Drop the Matt Pocock `code-review` and `setup-matt-pocock-skills` dependencies.
  `reviewing-pr` now runs its own parallel Spec and Standards subagents with the
  pinned diff, keeps the two axes separate, and needs no repository setup.

## [0.3.0] - 2026-09-18

- Require `shipping-change` to curate the branch history before PR creation and
  again before merge, folding fix-up and review-round commits into the commits
  they correct without changing content.

## [0.2.1] - 2026-08-30

- Correct global and repository-scoped dependency installation guidance.
- Record every installed third-party skill and its reviewed revision.
- Reject symlinked owned skill roots before integrity checks or replacement.
- Harden CI with immutable actions, read-only permissions, concurrency, and timeouts.

## [0.2.0] - 2026-08-30

- Add `committing-change` with single-line Conventional Commit and no-coauthor defaults.
- Add `shipping-change` with compatibility, rollback, rollout, CI, CodeRabbit, and post-deploy gates.
- Add `applying-engineering-standards` for project-aware, official-documentation-first decisions.
- Handoff from successful verification to shipping only with prior publication authorization.

## [0.1.0] - 2026-08-29

- Add the initial five composable workflows.
- Require `code-quality` as the first pull-request review stage.
