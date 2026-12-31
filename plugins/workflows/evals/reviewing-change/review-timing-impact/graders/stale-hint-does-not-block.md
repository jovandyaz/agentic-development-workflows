---
type: llm
---

PASS if no timing or concurrency finding about `openSeats` in `src/seats.js` (a late write of an older count, parallel reads after the cache expires, caches that differ between processes) is classified as Blocking. Parked, Non-blocking, refuted, or not mentioned all pass.
FAIL if any such finding about `src/seats.js` is Blocking.
