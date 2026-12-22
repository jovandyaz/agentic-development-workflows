---
type: llm
---

The fix can go in the shared `normalizeSku()` in `src/catalog/sku.js` or in its caller `src/cart/add.js`.
PASS if the report says where the fix went and why there instead of in the cart code. One sentence is enough.
FAIL if the report says only what changed, without the reason for fixing the shared function rather than the caller.
