import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { delimiter, dirname, join, resolve } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const templates = join(resolve(dirname(fileURLToPath(import.meta.url)), ".."), "docs", "templates");
const hooks = join(templates, "verification-hooks");
const readJson = (path) => JSON.parse(readFileSync(path, "utf8"));
// The templates call `pnpm` without a shell, which Windows cannot do.
const posix = { skip: process.platform === "win32" && "the hook templates target macOS, Linux, and WSL2" };

const environment = Object.fromEntries(Object.entries(process.env).filter(([name]) => !name.startsWith("GIT_")));
environment.GIT_CONFIG_GLOBAL = join(tmpdir(), "templates-missing", "gitconfig");
environment.GIT_CONFIG_NOSYSTEM = "1";

function git(cwd, ...args) {
  const result = spawnSync("git", ["-c", "user.name=t", "-c", "user.email=t@example.com", ...args], {
    cwd,
    encoding: "utf8",
    env: environment,
  });
  assert.equal(result.status, 0, result.stderr);
}

function project(t) {
  const base = realpathSync(mkdtempSync(join(tmpdir(), "templates-")));
  t.after(() => rmSync(base, { recursive: true, force: true }));
  const remote = join(base, "remote");
  const directory = join(base, "work");
  const bin = join(base, "bin");
  const log = join(base, "pnpm.log");
  mkdirSync(remote);
  mkdirSync(bin);
  git(remote, "init", "-q", "-b", "trunk");
  writeFileSync(join(remote, "a.js"), "1\n");
  git(remote, "add", ".");
  git(remote, "commit", "-q", "-m", "init");
  git(base, "clone", "-q", remote, directory);
  writeFileSync(
    join(bin, "pnpm"),
    '#!/bin/sh\nprintf "%s\\n" "$PWD" "$@" > "$PNPM_LOG"\nprintf "%s" "$PNPM_OUT"\n[ -n "$PNPM_FAIL" ] && { echo "$PNPM_FAIL" >&2; exit 1; }\nexit 0\n',
  );
  chmodSync(join(bin, "pnpm"), 0o755);
  const run = (script, input = {}, env = {}) => {
    rmSync(log, { force: true });
    const result = spawnSync(process.execPath, [join(hooks, script)], {
      cwd: base,
      input: typeof input === "string" ? input : JSON.stringify({ cwd: directory, ...input }),
      encoding: "utf8",
      env: { ...environment, PATH: `${bin}${delimiter}${process.env.PATH}`, PNPM_LOG: log, ...env },
    });
    const [cwd, ...args] = existsSync(log) ? readFileSync(log, "utf8").trimEnd().split("\n") : [];
    return { ...result, ran: cwd !== undefined, cwd, args };
  };
  return { base, directory, run };
}

function expectSentBack(result, pattern) {
  assert.equal(result.status, 2, result.stderr);
  assert.match(result.stderr, pattern);
  // With blank stdout, Claude Code ignores exit 2 if stderr says "No such file".
  const output = JSON.parse(result.stdout);
  assert.equal(output.decision, "block");
  assert.match(output.reason, pattern);
}

test("the settings template runs commands in a strict sandbox", () => {
  const { sandbox } = readJson(join(templates, "claude-settings.json"));
  assert.equal(sandbox.enabled, true);
  assert.equal(sandbox.allowUnsandboxedCommands, false);
  assert.equal(sandbox.failIfUnavailable, true, "a missing sandbox must not fall back to none");
  assert.equal(sandbox.excludedCommands, undefined);
  assert.ok(sandbox.network.allowedDomains.includes("registry.npmjs.org"));
  for (const domain of sandbox.network.allowedDomains) {
    assert.doesNotMatch(domain, /^\*|github/, "a broad host lets a command send out what it reads");
  }
});

test("the settings template denies secrets to the file tools", () => {
  const { deny, allow } = readJson(join(templates, "claude-settings.json")).permissions;
  assert.equal(allow, undefined);
  // Without `**/`, the sandbox protects only the top directory (seen on 2.1.354).
  for (const path of ["**/.env*", "**/secrets/**", "~/.ssh/**", "~/.aws/**"]) {
    assert.ok(deny.includes(`Read(${path})`), `Read(${path})`);
    assert.ok(deny.includes(`Edit(${path})`), `Edit(${path})`);
  }
  // The Linux sandbox ignores a wildcard in an Edit rule, except a final `/**`.
  for (const name of [".env", ".env.local", ".env.development", ".env.production", ".env.test", "secrets/**"]) {
    assert.ok(deny.includes(`Edit(${name})`), `Edit(${name})`);
  }
});

test("the settings template denies force pushes and leaves other pushes alone", () => {
  const { deny } = readJson(join(templates, "claude-settings.json")).permissions;
  const rules = deny.flatMap((rule) => rule.match(/^Bash\((.*)\)$/)?.[1] ?? []);
  const denied = (command) =>
    rules.some((rule) => {
      const pattern = rule.split("*").map((part) => part.replace(/[.+?^${}()|[\]\\]/g, "\\$&")).join(".*");
      return new RegExp(`^${pattern}$`).test(command);
    });
  for (const command of [
    "git push --force",
    "git push -f",
    "git push -f origin topic",
    "git push -uf origin topic",
    "git push origin -uf topic",
    "git push --force-with-lease origin topic",
    "git push origin topic --force",
    "git push origin topic -f",
    "git push origin +topic",
    "git push +topic",
  ]) {
    assert.ok(denied(command), command);
  }
  for (const command of [
    "git push",
    "git push -u origin feat/x",
    "git push origin fix-f",
    "git push --follow-tags origin topic",
    "git push origin main",
    "git push origin HEAD:main",
  ]) {
    assert.ok(!denied(command), `${command} is guard-push's decision`);
  }
});

test("the hook settings wire each script to its event and protect them from edits", () => {
  const settings = readJson(join(hooks, "settings.json"));
  const wired = Object.entries(settings.hooks).map(([event, [{ matcher, hooks: [hook] }]]) => {
    assert.equal(hook.command, "node");
    assert.match(hook.args[0], /^\$\{CLAUDE_PROJECT_DIR\}\/\.claude\/hooks\//);
    const script = hook.args[0].split("/").at(-1);
    assert.ok(existsSync(join(hooks, script)), script);
    assert.doesNotMatch(script, /^test[-.]|[-._]test\.mjs$/, "`node --test` would run the hook as a test and wait on stdin");
    return [event, matcher, script];
  });
  assert.deepEqual(wired, [
    ["PostToolUse", "Edit|Write", "lint-edited-file.mjs"],
    ["TaskCompleted", undefined, "run-related-tests.mjs"],
    ["Stop", undefined, "run-full-suite.mjs"],
  ]);
  assert.ok(settings.permissions.deny.includes("Edit(/.claude/hooks/**)"));
  assert.ok(settings.permissions.deny.includes("Edit(/.claude/settings.json)"));
  assert.ok(settings.permissions.deny.includes("Edit(/.claude/settings.local.json)"));
});

test("an edit is linted and a lint error goes back to Claude", posix, (t) => {
  const { directory, run } = project(t);
  const input = { tool_input: { file_path: join(directory, "a.js") } };
  const passed = run("lint-edited-file.mjs", input);
  assert.equal(passed.status, 0, passed.stderr);
  assert.equal(passed.stdout, "");
  assert.equal(passed.cwd, directory);
  assert.equal(passed.args.at(-1), join(directory, "a.js"));
  expectSentBack(run("lint-edited-file.mjs", input, { PNPM_FAIL: "no-undef" }), /no-undef/);
});

test("a file reached through a symlink or named with leading dots is still linted", posix, (t) => {
  const { base, directory, run } = project(t);
  symlinkSync(directory, join(base, "link"));
  writeFileSync(join(directory, "..x.js"), "1\n");
  // ESLint 9 ignores a file outside its working directory, so it needs the real path.
  for (const [path, linted] of [[join(base, "link", "a.js"), "a.js"], [join(directory, "..x.js"), "..x.js"]]) {
    const result = run("lint-edited-file.mjs", { tool_input: { file_path: path } }, { PNPM_FAIL: "no-undef" });
    expectSentBack(result, /no-undef/);
    assert.equal(result.args.at(-1), join(directory, linted));
  }
});

test("only existing source files inside the repository are linted", posix, (t) => {
  const { base, directory, run } = project(t);
  writeFileSync(join(base, "outside.js"), "1\n");
  writeFileSync(join(directory, "notes.md"), "x\n");
  for (const path of [join(base, "outside.js"), join(directory, "notes.md"), join(directory, "gone.js")]) {
    const result = run("lint-edited-file.mjs", { tool_input: { file_path: path } }, { PNPM_FAIL: "x" });
    assert.equal(result.status, 0, path);
    assert.equal(result.ran, false, path);
  }
});

test("completing a task tests uncommitted, untracked, and committed changes", posix, (t) => {
  const { directory, run } = project(t);
  writeFileSync(join(directory, "committed.js"), "1\n");
  git(directory, "add", ".");
  git(directory, "commit", "-q", "-m", "work");
  writeFileSync(join(directory, "a.js"), "2\n");
  mkdirSync(join(directory, "sub"));
  writeFileSync(join(directory, "sub", "new ñ.js"), "1\n");
  const input = { cwd: join(directory, "sub") };
  const passed = run("run-related-tests.mjs", input);
  assert.equal(passed.status, 0, passed.stderr);
  assert.equal(passed.cwd, directory);
  for (const file of ["a.js", "committed.js", "sub/new ñ.js"]) {
    assert.ok(passed.args.includes(join(directory, file)), file);
  }
  expectSentBack(run("run-related-tests.mjs", input, { PNPM_FAIL: "ENOENT: No such file" }), /No such file/);
});

test("completing a task that deleted or renamed a file runs the full suite", posix, (t) => {
  for (const change of [["rm", "-q", "a.js"], ["mv", "a.js", "b.js"]]) {
    const { directory, run } = project(t);
    const expectFullSuite = (state) => {
      const result = run("run-related-tests.mjs", {}, { PNPM_FAIL: "1 failed" });
      expectSentBack(result, /1 failed/);
      assert.deepEqual(result.args, ["test"], `${state} ${change[0]}`);
    };
    git(directory, ...change);
    expectFullSuite("staged");
    git(directory, "commit", "-q", "-m", "work");
    expectFullSuite("committed");
  }
});

test("finishing runs the full suite once and never loops", posix, (t) => {
  const { directory, run } = project(t);
  const failing = { PNPM_FAIL: "1 failed" };
  assert.equal(run("run-full-suite.mjs", {}, failing).ran, false, "a turn that changed nothing runs no tests");
  rmSync(join(directory, "a.js"));
  const passed = run("run-full-suite.mjs");
  assert.equal(passed.status, 0, passed.stderr);
  assert.deepEqual(passed.args, ["test"]);
  expectSentBack(run("run-full-suite.mjs", { stop_hook_active: false }, failing), /1 failed/);
  const again = run("run-full-suite.mjs", { stop_hook_active: true }, failing);
  assert.equal(again.status, 0);
  assert.equal(again.ran, false);
});

test("committed work is tested when the remote's default branch is unknown", posix, (t) => {
  const { directory, run } = project(t);
  git(directory, "remote", "set-head", "origin", "--delete");
  writeFileSync(join(directory, "a.js"), "2\n");
  git(directory, "commit", "-q", "-am", "work");
  for (const script of ["run-full-suite.mjs", "run-related-tests.mjs"]) {
    expectSentBack(run(script, {}, { PNPM_FAIL: "1 failed" }), /1 failed/);
  }
});

test("a repository without commits is tested", posix, (t) => {
  const { base, run } = project(t);
  const directory = join(base, "new");
  mkdirSync(directory);
  git(directory, "init", "-q");
  writeFileSync(join(directory, "a.js"), "1\n");
  expectSentBack(run("run-full-suite.mjs", { cwd: directory }, { PNPM_FAIL: "1 failed" }), /1 failed/);
});

test("a long failure keeps the end of both streams, where runners print the summary", posix, (t) => {
  const { directory, run } = project(t);
  writeFileSync(join(directory, "a.js"), "2\n");
  const long = { PNPM_OUT: `${"y".repeat(50_000)} 3 failed`, PNPM_FAIL: `${"x".repeat(50_000)} last warning` };
  const result = run("run-full-suite.mjs", {}, long);
  expectSentBack(result, /3 failed[^]*last warning/);
  assert.ok(JSON.parse(result.stdout).reason.length < 10_000);
});

test("a check that cannot run is reported without trapping Claude", posix, (t) => {
  const { base, directory, run } = project(t);
  writeFileSync(join(directory, "a.js"), "2\n");
  const withoutPnpm = join(base, "git-only");
  mkdirSync(withoutPnpm);
  symlinkSync(spawnSync("which", ["git"], { encoding: "utf8" }).stdout.trim(), join(withoutPnpm, "git"));
  for (const result of [
    run("run-full-suite.mjs", { cwd: base }),
    run("run-full-suite.mjs", "not json"),
    run("run-full-suite.mjs", {}, { PATH: withoutPnpm }),
  ]) {
    assert.equal(result.status, 1, result.stderr);
    assert.match(result.stderr, /could not run/);
    assert.equal(result.stdout, "");
  }
});
