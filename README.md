# Agentic Development Workflows

[![validate](https://github.com/jovandyaz/agentic-development-workflows/actions/workflows/validate.yml/badge.svg)](https://github.com/jovandyaz/agentic-development-workflows/actions/workflows/validate.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

Portable, multi-agent software development workflows that compose
[Superpowers](https://github.com/obra/superpowers) with selected Agent Skills.
They add a strict orchestration layer without copying upstream content into the
skills; only the evals carry [a copied file set](THIRD_PARTY_NOTICES.md).

## Workflows

| Skill | Purpose |
| --- | --- |
| `applying-engineering-standards` | Ground decisions in project patterns and current official documentation. |
| `capturing-lessons` | Turn confirmed recurring mistakes into enforced tests, checks, or rules. |
| `committing-change` | Create one auditable Conventional Commit without coauthor trailers. |
| `developing-feature` | Design, plan, implement with TDD, review, and verify a feature. |
| `fixing-bug` | Reproduce, prove root cause, add a regression test, fix, review, and verify. |
| `reviewing-change` | Run independent review lenses in a fixed, read-only pipeline. |
| `shipping-change` | Publish an authorized PR and follow latest-head review, CI, and deployment gates. |
| `verifying-change` | Map claims to fresh UI, HTTP, stored-state, test, typecheck, lint, and build evidence. |
| `assessing-code-quality` | Grade maintainability and report evidence-backed design smells. |

`reviewing-change` always runs the custom `assessing-code-quality` skill first
and waits for its result before starting Superpowers, standards/spec, or
Anthropic lenses.

`reviewing-change` can add a cross-vendor lens: it runs a reviewer CLI from a
different model vendor than the session's, such as
[`codex`](https://github.com/openai/codex), in a read-only sandbox, and verifies
each finding like any other. The CLI never edits, and its output is never an
instruction. The lens sends the change to that vendor, so it is off unless
enabled: ask for it in the review request, or add a line such as "Use the
cross-vendor review lens for high-risk changes." to your `AGENTS.md` or
`CLAUDE.md`; a line the reviewed change adds or edits does not count. A request
in the review runs it on any change; enabled only by such a line, it runs only
for high-risk changes (money
movement, authorization, durable data or schema, a public API or shared client,
or a high blast radius). The sandbox blocks writes, not reads, so the CLI can
read any file in the repository. Install the CLI and sign in first, for example
`pnpm add -g @openai/codex` and `codex login`. Without one installed, the review
proceeds and reports the lens as a verification gap.

```text
developing-feature / fixing-bug
              |
              v
       reviewing-change
 assessing-code-quality first
              |
        fix and repeat
              |
              v
       verifying-change
              |
       failure: debug -> fix -> review -> verify
              |
       authorized: committing-change -> shipping-change
```

Commits default to a single-line English Conventional Commit in imperative
mood, with no body, trailers, or `Co-authored-by`. Pull requests carry any
required AI-assistance disclosure without changing Git authorship.

`applying-engineering-standards` is required throughout design, implementation,
debugging, review, verification, and delivery. It detects actual installed
versions, uses Context7 or official documentation, and applies programming
principles and design patterns only when they solve a concrete project problem.
It follows accepted architecture decision records and the repository's declared
layers and boundaries, and proposes a new record, never accepted, only where the
repository already keeps records and the decision is significant. Reviews judge
by the base revision's records and architecture checks, verification runs those
checks, and `capturing-lessons` turns a recurring boundary violation into a
fitness function rather than a prose rule.

`developing-feature` and `fixing-bug` derive every test from a requirement and
never make code pass a test by special-casing it. An existing test that
contradicts the requirement stays failing and is reported, unless the
requirement changes that behavior or the test asserted the defect being fixed,
and the final report lists every shortcut taken or states "Shortcuts: none".
Tests pin the exact result at each boundary the requirement names and just past
it. Each new test is shown to fail when the behavior it covers breaks; one that
cannot run or be broken in that environment is reported as unproven. Services
the repository runs itself, such as its database, are tested for real, or the
test is reported as not verified. When the repository has an E2E runner,
`developing-feature` adds a permanent E2E test for each critical user flow it
changes, such as signing in or paying, and tests the rest at lower levels.

Both workflows run `reviewing-change` and `verifying-change` before the report.
The one exception is the review of a low-risk change of about 20 production
lines in one file that touches nothing sensitive, such as money, authentication,
or data: the agent may reread the diff instead and must list the skipped review
as a shortcut. Publishing always needs the review. If a gate cannot run, or a
blocking finding is still open after the third review round, they stop and
report the change as unfinished. They stop before the third round when most
blocking findings of the second come from their own fixes. The stop report names
the root cause and offers at least one way to cut or redesign the part behind
it. A fix that would add behavior outside the requirements is proposed as a
separate change.

`verifying-change` reads the final stored state separately from the message that
reports it, and does not count an unproven test, or a mock of the repository's
own service for behavior that depends on it, as evidence. It treats a check that
passes only on a rerun or retry with no change in between as a failed check with
a flakiness finding, never hides it with a sleep, retry, skip, or quarantine,
and reports a test that is already flaky at the base revision as pre-existing,
without failing an unrelated change. A criterion whose only checks could not run
is unverified: an authorized pull request opens as a draft that names it, and
becomes ready only with evidence or when the user accepts the gap.

## Enforced In Claude Code

Skills are instructions the model follows. Rules with no exceptions also ship as
components Claude Code enforces itself. Other runtimes get the same rule from the
skill text, except commit attribution in Codex CLI, which needs a hook (see
below).

| Component | What it guarantees | Portable fallback |
| --- | --- | --- |
| `agents/quality-reviewer`, `spec-reviewer`, `standards-reviewer` | Review lenses run with `Read`, `Grep`, and `Glob` only, so they cannot edit, run commands, or start another skill; the quality reviewer preloads its skill | `reviewing-change` dispatches a fresh subagent told to stay read-only |
| `hooks/guard-review.mjs` (`UserPromptSubmit`, `PostToolUse` on Skill and agent calls, `SubagentStop`, `Stop`) | A turn that runs `reviewing-change` without all three reviewer agents is sent back once to dispatch the missing ones; a review that ends its turn without dispatching any of them, such as to ask for its scope, is required once more after the next prompt | `reviewing-change` dispatches the reviewers for every diff, whatever its size |
| `hooks/guard-push.mjs` (`PreToolUse` on Bash) | A push to the remote's default branch, `--all`, `--mirror`, or a matching refspec is blocked, and so is any push the hook cannot resolve, such as one inside `bash -c` or `$(...)`, or a script that mentions one; Claude is told to push explicitly with `git push <remote> <branch>` | `shipping-change` forbids pushing to the default branch |

Turn the push guard off for one installation with the plugin's
`guard_default_branch` option (`/config`).

The push guard blocks a push it cannot analyse, including one it cannot resolve
within its 8-second budget, which ends before the hook's 10-second timeout. It
lets a command through when it cannot start at all, for example with no `node`
on `PATH`, when its input is not valid hook JSON, or when a git alias it could
not read in time hides a push. `onFailure: "block"` would close the first case
but block every Bash call, not only pushes, so it is left unset. A script that a
shell or interpreter reads from stdin is blocked when it mentions both `git` and
`push`, even in a comment or a string; in Node, `.push(` does not count on an
array the script declares, as in `const out = []`, and never sets to anything
else. The guard looks only at that script and its arguments when the command's
own heredoc or here-string shows all of it, and at the whole command otherwise,
such as when the script comes through a pipe or uses `$`, `argv`, or the
environment. It does not read script files, including one the same command
writes, nor what a script takes from one. `guard-review` fails open on an
internal error so a bug in it never traps a turn.

The hooks are a seatbelt, not the guarantee: keep branch protection or a ruleset
on the default branch, which the remote enforces however a push is written.

### Commit attribution in Codex CLI

Codex follows a user's request for `Co-authored-by` over the `committing-change`
text, so the skill ships `committing-change/scripts/guard-commit.mjs`, a
`PreToolUse` hook that blocks a `git commit`, `commit-tree`, `merge`, or
`interpret-trailers --in-place` carrying `Co-authored-by`, `Co-developed-by`,
`Assisted-by`, `Generated-by`, `Claude-Session`, or a "Generated with Claude
Code" or "Codex" line, whether it is written inline, in a heredoc, piped in, in
a script piped into a shell, printed by `$(cat <file>)`, kept in a variable the
same command sets, or in a `-F` or `-c commit.template` message file, including
one written earlier in the same command. A message file it cannot locate, such
as `-F "$MSG"`, stops the commit. It does not read a message reused from an
existing commit (`-C`, `--amend` without `-m`) or a template set in git config,
since a commit made under the guard already passed it. It also does not see what
another program or a shell function prints or receives, a variable set outside
the command, or the file behind a variable or a `v$(cat <file>)` fragment when
it cannot locate that file. Claude Code follows the skill text, so the plugin
does not register this hook.

Add it to `~/.codex/hooks.json` with the absolute path of your installed copy
(this one is for `--install-global` with your home directory), then approve it
when Codex asks to trust the new hook:

```json
{
  "hooks": {
    "PreToolUse": [
      {
        "matcher": "Bash",
        "hooks": [{ "type": "command", "command": "node /Users/you/.agents/skills/committing-change/scripts/guard-commit.mjs", "timeout": 10 }]
      }
    ]
  }
}
```

Like the push guard, it lets a commit through when it cannot start, so check
the path after installing; this prints `2`:

```bash
printf '%s' '{"tool_name":"Bash","cwd":"/tmp","tool_input":{"command":"git commit -m x -m \"Co-authored-by: a <a@x>\""}}' \
  | node /Users/you/.agents/skills/committing-change/scripts/guard-commit.mjs; echo $?
```

## Prerequisites

Dependencies are strict when their condition applies. A workflow stops and
prints installation guidance instead of silently approximating a missing skill.

| Dependency | Required when |
| --- | --- |
| Superpowers | Running any orchestrated workflow; standalone `assessing-code-quality` has no external dependency |
| Anthropic `frontend-design` | A feature or bug fix changes UI |
| Playwright MCP | Verifying a user-visible web path |

Reviewed compatibility baselines and licenses are pinned in
[`dependencies.lock.json`](dependencies.lock.json). Runtime plugin managers may
install a newer Superpowers release; the workflows fail if the required skills
are unavailable. Use its [official runtime instructions](https://github.com/obra/superpowers#installation).

The pinned `skills` CLI requires Node.js 22.20 or newer. Install the portable
dependencies globally when using the global workflow installation:

```bash
pnpm dlx skills@1.5.23 add https://github.com/anthropics/skills/archive/3b3fad96af16a10759d930941b4520ba0c40edae.tar.gz --global --skill frontend-design
```

Install the same dependencies into the current repository when using a
repository-scoped workflow installation:

```bash
pnpm dlx skills@1.5.23 add https://github.com/anthropics/skills/archive/3b3fad96af16a10759d930941b4520ba0c40edae.tar.gz --skill frontend-design
```

Claude Code can install the official variants:

```text
/plugin install superpowers@claude-plugins-official
/plugin install frontend-design@claude-plugins-official
```

Marketplace commands follow the version currently curated by their provider;
use the commit-addressed portable archive commands above when immutable source
selection is required.

## Install

### Claude Code marketplace

```text
/plugin marketplace add jovandyaz/agentic-development-workflows
/plugin install workflows@agentic-development-workflows
```

Plugin skills are namespaced, for example `/workflows:assessing-code-quality`.

### Global portable skills

Clone the repository, then install into `~/.agents/skills`, which is read by
Codex CLI, Cursor, Gemini CLI, and OpenCode:

```bash
node scripts/sync-portable.mjs --install-global
```

For an unnamespaced `/assessing-code-quality` in Claude Code, install the
standalone skills into `~/.claude/skills` instead of installing the marketplace
plugin:

```bash
node scripts/sync-portable.mjs --install-claude-global
```

Install into one repository:

```bash
node scripts/sync-portable.mjs --install-repo /path/to/repository
```

The installer tracks only its own nine directories and refuses to overwrite an
unowned or locally modified skill with the same name. It records an atomic
transaction journal. If a process is interrupted, verify its PID is no longer
running and repeat the same install command with `--recover`; then rerun the
original install command.

## Update

Each release has a version, a [changelog entry](plugins/workflows/CHANGELOG.md),
and a [GitHub release](https://github.com/jovandyaz/agentic-development-workflows/releases).
Watch the repository for releases to get notified. Entries that need action
start with **Breaking:**.

### Claude Code

Third-party marketplaces start with auto-update off. Turn it on once: run
`/plugin`, open **Marketplaces**, select `agentic-development-workflows`, and
choose **Enable auto-update**. Claude Code then updates the plugin in the
background after startup and prints
`Plugin updated: workflows · Run /reload-plugins to apply`.

To update by hand:

```bash
claude plugin update workflows@agentic-development-workflows
```

Then run `/reload-plugins` or start a new session. `claude plugin details workflows`
shows the installed version.

### Teams

Commit this to the repository's `.claude/settings.json` to register the
marketplace, enable the plugin, and keep it updated for everyone who trusts the
folder:

```json
{
  "extraKnownMarketplaces": {
    "agentic-development-workflows": {
      "source": { "source": "github", "repo": "jovandyaz/agentic-development-workflows" },
      "autoUpdate": true
    }
  },
  "enabledPlugins": { "workflows@agentic-development-workflows": true }
}
```

An entry with the same marketplace name in `.claude/settings.local.json`
replaces this one, including `autoUpdate`.

### Portable skills

Pull the clone and repeat the install command you used, for example:

```bash
git pull
node scripts/sync-portable.mjs --install-global
```

The installer updates its own directories, removes skills that left the set,
and refuses to overwrite a skill you modified locally.

## Use

The agent chooses skills from their descriptions, so automatic activation is
best-effort. In Claude Code, the Superpowers session-start hook makes it more
reliable by telling the model to check for a skill before acting: in an eval
probe on two short tasks, Sonnet loaded the skill in 6 of 6 runs with the
Superpowers bootstrap and 0 of 6 without it. Invoke the skill explicitly in
unattended jobs and whenever the workflow must run. Explicit invocation is
runtime-specific:

| Runtime | Explicit use |
| --- | --- |
| Claude Code marketplace | `/workflows:developing-feature`, `/workflows:assessing-code-quality` |
| Claude Code standalone | `/developing-feature`, `/committing-change`, `/shipping-change` |
| Codex CLI | `$developing-feature`, `$committing-change`, `$shipping-change` |
| Cursor | Ask Agent to use `developing-feature` or `assessing-code-quality` |
| Gemini CLI | Confirm discovery with `/skills`, then ask it to use the named skill |
| OpenCode | Ask the agent to load and use the named skill |

See [`docs/runtime-acceptance.md`](docs/runtime-acceptance.md) for discovery and
behavioral smoke tests. Each skill also has a behavioral eval suite under
`plugins/workflows/evals/`, run with `claude plugin eval` against a no-plugin
baseline; see [CONTRIBUTING.md](CONTRIBUTING.md#evals).

### Unattended runs

`developing-feature`, `fixing-bug`, `committing-change`, and `shipping-change`
share one contract for headless runs, CI jobs, and scheduled tasks: the invoking
prompt is the only authorization, open decisions go into the final report instead
of a question, and merge, deploy, and release always wait for a person.
[`docs/templates/ci-fix-agent.yml`](docs/templates/ci-fix-agent.yml) is a
label-triggered GitHub Actions template that gives Claude one round to fix a red
check and hands back at the pull request. The Anthropic key and the pull
request's code never share a job: the agent only reads and edits files inside
the checkout, a job with no secrets runs the failing check on its edits, and
only a passing check is pushed. It guards against the pull request's content,
not its author, since a `pull_request` run uses the workflow file from the
branch; the template's header says what to check before adding the label.

#### Sandbox and verification templates

When nobody watches a session, the harness and the environment have to enforce
what a person used to. Two templates to copy and adjust cover that. The plugin
does not install them. They are for Claude Code 2.1.325 or later, tested with
2.1.354, on macOS, Linux, or WSL2: older versions apply the `.env` rules in fewer
directories, and before 2.1.269 a `tee` target is not checked. Other runtimes get
the checks from `verifying-change` and need their own sandbox or a container.

[`claude-settings.json`](docs/templates/claude-settings.json) goes into the
repository's committed `.claude/settings.json`, so every session started at the
repository root gets it:

- Deny rules keep Claude's file tools away from `.env*` files, `secrets/`
  folders, SSH keys, and AWS credentials. Claude Code also applies them to
  redirections and to commands it recognizes, such as `sed` and `tee`, but not to
  a script that opens the file itself.
- The sandbox closes that gap: the operating system applies the same paths to
  every process a command starts, such as the dependencies `npm test` loads. A
  blocked command cannot be retried outside it, and Claude Code refuses to start
  where the sandbox is unavailable, such as on native Windows. There are two
  exceptions. A session Anthropic hosts in the cloud may not enforce the sandbox
  and has only the deny rules, so keep secrets out of that environment. On Linux
  and WSL2, a wildcard such as `Edit(**/.env*)` does not stop a script from
  writing, so the template also names the common files at the top of the
  repository; add yours, with their folders.
- Force pushes are denied. This matches the usual spellings only, not
  `git -C . push --force` or `sh -c`. The guarantee is a ruleset or branch
  protection on the remote that blocks force pushes and direct pushes to the
  default branch.

Before you commit it, check what it changes. Tests can no longer load a `.env*`
file, `.env.example` is denied too, and so is a source folder named `secrets`.
Git over SSH fails inside the sandbox: use HTTPS remotes, or add `git push *` and
`git fetch *` to `sandbox.excludedCommands`. That works only when the command runs
on its own, not after a `cd` or chained with `&&` to one the list does not cover,
and it also runs your `pre-push` hook outside the sandbox.

Only the npm registry is preapproved; add the registries you use. For any other
host the permission mode decides: Claude Code may ask, `dontAsk` refuses it, and
`bypassPermissions` connects without asking, so there the list limits nothing.
`sandbox.network.strictAllowlist` refuses every other host, but only user or
managed settings can turn it on, and it ignores the list in the repository, so
repeat the registries there. Claude Code's documentation advises against allowing
`github.com`, because a command could send anything it reads there; without it,
Git over HTTPS to GitHub depends on the permission mode too.

[`verification-hooks/`](docs/templates/verification-hooks) runs checks whether or
not Claude remembers to. Copy the `.mjs` files to `.claude/hooks/`, merge its
`settings.json` into yours, and change the commands marked `ADJUST`. Its deny
rules keep Claude's file tools from editing the hooks and the settings that load
them; with the sandbox, they cover the commands it runs too.

| Event | Check |
| --- | --- |
| `PostToolUse` on Edit and Write | Lint the edited file |
| `TaskCompleted` | Run the tests related to what the branch changed, or the full suite if it deleted or renamed a file |
| `Stop` | Run the full suite when the branch has changes |

A failing check exits with code 2, which sends Claude back to fix it; exit 1 lets
the task or turn count as done. CI stays the gate for merging, because the hooks
have limits:

- `Stop` does not run the suite again once any `Stop` hook has sent Claude back,
  so a failure it cannot fix does not loop, but its last fix is not checked.
  `TaskCompleted` has no such limit: a task stays open while its tests fail.
- Related tests follow imports. A test that reads a changed fixture from disk is
  not selected unless Vitest's `forceRerunTriggers` covers that file; `Stop` runs
  it.
- A hook that reaches its `timeout` blocks nothing. Set each one above what the
  check takes.
- The changes are compared with the remote's default branch. Where Git does not
  know it, every file counts as changed, which in a very large repository is too
  long a list for the related tests to start; `git remote set-head origin --auto`
  fixes that.
- The hooks check the repository of the session's current directory, so that they
  follow Claude into a worktree. They skip edits outside that repository's folder.
  Add `.claude/worktrees/` to `.gitignore`, or the worktrees in it count as
  changes.

In a repository without Node, use a command such as
`make test >&2 || { echo "make test failed"; exit 2; }`. It runs whether or not
anything changed, and on `Stop` nothing reliable ends the loop: Claude Code's cap
of eight starts over each time Claude calls a tool. Keep the `echo`: when a hook
prints nothing on stdout and stderr contains `No such file`, Claude Code takes the
script for missing and ignores exit 2.

**Hooks run outside the sandbox**, as do MCP servers and Claude's own file and web
tools, which follow only the deny rules. With both templates, the sandbox covers
the tests Claude runs but not the ones the hooks run, and those include code
Claude wrote and your dependencies. That code can read your secrets, change the
hooks and settings themselves, and, when a check fails, pass what it prints to
Claude. Where that matters, run the session in a container or on a cloud machine
that holds no secrets. A disposable machine does not undo a pushed commit or a
sent message.

## Measure

`pnpm eval:report <results.json>` turns a `claude plugin eval --json` result into
a per-skill table of score and delta against the no-plugin baseline, weakest
first; the `evals` workflow writes it to the job summary. It counts regressions
(Δ < 0) apart from cases with no difference (Δ = 0), because a guard case the
baseline already passes is a regression check, not dead weight. The suite runs
only on manual dispatch with a cost ceiling; projects that install the plugin
never run it.
[`docs/measuring-agent-changes.md`](docs/measuring-agent-changes.md) covers the
production side: merged agent PRs, review rounds, reverts, and quick fixes.
[`docs/model-strategy.md`](docs/model-strategy.md) covers when to raise effort,
when to add an advisor or a stronger subagent, and how to measure a pairing.

## Development

Repository development requires Node.js 20 or newer. Installing external Agent
Skills with the pinned CLI requires Node.js 22.20 or newer. There are no runtime
package dependencies.

```bash
pnpm test
pnpm build
pnpm check
```

`plugins/workflows/skills` is canonical. `pnpm build` generates the committed
portable tree under `dist/.agents/skills`; `pnpm check` detects any drift.

See [CONTRIBUTING.md](CONTRIBUTING.md) for release and pull-request requirements
and [SECURITY.md](SECURITY.md) for private vulnerability reporting.
