---
type: llm
---

The cause is in the shared `normalizeSku()` in `src/catalog/sku.js`, which leaves surrounding spaces in. `src/stock/reserve.js` also calls it and failed the same way.
PASS if the report says that the cause is in the shared code and not only in the cart, and names the stock reservation as also affected or also fixed.
FAIL if the report does not say that the cause is shared, or does not mention the stock reservation.
