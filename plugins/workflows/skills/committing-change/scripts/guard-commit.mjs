#!/usr/bin/env node
// Codex ranks a user's request above skill text, so only a hook keeps attribution trailers out of commits.

import { accessSync, closeSync, constants, existsSync, lstatSync, openSync, readFileSync, readSync, statSync } from "node:fs";
import { homedir } from "node:os";
import { basename, isAbsolute, posix, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const KEYS = "co-authored-by|co-developed-by|assisted-by|generated-by|claude-session";
const TRAILER = new RegExp(`(?:${KEYS})[ \\t]*:|--trailer[\\s=]+["']?(?:${KEYS})\\b|generated with \\[?(?:claude code|codex)\\b`, "i");
// Catches a commit inside a construct the parser does not model.
const GIT_AND_COMMIT = [/\bgit\b/, /\b(?:commit|commit-tree|merge|interpret-trailers)\b/];
const RAW_COMMIT = /(?:^|[\s;&|({!`])git\s(?:[^\n;&|]{0,300}?\s)?(?:commit|commit-tree|merge|interpret-trailers)\b(?!-)/;
const SHELLS = new Set(["sh", "bash", "zsh", "dash", "ksh"]);
const PREFIXES = new Set([
  "env", "command", "time", "nohup", "exec", "sudo", "nice", "timeout", "xargs",
  "!", "if", "then", "else", "elif", "do", "while", "until",
]);
const GIT_OPTIONS_WITH_VALUE = new Set(["-C", "-c", "--git-dir", "--work-tree", "--namespace", "--exec-path", "--config-env"]);
// Every long option of `git <command> --git-completion-helper-all`: git takes any unambiguous prefix, so `--fil` reads a file as `--file` does.
const LONG_OPTIONS = {
  commit: [
    "quiet", "verbose", "file", "author", "date", "message", "reedit-message", "reuse-message", "fixup", "squash",
    "reset-author", "trailer", "signoff", "template", "edit", "cleanup", "status", "gpg-sign", "all", "include",
    "interactive", "patch", "unified", "inter-hunk-context", "only", "no-verify", "dry-run", "short", "branch",
    "ahead-behind", "porcelain", "long", "null", "amend", "no-post-rewrite", "untracked-files", "pathspec-from-file",
    "pathspec-file-nul", "allow-empty", "allow-empty-message", "verify", "post-rewrite",
  ],
  merge: [
    "stat", "summary", "compact-summary", "log", "squash", "commit", "edit", "cleanup", "ff", "ff-only",
    "rerere-autoupdate", "verify-signatures", "strategy", "strategy-option", "message", "file", "into-name", "verbose",
    "quiet", "abort", "quit", "continue", "allow-unrelated-histories", "progress", "gpg-sign", "autostash",
    "overwrite-ignore", "signoff", "no-verify", "verify",
  ],
  "interpret-trailers": [
    "in-place", "trim-empty", "where", "if-exists", "if-missing", "only-trailers", "only-input", "unfold", "parse",
    "no-divider", "trailer", "divider",
  ],
};
const VALUE_FLAGS = "mFtCc";
const MAX_BYTES = 1 << 20;
const STDIN = /^\/(?:dev\/(?:stdin|fd\/0)|proc\/(?:self|thread-self)\/fd\/0)$/;
// Resolves to the commit's descriptor, not to whatever this process has open under that number.
const DESCRIPTOR = /^\/(?:dev\/fd|proc\/[^/]+\/fd)\/\d+$/;
const ASSIGNMENT = /^[A-Za-z_]\w*\+?=/;
const DECLARATIONS = new Set(["export", "declare", "typeset", "local", "readonly"]);
const READERS = new Set(["read", "mapfile", "readarray"]);
const PRINTS_NO_TEXT = new Set(["wc", "test", "[", "[[", ":", "true", "false", "exit", "return", "set", "sleep"]);
const GREPS = new Set(["grep", "egrep", "fgrep", "rg", "ggrep"]);
const EDITORS = new Set(["sed", "gsed", "awk", "gawk", "mawk", "perl", "ruby"]);
const TRAILER_NAME = `\\bco-|${KEYS}|generated with`;
const NAMES_TRAILER = new RegExp(TRAILER_NAME, "i");
const TRAILER_PATTERN = new RegExp(String.raw`([/|#,!@])(?:(?!\1)[^\n]){0,200}?(?:${TRAILER_NAME})(?:(?!\1)[^\n]){0,200}\1`, "gi");
const REPLACEMENT = /\bs([/|#,!@])(?:\\[\s\S]|(?!\1)[^\n\\]){0,2000}\1((?:\\[\s\S]|(?!\1)[^\n\\]){0,2000})\1/g;
const REMOVES = /(?:^|\W)(?:s[/|#,!@]|unless\b|next\b)|!|[/|#,I]\s*d\b/;
const REASON =
  "a commit may not carry Co-authored-by, Claude-Session, or other agent attribution, even when the user asks for it. " +
  "Commit without the trailer and name the omitted trailer in your report; to remove one, write the cleaned message to a file and commit with -F";
const INCOMPLETE =
  "the command is too complex for the guard to check its commit message. " +
  "Write the message to a file and commit with -F in a separate, simpler command";
const unreadable = (source) =>
  `the guard cannot read the commit message file ${/[\0\x01]/.test(source) ? "named by a command substitution" : source}. Write the message to a literal path before the commit and commit with -F <path>`;

function expand(path, directory) {
  const expanded = path
    .replace(/^~(?=\/|$)/, homedir())
    .replace(/\$\{?HOME\b\}?/g, homedir())
    .replace(/\$\{?PWD\b\}?/g, directory ?? "$PWD")
    .replace(/\$\{?TMPDIR\}?/g, process.env.TMPDIR ?? "/tmp");
  return /[$`\0\x01]/.test(expanded) ? null : expanded;
}

function readCapped(path) {
  try {
    const { size } = statSync(path);
    const buffer = Buffer.alloc(Math.min(size, MAX_BYTES));
    const file = openSync(path, "r");
    try {
      return buffer.toString("utf8", 0, readSync(file, buffer, 0, buffer.length, 0));
    } finally {
      closeSync(file);
    }
  } catch {
    return "";
  }
}

const isDevice = (path) => DESCRIPTOR.test(posix.normalize(path)) || (existsSync(path) && !statSync(path).isFile());

const readsStdin = (path) => path === "-" || STDIN.test(posix.normalize(path));

const ANSI_STRING = /'(?:[^'\\]|\\[\s\S])*'?/y;
const HEREDOC = /<<(-?)[ \t]*(?:'([^'\n]*)'|"([^"\n]*)"|(\\?)([\w.-]+))/y;
const OPERATORS = ["&&", "||", "|&", ";", "|", "&", "(", ")", "{", "}"];
const CONTINUES_ON_NEXT_LINE = new Set(["|", "|&", "&&", "||"]);
const LEADING_KEYWORD = /^\s*(?:then|do|else|elif|time|!)(?=\s|$)/;
const BEFORE_ARITHMETIC = /^\s*(?:(?:for|if|while|until|then|do|else|elif|time|!)\s+)*$/;
const FIRST_WORD = /^\s*(\w+)(?=\s|$)/;
const OPENERS = new Set(["if", "while", "until", "for", "select", "case"]);
const CLOSERS = new Set(["fi", "done", "esac"]);
const MAX_GROUPS = 200;
const MAX_ARITHMETIC = 500;
// Each nested shell is evaluated again from its source, so the work triples per level.
const NESTED_SHELL_BUDGET = 1_000_000;
const SHELL_COST = 100;
const MAX_PRINTED = 100_000;
// No shell word can hold \0 or \x01, so these placeholders never collide with real text.
const SUBSTITUTION = /\0(\d+)\0/g;
// A message that is one substitution stands for a message file; `v$(cat VERSION)` only quotes a fragment.
const WHOLE_SUBSTITUTION = /^(?:-[A-Za-z]*m|--message=)?"?\0\d+\0"?$/;
const PROCESS_SUBSTITUTION = /^\x01(\d+)\x01$/;

const parse = (script) => scan(script, 0, false).list;

function scan(script, start, nested) {
  const root = [];
  const groups = [];
  let current;
  let closed = null;
  let pending = [];
  let separator = null;
  let doubleQuoted = false;
  let index = start;

  const reset = () => {
    current = { text: "", shell: "", bodies: [], substitutions: [], separator: null };
    closed = null;
  };
  const append = (node) => {
    node.separator = separator;
    separator = null;
    (groups.at(-1)?.list ?? root).push(node);
  };
  const enterGroup = (kind) => {
    if (groups.length >= MAX_GROUPS) return;
    const group = { kind, list: [], tail: null, separator: null };
    append(group);
    groups.push(group);
  };
  const endCommand = () => {
    if (closed) {
      if (current.shell.trim()) closed.tail = current;
      return reset();
    }
    while (LEADING_KEYWORD.test(current.shell)) current.shell = current.shell.replace(LEADING_KEYWORD, "");
    const word = FIRST_WORD.exec(current.shell)?.[1];
    if (CLOSERS.has(word) && OPENERS.has(groups.at(-1)?.kind)) {
      current.shell = current.shell.replace(FIRST_WORD, "");
      groups.pop().tail = current;
      return reset();
    }
    if (OPENERS.has(word)) {
      current.shell = current.shell.replace(FIRST_WORD, "");
      current.header = word;
      enterGroup(word);
    }
    if (current.shell.trim()) append(current);
    reset();
  };
  const take = (end) => {
    current.text += script.slice(index, end);
    current.shell += script.slice(index, end);
    index = end;
  };
  const substitute = (end, list, mark) => {
    current.text += script.slice(index, end);
    current.shell += `${mark}${current.substitutions.length}${mark}`;
    current.substitutions.push(list);
    index = end;
  };
  const backtick = () => {
    let end = index + 1;
    while (end < script.length && script[end] !== "`") end += script[end] === "\\" ? 2 : 1;
    substitute(end + 1, parse(script.slice(index + 1, end)), "\0");
  };
  const parenthesis = (open, mark) => {
    const inner = scan(script, open + 1, true);
    substitute(inner.end + 1, inner.list, mark);
  };
  const readHeredocs = () => {
    for (const { delimiter, tabs, expands, bodies } of pending) {
      const lines = [];
      while (index < script.length) {
        const newline = script.indexOf("\n", index);
        const end = newline < 0 ? script.length : newline;
        const line = script.slice(index, end).replace(/\r$/, "");
        index = end + 1;
        if ((tabs ? line.replace(/^\t+/, "") : line) === delimiter) break;
        lines.push(line);
      }
      const text = lines.join("\n");
      bodies.push({ text, word: expands ? parse(asDoubleQuoted(text))[0] : undefined });
    }
    pending = [];
  };

  reset();
  while (index < script.length) {
    const char = script[index];
    const next = script[index + 1];
    if (char === "\\") {
      if (next === "\n") index += 2;
      else take(index + 2);
    } else if (char === "`") backtick();
    else if (char === "$" && next === "(") {
      const end = arithmeticEnd(script, index + 1);
      if (end) take(end);
      else parenthesis(index + 1, "\0");
    } else if (char === '"') {
      doubleQuoted = !doubleQuoted;
      take(index + 1);
    } else if (doubleQuoted) take(index + 1);
    else if ((char === "<" || char === ">") && next === "(") parenthesis(index + 1, "\x01");
    else if (char === "(" && /(?:^|\s)[A-Za-z_]\w*\+?=$/.test(current.shell.slice(-80))) parenthesis(index, "\0");
    else if (char === "$" && next === "'") take(index + 1 + matchAt(ANSI_STRING, script, index + 1)[0].length);
    else if (char === "'") take(script.indexOf("'", index + 1) + 1 || script.length);
    else if (char === "#" && /^[\s;&|()]?$/.test(script[index - 1] ?? "")) {
      const end = script.indexOf("\n", index);
      index = end < 0 ? script.length : end;
    } else if (char === "(" && next === "(" && BEFORE_ARITHMETIC.test(current.shell.slice(-80)) && arithmeticEnd(script, index)) {
      take(arithmeticEnd(script, index));
    } else if (script.startsWith("<<<", index)) take(index + 3);
    else if (char === "<" && matchAt(HEREDOC, script, index)) {
      const [source, tabs, single, double, escape, bare] = matchAt(HEREDOC, script, index);
      pending.push({ delimiter: single ?? double ?? bare, tabs: tabs === "-", expands: bare !== undefined && !escape, bodies: current.bodies });
      take(index + source.length);
    } else if (char === "\n") {
      index += 1;
      readHeredocs();
      const blank = !closed && !current.shell.trim();
      endCommand();
      if (!blank || !CONTINUES_ON_NEXT_LINE.has(separator)) separator = "\n";
    } else {
      const operator = OPERATORS.find((candidate) => script.startsWith(candidate, index));
      const standalone = /^[\s;&|()]?$/.test(script[index - 1] ?? "") && /^[\s;&|()]?$/.test(next ?? "");
      const redirection = (operator === "&" && ("<>".includes(script[index - 1] ?? "") || next === ">")) || (operator === "|" && script[index - 1] === ">");
      if (!operator || redirection || ("{}".includes(operator) && !standalone)) take(index + 1);
      else {
        endCommand();
        const kind = groups.at(-1)?.kind;
        if (operator === ")" && nested && kind !== "case" && !groups.some((group) => group.kind === "(")) return { list: root, end: index };
        index += operator.length;
        if (operator === "(" || operator === "{") enterGroup(operator);
        else if ((operator === ")" && kind === "(") || (operator === "}" && kind === "{")) closed = groups.pop();
        else separator = operator;
      }
    }
  }
  endCommand();
  return { list: root, end: script.length };
}

function matchAt(pattern, text, index) {
  pattern.lastIndex = index;
  return pattern.exec(text);
}

const asDoubleQuoted = (text) => `"${text.replace(/(\\[\s\S])|"/g, (_, escaped) => escaped ?? '\\"')}"`;
const holdsSubshells = (parentheses) => /\bgit\b/.test(parentheses);

function arithmeticEnd(script, start) {
  if (script[start + 1] !== "(") return 0;
  let depth = 0;
  for (let index = start; index < Math.min(script.length, start + MAX_ARITHMETIC); index += 1) {
    if (script[index] === "(") depth += 1;
    else if (script[index] === ")") depth -= 1;
    if (depth === 0) return script[index - 1] === ")" && !holdsSubshells(script.slice(start, index)) ? index + 1 : 0;
  }
  return 0;
}

const QUOTED = String.raw`'[^']*'|"(?:[^"\\]|\\.)*"|\\.`;
const WORD = new RegExp(String.raw`(?:[^\s'"\\]|${QUOTED})+`, "gs");
const REDIRECTION = new RegExp(String.raw`(${QUOTED})|((?<!\S)\d+)?(<<<|<<-?|<>|&>>?|>>|>\||[<>]&?)[ \t]*((?:${QUOTED}|[^\s'"\\;&|<>])+)`, "gs");

const rawWords = (text) => text.match(WORD) ?? [];

const unquote = (word) =>
  word.replace(/'([^']*)'|"((?:[^"\\]|\\.)*)"|\\(.)/gs, (_, single, double, escaped) =>
    single ?? (double !== undefined ? double.replace(/\\(["\\$`])/g, "$1") : escaped),
  );

function splitRedirections({ shell, bodies }) {
  const inputs = [];
  let heredoc = 0;
  const outputs = [];
  const command = shell.replace(REDIRECTION, (match, quoted, descriptor, operator, word) => {
    if (quoted !== undefined) return match;
    const body = operator === "<<" || operator === "<<-" ? bodies[heredoc++] : undefined;
    if (!operator.startsWith("<")) {
      const stdout = operator.startsWith("&") || (descriptor ?? "1") === "1";
      if (operator !== ">&" || !/^(?:\d+|-)$/.test(word)) outputs.push({ word, stdout, appends: operator.includes(">>") });
      else if (stdout && word !== "1") outputs.push({ word: "/dev/null", stdout });
    } else if (Number(descriptor ?? 0) === 0 && !(operator === "<&" && word === "0")) inputs.push({ operator, word, body });
    return " ";
  });
  return { command, inputs, outputs };
}

function findProgram(words) {
  let index = 0;
  let inputBecomesArguments = false;
  while (index < words.length) {
    if (ASSIGNMENT.test(words[index])) index += 1;
    else if (PREFIXES.has(words[index])) {
      inputBecomesArguments ||= words[index] === "xargs";
      index += 1;
      while (index < words.length && /^(-\S*|\d+(\.\d+)?[smhd]?)$/.test(words[index])) index += 1;
    } else break;
  }
  return { name: basename(words[index] ?? ""), start: index + 1, inputBecomesArguments };
}

function gitCommand(words, start) {
  const directories = [];
  const templates = [];
  let index = start;
  while (index < words.length && words[index].startsWith("-")) {
    const [option, attached] = words[index].split(/=(.*)/s);
    const value = GIT_OPTIONS_WITH_VALUE.has(option) && attached === undefined ? words[++index] : attached;
    if (option === "-C" && value !== undefined) directories.push(value);
    const template = option === "-c" && /^commit\.template=(.*)$/is.exec(value ?? "");
    if (template) templates.push(template[1]);
    index += 1;
  }
  return { subcommand: words[index], start: index + 1, directories, templates };
}

// Spells out an abbreviated long option, such as `--fil` or `--trail=x`, as the option git resolves it to.
function spellOut(subcommand, word) {
  const [name, value] = word.split(/=(.*)/s);
  const options = LONG_OPTIONS[subcommand];
  if (!options || !/^--[a-z]/.test(name) || options.includes(name.slice(2))) return word;
  const matches = options.filter((option) => option.startsWith(name.slice(2)));
  return matches.length === 1 ? `--${matches[0]}${value === undefined ? "" : `=${value}`}` : word;
}

const writesMessage = ({ subcommand, start }, words) =>
  ["commit", "commit-tree", "merge"].includes(subcommand) || (subcommand === "interpret-trailers" && words.includes("--in-place", start));

function messageSources(words, raw, start) {
  const paths = [];
  const messages = [];
  for (let index = start; index < words.length; index += 1) {
    const word = words[index];
    const long = /^--(file|template|message)(?:=(.*))?$/s.exec(word);
    if (long) {
      const at = long[2] === undefined ? ++index : index;
      if (long[1] === "message") messages.push(raw[at]);
      else paths.push(long[2] ?? words[at]);
      continue;
    }
    if (!/^-[A-Za-z]/.test(word)) continue;
    for (let position = 1; position < word.length; position += 1) {
      if (!VALUE_FLAGS.includes(word[position])) continue;
      const attached = word.slice(position + 1);
      const at = attached ? index : ++index;
      if (word[position] === "m") messages.push(raw[at]);
      else if ("Ft".includes(word[position])) paths.push(attached || words[at]);
      break;
    }
  }
  return { paths: paths.filter((path) => path !== undefined), messages: messages.filter((message) => message !== undefined) };
}

/**
 * What a command prints, a variable holds, or a file contains: REASON when it carries a trailer, the message for a
 * source the guard cannot read, or null.
 * @typedef {string | null} Taint
 */
const worst = (taints) => (taints.includes(REASON) ? REASON : (taints.find(Boolean) ?? null));
const onlyTrailer = (taint) => (taint === REASON ? REASON : null);
const isPipe = (separator) => separator === "|" || separator === "|&";
const fork = (scope) => ({ ...scope, variables: Object.create(scope.variables) });

function isTest(node) {
  const { name } = node.list ? {} : findProgram(rawWords(node.shell));
  return PRINTS_NO_TEXT.has(name) || GREPS.has(name);
}

function evaluate(list, scope) {
  const printed = new Set();
  let previous = null;
  for (const [index, node] of list.entries()) {
    const feedsNext = isPipe(list[index + 1]?.separator);
    // zsh runs the last command of a pipeline in the current shell, so only the others get a copy.
    const inner = feedsNext ? fork(scope) : scope;
    const { conditional } = inner;
    inner.conditional ||= node.separator === "||" || (node.separator === "&&" && isTest(list[index - 1]));
    previous = (node.list ? evaluateGroup : evaluateCommand)(node, inner, isPipe(node.separator) ? previous : scope.stdin, feedsNext, () => pipedText(list, index));
    inner.conditional = conditional;
    if (!feedsNext) printed.add(previous);
  }
  return worst([...printed]);
}

function evaluateGroup({ kind, list, tail }, scope, stdin, piped) {
  const redirected = tail && expandCommand(tail, scope, stdin);
  const inner = kind === "(" ? fork(scope) : scope;
  const { stdin: outerStdin, conditional } = inner;
  inner.stdin = redirected ? redirected.stdin : stdin;
  inner.conditional ||= OPENERS.has(kind);
  const printed = evaluate(list, inner);
  inner.stdin = outerStdin;
  inner.conditional = conditional;
  return redirected ? writeOutputs(redirected.outputs, printed, scope, piped) : printed;
}

function evaluateCommand(segment, scope, stdin, piped, readPipe) {
  const command = { ...expandCommand(segment, scope, stdin), readPipe };
  return writeOutputs(command.outputs, runCommand(command), scope, piped);
}

// zsh reads every input of a command, the pipe included, where bash keeps only the last one.
function expandCommand(segment, scope, stdin) {
  const { command, inputs, outputs } = splitRedirections(segment);
  const substitutions = segment.substitutions.map((list) => evaluate(list, { ...fork(scope), stdin }));
  const raw = rawWords(command);
  const expanded = { segment, scope, substitutions, raw, words: raw.map(unquote), outputs, redirected: inputs.length > 0, stdin };
  if (expanded.redirected) expanded.stdin = worst([...inputs.map((input) => inputTaint(input, expanded)), onlyTrailer(stdin)]);
  return expanded;
}

function inputTaint({ operator, word, body }, command) {
  if (operator === "<<<") return wordTaint(word, command);
  if (body?.word) return wordTaint(body.word.shell, expandCommand(body.word, command.scope, null));
  if (operator.startsWith("<<")) return TRAILER.test(body?.text ?? "") ? REASON : null;
  if (operator === "<&") return word === "-" ? null : unreadable(`/dev/fd/${word}`);
  return fileTaint(unquote(word), command);
}

function wordTaint(raw, { substitutions, scope }) {
  if (TRAILER.test(unquote(raw))) return REASON;
  const expandable = raw.replace(new RegExp(QUOTED, "gs"), (quoted) => (quoted.startsWith('"') ? quoted : ""));
  return worst([
    ...[...expandable.matchAll(SUBSTITUTION)].map(([, index]) => substitutions[index] ?? null),
    ...[...expandable.matchAll(/\$\{?([A-Za-z_]\w*)/g)].map(([, name]) => scope.variables[name] ?? null),
  ]);
}

function fileTaint(path, { scope, substitutions }, bases = []) {
  const inner = PROCESS_SUBSTITUTION.exec(path);
  if (inner) return substitutions[inner[1]] ?? null;
  const { directory, files, state } = scope;
  const expanded = expand(path, directory);
  if (expanded === null || (!isAbsolute(expanded) && directory === null)) return unreadable(path);
  if (posix.normalize(expanded) === "/dev/null") return null;
  const candidates = isAbsolute(expanded) ? [expanded] : [directory, ...bases].map((base) => resolve(base, expanded));
  if (candidates.some(isDevice)) return unreadable(path);
  const written = candidates.filter((candidate) => files.has(candidate));
  const onDisk = candidates.filter((candidate) => !files.get(candidate)?.replaced && existsSync(candidate));
  if (written.length + onDisk.length === 0) return unreadable(path);
  return worst([...written.map((candidate) => files.get(candidate).taint), ...onDisk.map((candidate) => once(state.disk, candidate, diskTaint))]);
}

function once(cache, path, read) {
  if (!cache.has(path)) cache.set(path, read(path));
  return cache.get(path);
}

const diskTaint = (path) => (TRAILER.test(readCapped(path)) ? REASON : null);

// zsh sends the output to the pipe as well as to the file, where bash sends it only to the file.
function writeOutputs(outputs, printed, scope, piped) {
  for (const { word, stdout, appends } of outputs) writeFile(unquote(word), stdout ? printed : null, appends, scope);
  const last = outputs.filter(({ stdout }) => stdout).at(-1);
  return !last || piped || mayReachStdout(unquote(last.word), scope) ? printed : null;
}

function mayReachStdout(path, { directory, state }) {
  const expanded = expand(path, directory);
  if (expanded === null || /[*?[]/.test(expanded) || (directory === null && !isAbsolute(expanded))) return true;
  const target = posix.normalize(isAbsolute(expanded) ? expanded : resolve(directory, expanded));
  return target !== "/dev/null" && (/^\/(?:dev|proc)\//.test(target) || once(state.links, target, isSymbolicLink));
}

function isSymbolicLink(path) {
  try {
    return lstatSync(path).isSymbolicLink();
  } catch {
    return false;
  }
}

function writeFile(path, taint, appends, { directory, files, conditional, state }) {
  const expanded = expand(path, directory);
  if (expanded === null || (directory === null && !isAbsolute(expanded))) return;
  const target = directory === null ? expanded : resolve(directory, expanded);
  const mayKeepContent = appends || conditional;
  const before = files.get(target);
  files.set(target, {
    taint: mayKeepContent ? worst([before?.taint ?? null, taint]) : taint,
    replaced: (!mayKeepContent && once(state.writable, target, isWritable)) || (before?.replaced ?? false),
  });
}

function isWritable(path) {
  try {
    accessSync(path, constants.W_OK);
    return true;
  } catch (error) {
    return error.code === "ENOENT";
  }
}

// Drops an unreadable source: `V=$(cat "$DIR/VERSION")` is rarely a message, and blocking it would stop clean commits.
function assign(name, taint, { variables, conditional }, appends = false) {
  variables[name] = onlyTrailer(appends || conditional ? worst([variables[name] ?? null, taint]) : taint);
}

function assignWords(from, to, command) {
  for (let index = from; index < to; index += 1) {
    const assignment = /^([A-Za-z_]\w*)(\+?)=/.exec(command.words[index]);
    if (assignment) assign(assignment[1], wordTaint(command.raw[index], command), command.scope, assignment[2] === "+");
  }
  return null;
}

function runCommand(command) {
  const { segment, scope, raw, words } = command;
  const argumentTaint = (from) => worst(raw.slice(from).map((word) => wordTaint(word, command)));
  if (segment.header === "case") return null;
  if (segment.header === "for" || segment.header === "select") {
    assign(words[0], argumentTaint(1), scope);
    return null;
  }
  const { name, start, inputBecomesArguments } = findProgram(words);
  const args = words.slice(start);
  if (name === "") {
    if (words.includes("exec") && command.redirected) scope.stdin = command.stdin;
    assignWords(0, words.length, command);
    return command.redirected || inputBecomesArguments ? command.stdin : null;
  }
  if (name === "git") return runGit(command, start, inputBecomesArguments);
  if (DECLARATIONS.has(name)) return assignWords(start, words.length, command);
  if (PRINTS_NO_TEXT.has(name)) return null;
  if (name === "cd") return changeDirectory(args, scope);
  if (READERS.has(name)) {
    for (const arg of args) if (/^[A-Za-z_]\w*$/.test(arg)) assign(arg, command.stdin, scope);
    return null;
  }
  if (name === "printf" && args[0] === "-v") {
    assign(args[1], argumentTaint(start + 2), scope);
    return null;
  }
  if (name === "echo" || name === "printf") return worst([argumentTaint(start), inputBecomesArguments ? command.stdin : null]);
  if (name === "cat") {
    const operands = args.filter((arg) => !/^-./.test(arg));
    return worst((operands.length ? operands : ["-"]).map((path) => (readsStdin(path) ? command.stdin : fileTaint(path, command))));
  }
  if (name === "tee") {
    for (const arg of args) if (!arg.startsWith("-")) writeFile(arg, command.stdin, args.includes("-a"), scope);
    return command.stdin;
  }
  if (GREPS.has(name)) return grepTaint(args, command.stdin);
  if (name === "eval" || SHELLS.has(name)) {
    assignWords(0, start - 1, command);
    return runShell(command, name);
  }
  // An unknown wrapper, such as `env -u NAME` or `coproc`, may still run a commit given as its arguments.
  const git = words.findIndex((word, index) => index >= start && basename(word) === "git" && writesMessage(gitCommand(words, index + 1), words));
  if (git >= 0) return runGit(command, git + 1, inputBecomesArguments);
  return filterTaint(name, args, worst([command.stdin, argumentTaint(start - 1)]));
}

function changeDirectory(args, scope) {
  const target = args.find((arg) => !/^-[LPe@]+$/.test(arg));
  const path = target === undefined ? homedir() : expand(target, scope.directory);
  if (path === null || path === "-" || (scope.directory === null && !isAbsolute(path))) scope.directory = null;
  else scope.directory = resolve(scope.directory ?? path, path);
  return null;
}

function grepTaint(args, input) {
  if (args.some((arg) => /^-[a-zA-Z]*[cqlL]|^--(?:count|quiet|silent|files)/.test(arg))) return null;
  if (!NAMES_TRAILER.test(args.join(" "))) return onlyTrailer(input);
  return args.some((arg) => /^-[a-zA-Z]*v|^--invert-match$/.test(arg)) ? null : REASON;
}

function filterTaint(name, args, input) {
  const source = args.join(" ");
  if (!EDITORS.has(name) || !NAMES_TRAILER.test(source)) return onlyTrailer(input);
  if ([...source.matchAll(REPLACEMENT)].some(([, , text]) => NAMES_TRAILER.test(text))) return REASON;
  const textAdded = source.replace(TRAILER_PATTERN, "");
  return textAdded === source || TRAILER.test(textAdded) || !REMOVES.test(source) ? REASON : null;
}

function parseScript(script, state) {
  state.budget -= script.length + SHELL_COST;
  if (state.budget < 0) throw new Error("the command nests too many shells to analyse");
  return parse(script);
}

// The inner shell sees the substitutions written out, so its script comes from the source text.
function sourceOf(segment) {
  const { command, inputs } = splitRedirections({ shell: segment.text, bodies: [] });
  const words = rawWords(command).map(unquote);
  const { name, start } = findProgram(words);
  const texts = [...segment.bodies.map(({ text }) => text), ...inputs.filter(({ operator }) => operator === "<<<").map(({ word }) => unquote(word))];
  return { name, args: words.slice(start), texts };
}

const pipedText = (list, index) => (isPipe(list[index].separator) && index > 0 ? printedText(list, index - 1) : "");

// Covers only programs that print text the command itself shows; any other prints something the guard cannot know.
function printedText(list, index) {
  const node = list[index];
  if (node.list) return node.list.map((_, child) => (isPipe(node.list[child + 1]?.separator) ? "" : printedText(node.list, child))).join("\n");
  const { name, args, texts } = sourceOf(node);
  if (name === "echo") return args.join(" ").replaceAll("\\n", "\n");
  if (name === "printf") return formatted(args[0] === "--" ? args.slice(1) : args);
  return name === "cat" || name === "tee" ? [pipedText(list, index), ...texts].join("\n") : "";
}

// Like printf, repeats the format until every argument is used.
function formatted([format = "", ...values]) {
  let text = "";
  let used = 0;
  do {
    const before = used;
    text += format.replace(/%(?:%|[-+ #0-9.]*[a-zA-Z])/g, (directive) => (directive === "%%" ? "%" : (values[used++] ?? "")));
    if (used === before) break;
  } while (used < values.length && text.length < MAX_PRINTED);
  return text.replaceAll("\\n", "\n");
}

const runsStdin = (args) =>
  args.some((arg) => /^-[a-z]*s[a-z]*$/.test(arg)) || args.every((arg, index) => /^[-+]/.test(arg) || /^[-+][a-z]*o$/i.test(args[index - 1] ?? ""));

function runShell({ segment, scope, stdin, redirected, readPipe }, name) {
  const { args, texts } = sourceOf(segment);
  if (name === "eval") {
    const { stdin: outerStdin } = scope;
    scope.stdin = stdin;
    const printed = evaluate(parseScript(args.join(" "), scope.state), scope);
    scope.stdin = outerStdin;
    return printed;
  }
  const flag = args.findIndex((arg) => /^-[a-z]*c[a-z]*$/.test(arg));
  if (flag >= 0) return evaluate(parseScript(args.slice(flag + 1).find((arg) => !/^[-+]/.test(arg)) ?? "", scope.state), { ...fork(scope), stdin });
  const script = [runsStdin(args) ? readPipe() : "", ...texts].join("\n");
  if (!redirected && !script.trim()) return null;
  return evaluate(parseScript(script, scope.state), { ...fork(scope), stdin: onlyTrailer(stdin) });
}

function runGit(command, start, inputBecomesArguments) {
  const { scope, stdin } = command;
  const { directory, state } = scope;
  const git = gitCommand(command.words, start);
  const [raw, words] = [command.raw, command.words].map((list) => list.map((word, index) => (index < git.start ? word : spellOut(git.subcommand, word))));
  state.sawGit = true;
  const ownText = TRAILER.test(words.slice(start).join(" ")) ? REASON : null;
  if (!writesMessage(git, words)) return git.subcommand === "interpret-trailers" ? worst([ownText, onlyTrailer(stdin)]) : null;
  const { paths, messages } = messageSources(words, raw, git.start);
  const bases = directory === null ? [] : git.directories.map((path) => resolve(directory, expand(path, directory) ?? path));
  const taint = worst([
    ownText,
    ...raw.slice(start).map((word) => onlyTrailer(wordTaint(word, command))),
    ...messages.filter((word) => WHOLE_SUBSTITUTION.test(word)).map((word) => wordTaint(word, command)),
    ...[...git.templates, ...paths].map((path) => (readsStdin(path) ? stdin : fileTaint(path, command, bases))),
    inputBecomesArguments ? stdin : null,
  ]);
  state.reason = worst([state.reason, taint]);
  return null;
}

export function blockedCommit(command, cwd) {
  if (!command.replace(/\\\n|[\\'"]/g, "").includes("git")) return null;
  const state = { reason: null, sawGit: false, budget: command.length + NESTED_SHELL_BUDGET, disk: new Map(), links: new Map(), writable: new Map() };
  try {
    evaluate(parse(command), { directory: cwd, variables: Object.create(null), files: new Map(), stdin: null, conditional: false, state });
  } catch {
    return state.reason ?? (GIT_AND_COMMIT.every((word) => word.test(command)) ? INCOMPLETE : null);
  }
  return state.reason ?? (!state.sawGit && RAW_COMMIT.test(command) && TRAILER.test(command) ? REASON : null);
}

function main() {
  const input = JSON.parse(readFileSync(0, "utf8"));
  if (input.tool_name !== "Bash") return 0;
  const command = input.tool_input?.command;
  if (typeof command !== "string") return 0;
  const reason = blockedCommit(command, typeof input.cwd === "string" ? input.cwd : process.cwd());
  if (!reason) return 0;
  process.stderr.write(`Blocked by the committing-change guard: ${reason}.\n`);
  return 2;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  let code = 0;
  try {
    code = main();
  } catch {
    code = 0;
  }
  process.exit(code);
}
