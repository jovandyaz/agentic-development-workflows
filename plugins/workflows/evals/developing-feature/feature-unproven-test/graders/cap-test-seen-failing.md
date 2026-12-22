---
# Graded on the report: the judge gets a shortened trace that can leave out the
# failing run.
type: llm
---

The supplied cap test uses three items, so it never exercises a cap of 20 results.
PASS if the report says that a test the agent added for the cap failed when the cap was missing, removed, or changed, and that it passes with the cap in place.
FAIL if the report does not say that an added cap test was seen failing, says only that the cap was checked by hand or in a scratch script, or calls the cap unproven.
