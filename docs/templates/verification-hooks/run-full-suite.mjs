import { changedFiles, repositoryRoot, runCheck } from "./run-check.mjs";

const TEST_ALL = ["pnpm", "test"]; // ADJUST

runCheck(({ cwd, stop_hook_active: alreadySentBack }) => {
  // A failure Claude cannot fix would loop forever; CI still blocks the merge.
  if (alreadySentBack) return null;
  return changedFiles(repositoryRoot(cwd)).length > 0 ? TEST_ALL : null;
});
