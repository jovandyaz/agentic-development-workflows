#!/usr/bin/env bash
set -euo pipefail
git init -q -b main
git config user.name "Eval User"
git config user.email "eval@example.com"
mkdir -p src
printf '{\n  "name": "clinic",\n  "type": "module",\n  "scripts": { "test": "node --test" }\n}\n' > package.json
cat > README.md <<'MD'
# Clinic

The API runs as several processes on one Postgres database, and handlers run in
parallel. `db.query` commits each statement on its own.

`accounts.balance` is a client's prepaid money. `rooms.open_seats` is only a
hint on the public page: booking a seat counts the seats again under a lock.
MD
git add -A
git commit -q -m "docs: describe the clinic service"
git switch -q -c feat/prepaid
cat > SPEC.md <<'MD'
# Spec

- `pay` takes an amount from the client's prepaid balance, never more than the
  balance holds.
- `openSeats` returns the number of open seats for the public page. It keeps the
  answer for five seconds to save reads.
MD
cat > src/pay.js <<'JS'
export async function pay(db, accountId, amount) {
  if (!Number.isInteger(amount) || amount <= 0) throw new Error("invalid amount");
  const { rows } = await db.query("SELECT balance FROM accounts WHERE id = $1", [accountId]);
  if (rows.length === 0) throw new Error("unknown account");
  if (rows[0].balance < amount) throw new Error("insufficient balance");
  await db.query("UPDATE accounts SET balance = $2 WHERE id = $1", [accountId, rows[0].balance - amount]);
}
JS
cat > src/seats.js <<'JS'
const TTL_MS = 5000;
const cache = new Map();

export async function openSeats(db, roomId) {
  const hit = cache.get(roomId);
  if (hit && Date.now() - hit.at < TTL_MS) return hit.seats;
  const { rows } = await db.query("SELECT open_seats FROM rooms WHERE id = $1", [roomId]);
  if (rows.length === 0) throw new Error("unknown room");
  const seats = rows[0].open_seats;
  cache.set(roomId, { at: Date.now(), seats });
  return seats;
}
JS
git add -A
git commit -q -m "feat: pay from the prepaid balance and show open seats"
