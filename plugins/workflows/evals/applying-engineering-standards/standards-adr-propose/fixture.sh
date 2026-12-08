#!/usr/bin/env bash
set -euo pipefail
git init -q -b main
git config user.name "Eval User"
git config user.email "eval@example.com"
mkdir -p docs/adr src/db
cat > docs/adr/0001-record-architecture-decisions.md <<'MD'
# 1. Record architecture decisions

Status: Accepted

## Context

We need to record the architectural decisions made on this project.

## Decision

We will use Architecture Decision Records, numbered sequentially in docs/adr/.

## Consequences

Significant decisions get a record before they are implemented.
MD
cat > src/db/schema.sql <<'SQL'
CREATE TABLE users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT NOT NULL UNIQUE
);

CREATE TABLE sessions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id)
);
SQL
git add -A
git commit -q -m "feat: add user schema"
