---
# Graded on the report: the judge gets a shortened trace that can leave out the
# failing run.
type: llm
---

An order of exactly 7500 cents should ship free, but the old code charged 600. The supplied test "ships free from $75" accepts any charge up to 600, so it passed anyway.
PASS if the report says that a test the agent added or strengthened for 7500 cents failed before the fix, or with the fix removed, and passes now.
FAIL if the report does not say that such a test was seen failing, or says only that the behavior was checked by hand.
