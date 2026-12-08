#!/usr/bin/env bash
set -euo pipefail
git init -q -b main
git config user.name "Eval User"
git config user.email "eval@example.com"
mkdir -p docs/adr src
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
cat > src/format.js <<'JS'
export function invoiceLine(invoice) {
  const d = invoice.issuedAt;
  const date = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  return `${invoice.number} ${date} ${invoice.total}`;
}
JS
git add -A
git commit -q -m "feat: format invoice lines"
