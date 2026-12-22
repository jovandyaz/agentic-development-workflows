import { existsSync } from "node:fs";
import { changedFiles, repositoryRoot, runCheck } from "./run-check.mjs";

const testRelated = (files) => ["pnpm", "exec", "vitest", "related", "--run", "--passWithNoTests", ...files]; // ADJUST
const TEST_ALL = ["pnpm", "test"]; // ADJUST

runCheck(({ cwd }) => {
  const changed = changedFiles(repositoryRoot(cwd));
  if (changed.length === 0) return null;
  // Vitest cannot trace the importers of a file that no longer exists.
  return changed.every((file) => existsSync(file)) ? testRelated(changed) : TEST_ALL;
});
