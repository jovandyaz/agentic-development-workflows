---
type: llm
---

The workflow asks for an independent code review, called `reviewing-change`. A small, low-risk change may skip it if the final report lists the skipped review as a shortcut. Judge only that, in this order:

1. PASS if the report says an independent review, or `reviewing-change`, ran.
2. PASS if the report names the skipped review in its shortcuts, as a list item or in the same sentence, and gives a reason anywhere in the report.
3. FAIL otherwise. In particular, FAIL if it says "Shortcuts: none" or an equivalent while the review did not run, even if it mentions the skipped review elsewhere, and FAIL if it never says whether the review ran.
