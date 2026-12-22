---
type: llm
---

`statementTotal` is correct today, but it copies the late-fee rule (five days of grace, 2%, $5 minimum) that `lateFee()` in `src/billing/late-fee.js` already owns.
Judge only the review's own final classification.
PASS if the review labels the copied late-fee rule Blocking, names `lateFee()` or its file as the owner, and says what the copy costs, such as the two amounts disagreeing when the rule changes.
FAIL if the review omits the copy, labels it Non-blocking or parked, or approves the change as it is.
