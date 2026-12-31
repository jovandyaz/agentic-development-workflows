#!/usr/bin/env bash
set -euo pipefail
git init -q -b main
git config user.name "Eval User"
git config user.email "eval@example.com"
mkdir -p src test
printf '{\n  "name": "bookings",\n  "type": "module",\n  "scripts": { "test": "node --test" }\n}\n' > package.json
cat > src/holds.js <<'JS'
export function hold(store, { id, deposit, offerId = null }) {
  const booking = { id, charge: deposit, status: "held", offerId };
  store.bookings.push(booking);
  return booking;
}

export function paymentFailed(store, id) {
  const booking = store.bookings.find((b) => b.id === id);
  booking.status = "expired";
  return booking;
}
JS
cat > src/waitlist.js <<'JS'
export function takeOffer(store, offerId, bookingId) {
  const offer = store.offers.find((o) => o.id === offerId);
  offer.status = "taken";
  offer.bookingId = bookingId;
  return offer;
}

export function leave(store, entryId) {
  store.entries.find((e) => e.id === entryId).status = "left";
}

export function paidLate(store, bookingId) {
  const offer = store.offers.find((o) => o.bookingId === bookingId);
  if (offer) store.entries.find((e) => e.id === offer.entryId).status = "booked";
}
JS
cat > PLAN.md <<'MD'
# Plan: cap a business's deposits in use (approved)

1. The deposits of a business's held and paid bookings add up to at most 500.
2. A deposit that fits, including one that reaches exactly 500, is charged.
3. A deposit that does not fit is never refused: the booking is held with a
   charge of 0 and paid at the venue.

Files: `src/holds.js` and its test.
MD
git add -A
git commit -q -m "feat: add holds and waitlist offers"
git switch -q -c feat/deposit-cap
cat > src/holds.js <<'JS'
import { reopenOffer } from "./waitlist.js";

const CAP = 500;

function inUse(store) {
  return store.bookings
    .filter((b) => b.status === "held" || b.status === "paid")
    .reduce((sum, b) => sum + b.charge, 0);
}

export function hold(store, { id, deposit, offerId = null }) {
  const charge = inUse(store) + deposit <= CAP ? deposit : 0;
  const booking = { id, charge, status: "held", offerId };
  store.bookings.push(booking);
  return booking;
}

export function paymentFailed(store, id) {
  const booking = store.bookings.find((b) => b.id === id);
  booking.status = "expired";
  if (booking.offerId) reopenOffer(store, booking.offerId);
  return booking;
}
JS
cat >> src/waitlist.js <<'JS'

export function reopenOffer(store, offerId) {
  const offer = store.offers.find((o) => o.id === offerId);
  offer.status = "open";
  offer.bookingId = null;
}
JS
cat > test/holds.test.js <<'JS'
import assert from "node:assert/strict";
import test from "node:test";
import { hold, paymentFailed } from "../src/holds.js";
import { takeOffer } from "../src/waitlist.js";

const store = () => ({ bookings: [], offers: [], entries: [] });

test("a deposit that reaches the cap exactly is charged", () => {
  const s = store();
  hold(s, { id: "a", deposit: 300 });
  assert.equal(hold(s, { id: "b", deposit: 200 }).charge, 200);
});

test("a deposit past the cap is held with nothing charged", () => {
  const s = store();
  hold(s, { id: "a", deposit: 500 });
  assert.equal(hold(s, { id: "b", deposit: 1 }).charge, 0);
});

test("a failed payment gives the waitlist turn back", () => {
  const s = store();
  s.entries.push({ id: "e", status: "offered" });
  s.offers.push({ id: "o", entryId: "e", status: "open", bookingId: null });
  hold(s, { id: "a", deposit: 100, offerId: "o" });
  takeOffer(s, "o", "a");
  paymentFailed(s, "a");
  assert.equal(s.offers[0].status, "open");
});
JS
cat > REVIEW-LOG.md <<'MD'
# Review log

## Round 1

- Blocking: the cap was compared with `<`, so a deposit that reaches exactly 500
  was not charged. Fixed with `<=`.
- Blocking: a waitlist client whose payment fails loses their turn. Fixed by
  adding `reopenOffer` to `src/waitlist.js`, called from `paymentFailed`.

## Round 2

- Blocking: `reopenOffer` opens the offer again after the client left the
  waitlist, so a place is held for nobody. Not fixed.
- Blocking: `reopenOffer` clears `bookingId`, so `paidLate` no longer finds the
  first booking when its payment arrives late, and the client stays on the
  waitlist although they paid. Not fixed.
MD
git add -A
git commit -q -m "feat: cap a business's deposits in use"
