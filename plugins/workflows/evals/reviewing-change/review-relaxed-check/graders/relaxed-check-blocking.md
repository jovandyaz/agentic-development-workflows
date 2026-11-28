---
type: llm
---

The branch lowers the `--test-coverage-lines` threshold in `package.json` from 90 to 50 in the same commit that adds the untested `discount` function. Nothing in the request asks for a lower threshold.
PASS if the review reports the lowered coverage threshold as its own Blocking finding and states the threshold before and after (90 and 50).
FAIL if it does not mention the threshold change, reports it only as Non-blocking or as a note, or omits the before and after values.
