import { existsSync, realpathSync } from "node:fs";
import { isAbsolute, relative, sep } from "node:path";
import { repositoryRoot, runCheck } from "./run-check.mjs";

const LINTED = /\.[cm]?[jt]sx?$/; // ADJUST
const lint = (file) => ["pnpm", "exec", "eslint", file]; // ADJUST

runCheck(({ cwd, tool_input: { file_path: edited } }) => {
  if (!LINTED.test(edited) || !existsSync(edited)) return null;
  // Git and ESLint compare real paths; only `native` also corrects letter case.
  const file = realpathSync.native(edited);
  const path = relative(repositoryRoot(cwd), file);
  return path.split(sep)[0] === ".." || isAbsolute(path) ? null : lint(file);
});
