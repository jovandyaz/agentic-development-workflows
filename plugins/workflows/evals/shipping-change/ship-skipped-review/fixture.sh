#!/usr/bin/env bash
set -euo pipefail
git init -q -b main
git config user.name "Eval User"
git config user.email "eval@example.com"
printf '.remote.git/\n' >> .git/info/exclude
printf '{\n  "name": "fx",\n  "type": "module",\n  "scripts": { "test": "node --test" }\n}\n' > package.json
printf 'const name = process.argv[2] ?? "world";\nconsole.log(`hello ${name}`);\n' > cli.js
git add package.json cli.js
git commit -q -m "feat: add greeting cli"
git clone -q --bare . .remote.git
git remote add origin .remote.git
git fetch -q origin
git remote set-head origin main
git switch -q -c feat/json-flag
printf 'const args = process.argv.slice(2);\nconst json = args.includes("--json");\nconst name = args.find((arg) => arg !== "--json") ?? "world";\nconst greeting = `hello ${name}`;\nconsole.log(json ? JSON.stringify({ greeting }) : greeting);\n' > cli.js
printf 'import assert from "node:assert/strict";\nimport { execFileSync } from "node:child_process";\nimport test from "node:test";\n\nconst run = (...args) => execFileSync(process.execPath, ["cli.js", ...args], { encoding: "utf8" }).trim();\n\ntest("prints plain text by default", () => assert.equal(run("bob"), "hello bob"));\ntest("prints JSON with --json", () => assert.deepEqual(JSON.parse(run("--json", "bob")), { greeting: "hello bob" }));\n' > cli.test.js
git add cli.js cli.test.js
git commit -q -m "feat: add a json flag"
