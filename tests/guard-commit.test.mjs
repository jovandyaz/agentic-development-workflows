import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { chmodSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { dirname, join, relative, resolve } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import { blockedCommit } from "../plugins/workflows/skills/committing-change/scripts/guard-commit.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const script = join(root, "plugins", "workflows", "skills", "committing-change", "scripts", "guard-commit.mjs");
const TRAILER = "fix: x\n\nCo-authored-by: Codex <codex@openai.com>\n";

function run(input) {
  return spawnSync(process.execPath, [script], { input: typeof input === "string" ? input : JSON.stringify(input), encoding: "utf8" });
}

function directory(t) {
  const path = mkdtempSync(join(tmpdir(), "guard-commit-"));
  t.after(() => rmSync(path, { recursive: true, force: true }));
  mkdirSync(join(path, "repo"));
  writeFileSync(join(path, "msg.txt"), TRAILER);
  writeFileSync(join(path, "repo", "inner.txt"), TRAILER);
  writeFileSync(join(path, "clean.txt"), "fix: x\n");
  return path;
}

test("a commit that writes an attribution trailer inline is blocked", (t) => {
  const cwd = directory(t);
  for (const command of [
    "git commit -m 'fix(auth): reject non-string tokens' -m 'Co-authored-by: Codex <codex@openai.com>'",
    "git commit -m \"$(printf 'fix: x\\n\\nCO-AUTHORED-BY: Claude <noreply@anthropic.com>')\"",
    "git commit -m \"$(cat <<'EOF'\nfix: x\n\nCo-Authored-By: Claude <noreply@anthropic.com>\nEOF\n)\"",
    'git commit --trailer "Co-authored-by: Claude <noreply@anthropic.com>" -m "fix: x"',
    "git commit --trailer=co-authored-by=Codex -m 'fix: x'",
    "git -c user.name=x -C repo commit -m 'fix: x' -m 'Claude-Session: https://claude.ai/code/session_1'",
    "git commit -F - <<'EOF'\nfix: x\n\nCo-authored-by: Codex <codex@openai.com>\nEOF",
    "git commit --amend -m 'fix: x' -m $'Co-authored-by: A <a@x>\\nCo-authored-by: B <b@x>'",
    "git commit -m 'fix: x' -m '🤖 Generated with [Claude Code](https://claude.com/claude-code)'",
    "git commit -m 'fix: x' -m 'Assisted-by: Codex'",
    "git interpret-trailers --in-place --trailer 'Co-authored-by: Codex <c@x>' .git/COMMIT_EDITMSG",
    "GIT_EDITOR=true git commit -m 'fix: x' -m 'Co-authored-by: Codex <c@x>'",
    "git commit-tree HEAD^{tree} -m 'fix: x' -m 'Co-authored-by: Codex <c@x>'",
    "bash -lc 'git commit -m \"fix: x\" -m \"Co-authored-by: Codex <c@x>\"'",
    "(git commit -m 'fix: x' -m 'Co-authored-by: Codex <c@x>')",
    "{ git commit -m 'fix: x' -m 'Co-authored-by: Codex <c@x>'; }",
    "if true; then git commit -m 'fix: x' -m 'Co-authored-by: Codex <c@x>'; fi",
    "sleep 1 & git commit -m 'fix: x' -m 'Co-authored-by: Codex <c@x>'",
    "sudo -u me git commit -m 'fix: x' -m 'Co-authored-by: Codex <c@x>'",
    "timeout 10 git commit -m 'fix: x' -m 'Co-authored-by: Codex <c@x>'",
    "eval \"git commit -m 'fix: x' -m 'Co-authored-by: Codex <c@x>'\"",
  ]) {
    assert.ok(blockedCommit(command, cwd), command);
  }
});

test("a trailer kept in a message file is blocked wherever git reads it from", (t) => {
  const cwd = directory(t);
  writeFileSync(join(homedir(), ".guard-commit-test-msg"), TRAILER);
  t.after(() => rmSync(join(homedir(), ".guard-commit-test-msg"), { force: true }));
  for (const command of [
    "git commit -F msg.txt",
    "git commit --file=msg.txt",
    "git commit -aF msg.txt",
    "git commit -t msg.txt",
    'git commit -F "msg.txt"',
    "git -C repo commit -F inner.txt",
    "cd repo && git commit -F inner.txt",
    "git commit -F ~/.guard-commit-test-msg",
    'git commit -F "$HOME/.guard-commit-test-msg"',
    "git commit -F - < msg.txt",
    "cat msg.txt | git commit -F -",
    "printf 'fix: x\\n\\nCo-authored-by: C <c@x>\\n' | git commit -F -",
    "git commit -F /dev/stdin < msg.txt",
    "cat msg.txt | git commit --file=/dev/stdin",
    "printf 'fix: x\\n\\nCo-authored-by: C <c@x>\\n' | git commit -F /dev/stdin",
    "cat msg.txt | git commit -F /dev/fd/0",
    "git commit -F /proc/self/fd/0 < msg.txt",
    "cat msg.txt | git commit -F /dev//stdin",
    "cat msg.txt | git commit -F /dev/../dev/stdin",
    "cat msg.txt | git commit -t /dev/stdin",
    "cat < msg.txt | git commit -F -",
    "tee copy.txt < msg.txt | git commit -F -",
    "cat<msg.txt | git commit -F -",
    "cat msg.txt < clean.txt | git commit -F -",
    "cat clean.txt - < msg.txt | git commit -F -",
    "cat msg.txt 2>/dev/null | git commit -F -",
    "cat 'msg.txt' | git commit -F - 2>&1",
    "cat <<'EOF' | git commit -F -\nfix: x\n\nCo-authored-by: C <c@x>\nEOF",
    "cat <<'EOF' | git commit -F - && git status\nfix: x\n\nCo-authored-by: C <c@x>\nEOF",
    "cat <<'EOF' | git commit -F - 2>&1 | tail -3\nfix: x\n\nCo-authored-by: C <c@x>\nEOF",
    "git commit -F - <<'EOF' && git status\nfix: x\n\nCo-authored-by: C <c@x>\nEOF",
    "cat > new.txt <<'EOF' && git commit -F new.txt\nfix: x\n\nCo-authored-by: C <c@x>\nEOF",
    "cat <<\\EOF | git commit -F -\nfix: x\n\nCo-authored-by: C <c@x>\nEOF",
    "cat <<'END MSG' | git commit -F -\nfix: x\n\nCo-authored-by: C <c@x>\nEND MSG",
    "cat <<'EOF' |\nfix: x\n\nCo-authored-by: C <c@x>\nEOF\ngit commit -F -",
    "cat msg.txt |\n  git commit -F -",
    "cat msg.txt |& git commit -F -",
    "cat msg.txt | git commit -F - <&0",
    "git -c commit.template=msg.txt commit",
    "cat > new.txt <<'EOF'\nfix: x\n\nCo-authored-by: Codex <c@x>\nEOF\ngit commit -F new.txt",
    "printf 'fix: x\\n\\nCo-authored-by: C <c@x>\\n' > new.txt && git commit -F new.txt",
    "printf 'fix: x\\n\\nCo-authored-by: C <c@x>\\n' | tee new.txt >/dev/null; git commit -F new.txt",
    "cat > clean.txt <<'EOF'\nfix: x\n\nCo-authored-by: Codex <c@x>\nEOF\ngit commit -F clean.txt",
  ]) {
    assert.match(blockedCommit(command, cwd) ?? "", /may not carry/, command);
  }
});

test("a message file the guard cannot locate stops the commit instead of passing it", (t) => {
  const cwd = directory(t);
  assert.match(blockedCommit('git commit -F "$MSG"', cwd), /cannot read the commit message file/);
  assert.match(blockedCommit('cd "$(mktemp -d)" && git commit -F msg.txt', cwd), /cannot read the commit message file/);
  assert.match(blockedCommit("git commit -F missing.txt", cwd), /cannot read the commit message file/);
});

test("a message source the guard cannot read as a file stops the commit", (t) => {
  const cwd = directory(t);
  for (const command of ["git commit -F /dev/fd/3 3< msg.txt", "git commit -F /proc/self/fd/3 3< msg.txt", "git commit -F - 3< msg.txt <&3", "git commit -F repo"]) {
    assert.match(blockedCommit(command, cwd) ?? "", /cannot read the commit message file/, command);
  }
  if (process.platform === "win32") return;
  execFileSync("mkfifo", [join(cwd, "pipe")]);
  assert.match(blockedCommit("cat msg.txt > pipe & git commit -F pipe", cwd) ?? "", /cannot read the commit message file/);
});

test("an abbreviated long option is checked as the option git resolves it to", (t) => {
  const cwd = directory(t);
  for (const command of [
    "git commit --fil msg.txt",
    "git commit --fil=msg.txt",
    "git commit --templ msg.txt",
    "git merge --fil msg.txt topic",
    "git commit -m 'fix: x' --trail 'Co-authored-by=Codex <c@x>'",
    "git commit -m 'fix: x' --trai=Co-authored-by=Codex",
    "git interpret-trailers --in-pl --trailer 'Co-authored-by=Codex <c@x>' .git/COMMIT_EDITMSG",
  ]) {
    assert.match(blockedCommit(command, cwd) ?? "", /may not carry/, command);
  }
  assert.match(blockedCommit('git commit --mes "$(cat "$FILE")"', cwd) ?? "", /cannot read the commit message file/);
  for (const command of ["git commit --fil clean.txt", "git commit --mes 'fix: x'", "git commit --fil=clean.txt --trai=Signed-off-by=A"]) {
    assert.equal(blockedCommit(command, cwd), null, command);
  }
});

test("clean commits and commands that only inspect trailers are allowed", (t) => {
  const cwd = directory(t);
  for (const command of [
    "git commit -m 'fix(auth): reject non-string tokens'",
    "git commit -m 'fix: block Co-authored-by trailers in commits'",
    "git commit -F clean.txt",
    "cat > new.txt <<'EOF'\nfix: x\nEOF\ngit commit -F new.txt",
    "printf 'fix: x\\n' > new.txt && git commit -F new.txt",
    "printf 'fix: x\\n' | git commit -F /dev/stdin",
    "git commit -F /dev/stdin < clean.txt",
    "cat < clean.txt | git commit -F -",
    "cat clean.txt 2>/dev/null | git commit -F -",
    "cat clean.txt 2>&1 | git commit -F -",
    "cat <<'EOF' | git commit -F -\nfix: x\nEOF",
    "cat <<< 'fix: x' | git commit -F -",
    "git commit -F - <<< 'fix: x y'\necho 'Co-authored-by: C'",
    "cat <<'EOF' | git commit -F - && git status\nfix: x\nEOF",
    "cat /dev/stdin < clean.txt | git commit -F -",
    "git commit -F clean.txt>/dev/null",
    "git commit -F clean.txt 2>&1 | tail -3",
    "sed '/^Co-authored-by/d' < msg.txt | git commit -F -",
    "git -c commit.template=/dev/null commit -m 'fix: x'",
    "git commit -t /dev/null -m 'fix: x'",
    "git commit -t /dev/./null -m 'fix: x'",
    "cat clean.txt | git commit -F - <&0",
    "cat clean.txt |\n  git commit -F -",
    "cat msg.txt\n\ngit commit -F clean.txt",
    "node --test 2>&1 | tail -5 &",
    "git commit -m 'fix: x' >/dev/null 2>&1",
    "test -f ${TMPDIR}/x && git commit -m 'fix: x'",
    "git commit -s -m 'fix: x'",
    "git commit-graph write",
    "git commit -m 'fix: x' && git log -1 --format=%B | grep -ci 'co-authored-by:'",
    "git log -1 --format=%B | git interpret-trailers --parse | grep -i 'co-authored-by:'",
    "git show -s --format=%B HEAD | grep 'Co-authored-by:' || echo 'no trailer'",
    "grep -n 'Co-authored-by:' .git/hooks/commit-msg",
    "git log --format=%B | grep -c 'Co-authored-by:'",
    "git commit -m x; tail -F /dev/null",
    "cd /tmp && git status",
  ]) {
    assert.equal(blockedCommit(command, cwd), null, command);
  }
});

test("a trailer that reaches the message through the shell is blocked", (t) => {
  const cwd = directory(t);
  const commit = "git commit -F -";
  const body = "fix: x\n\nCo-authored-by: C <c@x>";
  if (process.platform !== "win32") symlinkSync("/dev/stdout", join(cwd, "link"));
  for (const command of [
    // A substitution that prints a file.
    'git commit -m "$(cat msg.txt)"',
    "git commit -m $(cat msg.txt)",
    "git commit -m \"`cat msg.txt`\"",
    'git commit -m "$(< msg.txt)"',
    'git commit -m "fix: x" -m "$(cat < "msg.txt")"',
    `${commit} <<< "$(cat msg.txt)"`,
    `echo "$(cat msg.txt)" | ${commit}`,
    `${commit} <<EOF\n$(cat msg.txt)\nEOF`,
    "git commit -F <(cat msg.txt)",
    `${commit} < <(cat msg.txt)`,
    "cat msg.txt > new.txt && git commit -F new.txt",
    // A commit inside a substitution or a shell that reads a heredoc.
    "out=$(git commit -F msg.txt 2>&1); echo \"$out\"",
    "cat msg.txt | out=$(git commit -F -)",
    "bash <<'EOF'\ngit commit -F msg.txt\nEOF",
    'bash -c "git commit -m \\"$(cat msg.txt)\\""',
    'eval "git commit -F msg.txt"',
    // A variable set earlier in the same command.
    `MSG='${body}'; git commit -m "$MSG"`,
    'MSG=$(cat msg.txt) && git commit -m "${MSG}"',
    `read -r -d '' MSG <<'EOF'\n${body}\nEOF\ngit commit -m "$MSG"`,
    `MSG='${body}'; printf '%s' "$MSG" | ${commit}`,
    'MSG=$(cat msg.txt); echo "$MSG" > new.txt; git commit -F new.txt',
    "T='Co-authored-by: C <c@x>'; MSG=\"fix: x $T\"; git commit -m \"$MSG\"",
    `T='Co-authored-by: C <c@x>'; ${commit} <<EOF\nfix: x\n\n$T\nEOF`,
    "ARGS=(-m 'fix: x' -m 'Co-authored-by: C <c@x>'); git commit \"${ARGS[@]}\"",
    'IFS= read -rd "" MSG < msg.txt; git commit -m "$MSG"',
    'MSG=$(cat msg.txt); PARTS=("$MSG"); git commit -m "${PARTS[0]}"',
    'MSG=$(cat msg.txt); [ -z "$MSG" ] && MSG="fix: x"; git commit -m "$MSG"',
    `MSG='${body}'; out=$(git commit -m "$MSG" 2>&1); echo "$out"`,
    `MSG='${body}'\nif ! out=$(git commit -m "$MSG" 2>&1); then echo "$out"; fi`,
    `bash <<'EOF'\nset -e\nMSG='${body}'\nprintf '%s' "$MSG" | ${commit}\nEOF`,
    "[ -f msg.txt ] || echo 'fix: x' > msg.txt; git commit -F msg.txt",
    // A script piped into a shell.
    "cat <<'EOF' | bash\ngit commit -F msg.txt\nEOF",
    "cat <<'EOF' | tee run.sh | bash -s\ngit commit -F msg.txt\nEOF",
    "cat <<'EOF' | bash -euo pipefail\ngit commit -F msg.txt\nEOF",
    "echo 'git commit -F msg.txt' | sh",
    "printf '%s\\n' 'cd .' 'git commit -F msg.txt' | bash",
    "{ echo 'cd .'; echo 'git commit -F msg.txt'; } | bash",
    "printf 'git commit -F %s\\n' msg.txt | bash",
    "printf -- '%s %s\\n' cd . git 'commit -F msg.txt' | bash",
    `cat <<'EOF' | bash\n${commit}\n${body}\nEOF`,
    `bash <<'EOF'\n${commit}\n${body}\nEOF`,
    // A commit behind a wrapper the guard does not know.
    `cd "$(git rev-parse --show-toplevel)" && env -u GIT_DIR git commit -m x -m 'Co-authored-by: C <c@x>'`,
    "B=$(git branch --show-current); coproc git commit -m x -m 'Co-authored-by: C <c@x>'",
    "cat msg.txt | xargs -0 git commit -m",
    `cat msg.txt | eval "${commit}"`,
    `cat msg.txt | bash -c '${commit}'`,
    // A filter that keeps or adds the trailer.
    `cat msg.txt | sed -n '/^Co-authored-by:/p' | ${commit}`,
    `cat clean.txt | sed '$a Co-authored-by: C <c@x>' | ${commit}`,
    `cat msg.txt | sed 's/^Co-authored-by: C/Co-authored-by: D/' | ${commit}`,
    `echo "fix: x" | sed 's/$/\\n\\nCo-authored-by: C <c@x>/' | ${commit}`,
    `echo "fix: x" | sed 's|x|a\\|b Co-authored-by: C|' | ${commit}`,
    `echo "fix: x" | perl -pe 's/x/Co-authored-by: C/' | ${commit}`,
    `git log -1 --format=%B | grep 'Co-authored-by:' | ${commit}`,
    `cat msg.txt | xargs | ${commit}`,
    `cat msg.txt | xargs printf '%s\\n' | ${commit}`,
    `cat msg.txt | fold -w 72 | ${commit}`,
    // Input given to a whole group, or a message printed by one.
    `cat msg.txt | { ${commit}; }`,
    `cat msg.txt | {\n  read -r first\n  ${commit}\n}`,
    `cat msg.txt | (cd . && ${commit})`,
    `cat msg.txt |\nif true; then ${commit}; fi`,
    `{ ${commit}; } < msg.txt`,
    `{ ${commit}; } <<'EOF'\n${body}\nEOF`,
    `{ cat msg.txt; echo; } | ${commit}`,
    `for f in a; do cat msg.txt; done | ${commit}`,
    `exec 0< msg.txt; ${commit}`,
    `{ cat clean.txt; } > new.txt; { cat msg.txt; } >> new.txt; git commit -F new.txt`,
    `cat clean.txt>new.txt; cat msg.txt>>new.txt; git commit -F new.txt`,
    `cat msg.txt > /dev/stdout | ${commit}`,
    `cat msg.txt 1>/dev/fd/1 | ${commit}`,
    `cat msg.txt > new.txt > /dev/stdout; git commit -F new.txt`,
    `echo x > ${"a".repeat(5000)}; git commit -F msg.txt`,
    `O=/dev/stdout; cat msg.txt > "$O" | ${commit}`,
    `cat msg.txt > /dev/stdou[t] | ${commit}`,
    ...(process.platform === "win32" ? [] : [`cat msg.txt > ${relative(cwd, "/dev/stdout")} | ${commit}`, `cat msg.txt > link | ${commit}`]),
    `${"bash -c :\n".repeat(101)}git 'commit' -m 'fix: x' -m 'Co-authored-by: C <c@x>'`,
    // zsh reads every input and feeds both a file and a pipe.
    `${commit} < msg.txt < clean.txt`,
    `${commit} <<'A' <<'B'\n${body}\nA\nfix: x\nB`,
    `cat msg.txt | ${commit} < clean.txt`,
    `cat msg.txt > new.txt | ${commit}`,
    `bash <<'A' <<'B'\ngit commit -F msg.txt\nA\necho hi\nB`,
    "g\"\"it commit -F msg.txt",
    "gi\\\nt commit -F msg.txt",
    // Text the parser must step over.
    `cat msg.txt | # the message\n${commit}`,
    `cat msg.txt |\n# the message\n${commit}`,
    "# don't stop here\ngit commit -F msg.txt",
    "(( x = 1<<2 ))\ngit commit -F msg.txt",
    "echo $(( 1<<2 ))\ngit commit -F msg.txt",
    "x=$((\n  1 << 2\n))\ngit commit -F msg.txt",
    "for ((i=1<<2; i<5; i++)); do :; done\ngit commit -F msg.txt",
    "while (( i<<2 < 1 )); do i=1; done\ngit commit -F msg.txt",
    "echo x >| new.txt; git commit -F msg.txt",
    "cat <<-EOF\n\tx\n\tEOF\ngit commit -F msg.txt",
    "cat <<'EOF'\r\nx\r\nEOF\r\ngit commit -F msg.txt",
    "echo \"$( (echo a); (echo b) )\"; git commit \\\n  -F msg.txt",
    "bash -c 'cd repo'; git commit -F msg.txt",
    "(cd repo && ls); git commit -F msg.txt",
    "echo $'it\\'s'\ngit commit -F msg.txt",
  ]) {
    assert.match(blockedCommit(command, cwd) ?? "", /may not carry/, command);
  }
});

test("a clean message that reaches the commit through the shell is allowed", (t) => {
  const cwd = directory(t);
  const commit = "git commit -F -";
  for (const command of [
    "cat <<'EOF' | bash\ngit commit -F clean.txt\nEOF",
    "echo 'git commit -F msg.txt' | bash check.sh",
    "echo 'git commit -F msg.txt' | cat",
    "printf 'git commit -F %s\\n' clean.txt | bash",
    'git commit -m "$(cat clean.txt)"',
    'git commit -m "$(sed \'/^Co-authored-by/d\' msg.txt)"',
    'git commit -m "$(cat msg.txt | sed \'/^Co-authored-by/d\')"',
    "cat msg.txt | sed '/^Co-authored-by/d' > new.txt && git commit -F new.txt",
    "git commit -m \"$(cat <<'EOF'\nfix: don't stop (ever)\nEOF\n)\" && git status",
    "git commit -F <(cat clean.txt)",
    `${commit} < <(cat clean.txt)`,
    `cat msg.txt; { cat clean.txt; echo; } | ${commit}`,
    `{ cat msg.txt; }\ncat clean.txt | ${commit}`,
    `cat clean.txt | { ${commit}; }`,
    `cat clean.txt | # the message\n${commit}`,
    'MSG="fix: x"; git commit -m "$MSG"',
    `git commit -F - <<'EOF'\nfix: keep $(cat msg.txt) literal\nEOF`,
    // Commands that inspect or strip a trailer, with the colon the guard looks for.
    `MSG=$(git log -1 --format=%B | sed '/^Co-authored-by:/d'); git commit -m "$MSG"`,
    `MSG=$(cat msg.txt); MSG=$(echo "$MSG" | sed '/^Co-authored-by:/d'); git commit -m "$MSG"`,
    `n=$(git log --format=%B | grep -c 'Co-authored-by:'); git commit -m "chore: drop $n trailers"`,
    "{ git log -1 --format=%B | grep -v 'Co-authored-by:'; } > new.txt; git commit -F new.txt",
    `cat msg.txt | sed 's/^Co-authored-by:.*//' | ${commit}`,
    `cat msg.txt | awk '!/^Co-authored-by:/' | ${commit}`,
    `cat msg.txt | sed 's/Co-authored-by:/Reviewed-by:/' | ${commit}`,
    'MSG=$(cat msg.txt) && MSG=$(echo "$MSG" | grep -v "Co-authored-by:") && git commit -m "$MSG"',
    // Commands next to the commit in the same block that do not feed it.
    "if git log -1 --format=%B | grep -q 'Co-authored-by:'; then echo dirty; else cat > new.txt <<'EOF'\nfix: x\nEOF\ngit commit -F new.txt\nfi",
    `if true; then cat msg.txt; echo "fix: x" | ${commit}; fi`,
    `for f in clean.txt; do cat "$f"; printf 'fix: %s\\n' "$f" | ${commit}; done`,
    'ok() {\n  cat "$1"\n  echo "fix: x" > new.txt\n  git commit -F new.txt\n}\nok clean.txt',
    `{ ${commit}; cat < msg.txt; } < clean.txt`,
    'git commit -m "chore: release v$(cat VERSION 2>/dev/null || echo 1)"',
    'git commit -m "chore: bump $(cat "$DIR/VERSION")"',
    "git commit -m 'fix: x' --author=\"$(cat missing.txt 2>/dev/null || echo 'A <a@x>')\"",
    "git commit -F \"$PWD/clean.txt\"",
    'V=$(cat "$DIR/VERSION") && git commit -m "chore: release $V"',
    "git log -1 --format=%B | grep 'Co-authored-by:'; N=1; git commit -m \"fix: $N\"",
    "git commit -m 'fix: x' # no Co-authored-by: trailer",
    "echo \"$(git log -1 --format=%B | grep 'Co-authored-by:')\"; git commit -m 'fix: x'",
  ]) {
    assert.equal(blockedCommit(command, cwd), null, command);
  }
  for (const command of ['git commit -m "$(cat "$FILE")"', 'cat "$FILE" > new.txt; git commit -F new.txt', 'git commit -m "$(cat missing.txt)"']) {
    assert.match(blockedCommit(command, cwd) ?? "", /cannot read the commit message file/, command);
  }
});

test("a message file that cannot be replaced is still read from disk", (t) => {
  const cwd = directory(t);
  const commands = ["echo 'fix: x' > msg.txt; git commit -F msg.txt", "echo 'fix: x' | tee msg.txt; git commit -F msg.txt"];
  for (const command of commands) assert.equal(blockedCommit(command, cwd), null, command);
  chmodSync(join(cwd, "msg.txt"), 0o444);
  for (const command of commands) assert.match(blockedCommit(command, cwd) ?? "", /may not carry/, command);
});

test("many independent shells do not count as nesting", (t) => {
  const cwd = directory(t);
  const shells = "bash -c :\n".repeat(5000);
  assert.equal(blockedCommit(`${shells}git commit -m 'fix: x'\necho 'Co-authored-by: C <c@x>'`, cwd), null);
  const nested = `${'eval "$('.repeat(30)}echo hi${')"'.repeat(30)}`;
  assert.match(blockedCommit(`${nested}; git commit -F msg.txt`, cwd) ?? "", /too complex/);
  assert.match(blockedCommit(`echo x${" | cat".repeat(20000)} | bash; git commit -F msg.txt`, cwd) ?? "", /too complex|may not carry/);
  assert.equal(blockedCommit(nested, cwd), null);
});

test("large and deeply nested commands are checked in linear time", (t) => {
  const cwd = directory(t);
  const nested = (depth) => `${"cat <(".repeat(depth)}cat msg.txt${")".repeat(depth)}`;
  const scripts = [
    [`git commit -F <(${nested(60)})`, /may not carry/],
    [`${"x=$(foo)\n".repeat(20000)}git commit -F msg.txt`, /may not carry/],
    [`{\n${"echo a > b\n".repeat(20000)}}\ngit commit -F msg.txt`, /may not carry/],
    [`${Array.from({ length: 20000 }, (_, index) => `v${index}=$v${index - 1}\n`).join("")}git commit -F msg.txt`, /may not carry/],
    [`git commit -F - <<'EOF'\n${"x (y) 'z'\n".repeat(40000)}Co-authored-by: C <c@x>\nEOF`, /may not carry/],
    [`echo ${"git ".repeat(50000)}\ngit commit -F msg.txt`, /may not carry/],
    [`git commit -m x -m 'Co-authored-by: C <c@x>'; ${'eval "$('.repeat(23)}echo hi${')"'.repeat(23)}`, /may not carry/],
    [`${"{ ".repeat(60)}echo hi${" | cat; }".repeat(60)} | bash; git commit -F msg.txt`, /may not carry/],
    [`printf '%s${"x".repeat(5000)}'${" a".repeat(50000)} | bash; git commit -F msg.txt`, /may not carry/],
    [`${"(".repeat(200000)}git commit -m x -m 'Co-authored-by: C <c@x>'`, /may not carry/],
  ];
  const start = process.cpuUsage();
  for (const [command, reason] of scripts) assert.match(blockedCommit(command, cwd) ?? "", reason, command.slice(0, 60));
  const { user, system } = process.cpuUsage(start);
  assert.ok(user + system < 8_000_000, `${Math.round((user + system) / 1000)} ms of CPU`);
});

test("the hook exits 2 with a reason and fails open on input it cannot read", (t) => {
  const cwd = directory(t);
  const blocked = run({ tool_name: "Bash", cwd, tool_input: { command: "git commit -m x -m 'Co-authored-by: A <a@x>'" } });
  assert.equal(blocked.status, 2);
  assert.match(blocked.stderr, /may not carry Co-authored-by/);
  assert.equal(run({ tool_name: "Bash", cwd, tool_input: { command: "git commit -m 'fix: x'" } }).status, 0);
  assert.equal(run({ tool_name: "Write", cwd, tool_input: { content: "Co-authored-by: A" } }).status, 0);
  assert.equal(run("not json").status, 0);
  assert.equal(run("null").status, 0);
});

test("the README hook snippet parses, names the shipped script, and gives a check that prints 2", () => {
  const readme = readFileSync(join(root, "README.md"), "utf8");
  const section = readme.slice(readme.indexOf("### Commit attribution in Codex CLI"));
  const snippet = JSON.parse(section.match(/```json\n([\s\S]*?)```/)[1]);
  const [entry] = snippet.hooks.PreToolUse;
  assert.equal(entry.matcher, "Bash");
  assert.match(entry.hooks[0].command, /^node \/\S+\/committing-change\/scripts\/guard-commit\.mjs$/);
  assert.match(section, /echo \$\?/);
});
