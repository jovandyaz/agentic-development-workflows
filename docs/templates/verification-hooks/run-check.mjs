import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const MAX_CHARS_PER_STREAM = 4000;

function run(command, args, cwd) {
  const result = spawnSync(command, args, { cwd, encoding: "utf8", maxBuffer: Infinity });
  if (result.error) throw result.error;
  return result;
}

function git(cwd, ...args) {
  const { status, stdout, stderr } = run("git", args, cwd);
  if (status !== 0) throw new Error(stderr.trim());
  return stdout;
}

export function repositoryRoot(cwd) {
  return git(cwd, "rev-parse", "--show-toplevel").replace(/\r?\n$/, "");
}

/**
 * Files the branch changed, committed or not. Lists every file when the remote's
 * default branch is unknown, so committed work is never skipped.
 */
export function changedFiles(root) {
  const mergeBase = run("git", ["merge-base", "HEAD", "refs/remotes/origin/HEAD"], root);
  const base = mergeBase.status === 0 ? mergeBase.stdout.trim() : git(root, "hash-object", "-t", "tree", "--stdin").trim();
  const names = git(root, "diff", "--name-only", "--no-renames", "-z", base) + git(root, "ls-files", "--others", "--exclude-standard", "-z");
  return names.split("\0").filter(Boolean).map((name) => join(root, name));
}

/**
 * Runs the command `selectCommand` returns for the hook input; null skips it.
 * Exits 2 when it fails, which sends Claude back, and 1 when it cannot run,
 * because Claude cannot repair the hook.
 */
export function runCheck(selectCommand) {
  try {
    const input = JSON.parse(readFileSync(0, "utf8"));
    const command = selectCommand(input);
    if (!command) return;
    const { status, signal, stdout, stderr } = run(command[0], command.slice(1), repositoryRoot(input.cwd));
    if (status === 0) return;
    const output = [stdout, stderr].map((stream) => stream.slice(-MAX_CHARS_PER_STREAM)).join("\n");
    const reason = `\`${command.slice(0, 4).join(" ")}\` failed (${signal ?? `exit ${status}`}). Fix the cause, not the check.\n${output}`;
    // With blank stdout, Claude Code ignores exit 2 if stderr says "No such file".
    process.stdout.write(JSON.stringify({ decision: "block", reason }));
    process.stderr.write(reason);
    process.exitCode = 2;
  } catch (error) {
    process.stderr.write(`Verification hook could not run: ${error.message}\n`);
    process.exitCode = 1;
  }
}
