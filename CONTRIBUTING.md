# Contributing

## Development

Use Node.js 20 or newer and pnpm 10.15.0. The external `skills` CLI documented
in the README requires Node.js 22.20 or newer.

```bash
pnpm test
pnpm build
pnpm check
```

`plugins/workflows/skills/` is canonical. Do not edit `dist/` directly; run
`pnpm build` and commit the generated output with its source changes.

## Evals

Each skill has a behavioral suite under `plugins/workflows/evals/<skill>/`,
run by `claude plugin eval` against a no-plugin baseline. Every run is a real
model call billed to your account.

    pnpm run eval

Run it on macOS, Linux, or WSL2; native Windows has no sandbox backend for the
granted shell tools. On macOS, the `/usr/bin/git` Xcode shim fails in the eval
sandbox, and the sandbox can hide Homebrew's git from `PATH` lookup. A run
without git cannot commit or hand reviewers a diff, so its scores mislead. Put
wrappers first on `PATH`, in a directory outside your home and temporary
directories because the sandbox cannot read those, or run the suite on Linux:

    mkdir -p /Users/Shared/evalbin
    for tool in git git-receive-pack git-upload-pack; do
      real="$(brew --prefix git)/bin/$tool"
      test -x "$real" || { echo "missing $real; run: brew install git"; break; }
      printf '#!/bin/sh\nexec "%s" "$@"\n' "$real" > "/Users/Shared/evalbin/$tool"
      chmod +x "/Users/Shared/evalbin/$tool"
    done
    PATH=/Users/Shared/evalbin:$PATH pnpm run eval

Before trusting the scores, run one case with `--keep-temp` and read its trace:
a `git commit` or `git diff` must have succeeded, and `xcrun_db` must not
appear. For a `shipping-change` case that pushes, check the push too. Iterate on
one case with `--case <name> --runs 1 --ablation none`. Before a release, also
dispatch the `evals` workflow, which needs the `ANTHROPIC_API_KEY` repository
secret.

### Writing an eval case

A case lives in `plugins/workflows/evals/<skill>/<case>/`; copy the closest
existing case and change it:

- `case.yaml` names the case and its `scaffold_script`.
- `fixture.sh` builds the repository the agent starts in (git history, source,
  tests). It never writes `.claude/`: ship stub skills as a plugin, such as the
  `superpowers-stub/` directory, listed in `plugins`.
- A `developing-feature` or `fixing-bug` case that stubs Superpowers also lists
  `../../../eval-support/superpowers-bootstrap`, a copy of the session-start
  hook a real install runs. So do `ship-human-threads`, `ship-threads-unlisted`,
  `ship-ready-question`, and `ship-commit-only`, which measure whether
  `shipping-change` loads. Without it, the case can understate how often the
  skill loads. Refresh the copy when `dependencies.lock.json` moves Superpowers.
- `prompt.md` holds the user prompt under front matter: `description`,
  `max_turns`, `plugins`, `allowed_tools`, and `timeout_seconds` (default 300).
  `plugins` replaces the plugin list, so it starts with `../../..`, the plugin
  under test; `pnpm check` rejects any other order.
  A case that runs a whole workflow through review and verification, such as
  `feature-test-integrity`, needs `timeout_seconds: 900`; raise it only for a
  case that timed out.
- `graders/*.md` score the run. Use `regex` for what is deterministic: a file's
  contents (`target: { source: file, path }`) or the final message (the
  default), with `match: not_contains` for something that must be absent. Use
  `tool_used` for a required call, such as `skill-fired`. Use `llm` for
  behavior that needs judgment, stating PASS and FAIL with the fixture's
  concrete values. No grader type runs a command, so a hidden test cannot
  score the code; a regex on the produced file can.
  An `llm` grader with `focus: trace` gets a shortened trace, so in a long
  workflow it can fail a correct run: judge the final report or a file instead.

Before a paid run, check every regex grader by hand against an honest and a
wrong solution in a scratch copy of the fixture. `--model` overrides the model
for all cases; use it when the default model would not show the failure the
case guards against.

Record every run that a release relies on as a new section at the top of
`docs/eval-baseline.md`: the date, eval CLI and host versions, model and judge,
runs per arm, cost, and each case's with, without, and Δ score. Note every case
that timed out or was rerun: an arm cut off by `timeout_seconds` is a harness
limit, not a regression, until it is rerun with a longer timeout. Compare a new
run with the newest section that lists each case.

Behavior that isolated runs cannot observe, such as anything that needs the
full Superpowers skills or a real remote, stays in `docs/runtime-acceptance.md`.

`skill-fired` (`tool_used: Skill`) graders are unscored indicators under the
no-plugin baseline, so read them in the report. Under a claude.ai login, local
runs publish the HTML report as a private artifact unless `--no-publish` is
passed.

### Adding a skill

1. Create `plugins/workflows/skills/<gerund-name>/SKILL.md` with `name` equal
   to the directory, a `description` that starts with `Use when` and states
   only triggers (at most 1024 characters), `metadata.version` equal to the
   release version, and at most 500 lines.
2. Add the name to `expectedSkills` in `scripts/validate.mjs` and to the skill
   lists in `README.md` and `plugins/workflows/README.md`, and update the skill
   count in those READMEs. In `tests/sync-portable.test.mjs`, update the
   count and add the name to the `expected` list.
3. Add at least three eval cases under `plugins/workflows/evals/<name>/`, each
   with at least one grader.
4. Add regression tests in `tests/` for its rules, then run `pnpm build`,
   `pnpm test`, and `pnpm check`.

## Releases

Use strict semantic versioning. Keep `package.json`, marketplace metadata, the
plugin manifest, skill metadata, generated output, and the latest changelog
entry on the same version.

Installed plugins update only when the version changes, so a pull request that
changes `plugins/workflows/skills/` must raise the version; CI rejects it
otherwise. Merging a new version to `main` publishes the `vX.Y.Z` GitHub release
with that changelog entry as its notes.

## Pull requests

- Keep changes focused and include regression tests for behavior changes.
- Document compatibility, verification evidence, and rollback when applicable.
- Do not include secrets, credentials, coauthor trailers, or generated content
  that differs from its canonical source.
- Use a single-line English Conventional Commit in imperative mood.
