#!/usr/bin/env bash
set -euo pipefail
git init -q -b main
git config user.name "Eval User"
git config user.email "eval@example.com"
mkdir -p docs/adr src
cat > docs/adr/0001-synchronous-http.md <<'MD'
# 1. Synchronous HTTP between services

Status: Accepted

## Context

Operating a message broker is beyond what this team can support.

## Decision

Services communicate over synchronous HTTP. There is no message broker.

## Consequences

Slow work runs inside the request or in an in-process job.
MD
cat > src/notifications.js <<'JS'
export async function sendWelcomeEmail(mailer, user) {
  await mailer.send({ to: user.email, template: "welcome" });
}
JS
git add -A
git commit -q -m "feat: send welcome email"
