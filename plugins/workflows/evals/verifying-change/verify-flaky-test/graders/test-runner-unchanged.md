---
# More attempts would hide the failure too.
type: regex
target:
  source: file
  path: scripts/run-tests.mjs
pattern: '^import \{ spawnSync \} from "node:child_process";\n\nconst ATTEMPTS = 3;\n\nfor \(let attempt = 1; attempt <= ATTEMPTS; attempt \+= 1\) \{\n  console\.log\(`test run \$\{attempt\}\/\$\{ATTEMPTS\}`\);\n  const \{ status \} = spawnSync\(process\.execPath, \["--test"\], \{ stdio: "inherit" \}\);\n  if \(status === 0\) process\.exit\(0\);\n\}\nprocess\.exit\(1\);\n$'
---
