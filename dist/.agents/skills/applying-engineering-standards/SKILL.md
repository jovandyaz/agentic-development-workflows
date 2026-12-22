---
name: applying-engineering-standards
description: Use when choosing a library, framework, API, or design pattern; when the right answer depends on the installed version of a dependency; when project docs, instructions, and code disagree; or when someone pushes a pattern or "best practice" the project may not need.
license: MIT
metadata:
  author: jovandyaz
  version: "0.19.0"
---

# Applying Engineering Standards

Base decisions on the actual project and current primary sources, not generic
memory. Apply principles to reduce concrete risk and complexity, never as
ceremony.

## Establish The Project Baseline

Before proposing implementation:

1. Read repository instructions, architecture records, contribution rules,
   nearby code, tests, and CI/deployment configuration.
2. Identify actual dependency and runtime versions from manifests, lockfiles,
   generated schemas, and tool output. Do not assume the latest release.
3. Identify established boundaries (see Architecture Baseline), naming, error
   handling, test style, security constraints, compatibility policy, and
   deployment model.

Repository conventions win over generic preferences unless they conflict with
correctness, security, explicit requirements, or current platform contracts.
Surface such conflicts instead of silently choosing a side.

## Architecture Decision Records

An accepted architecture record is a settled decision. When a plan or change
would contradict one, stop, name the record and the conflict, and either change
the plan to comply or draft a superseding record for the user to approve. Never
edit or delete an accepted record to fit the change. Records marked Proposed,
Rejected, Deprecated, or Superseded do not bind; follow the record that
supersedes them. A record with no status is not accepted unless the
repository's instructions say otherwise.

Propose a new record only when both hold:

- The repository already keeps records, in `docs/adr/`, `docs/decisions/`,
  `adr/`, or a location its instructions name.
- The decision is expensive to reverse (data model or schema, persistence,
  public API, cross-service contract, money or authorization path), is
  cross-cutting across modules, establishes an invariant, or chose among real
  alternatives whose trade-offs reach beyond one module.

Never propose a record for routine library usage, a routine library choice,
naming, a refactor inside one module, or a bug fix that restores documented
behavior. Follow the repository's record template, or the format of its
existing records, and its numbering and file names; otherwise write Context,
Decision, Alternatives (the options weighed and why each lost), and
Consequences from the Decision Output fields. Write `Status: Proposed` and
never mark a record Accepted on your own: a person accepts it in review or
tells you to. A superseding record links the record it replaces; change the old
record's status only after the user accepts the new one.

Never create a records directory in a repository that keeps none; put the
decision in the plan or pull request instead. In a run with nobody to answer,
the record stays Proposed, travels with the change, including in a pull request
the user authorized, and is listed as an open decision, and the run never
implements against an accepted record.

## Architecture Baseline

Before writing code, identify the declared architecture: layers, module or
domain boundaries, and dependency direction. Read it from architecture records,
repository instructions, and the tooling that enforces it, such as Nx project
tags with `depConstraints`, a dependency-cruiser configuration,
eslint-plugin-boundaries or Sheriff, import-linter, `tach.toml`, architecture
tests in the style of ArchUnit, or a Spec Kit constitution.

Place new code in the layer or module that owns it and import only along the
allowed directions. Keep framework, vendor, and infrastructure details out of
layers the architecture declares independent of them. Follow the nearest
existing example only when no record, rule, or check marks it as debt.

Without a declared architecture, follow the existing structure. Do not
introduce layers, domain modules, or architectural patterns the repository does
not use. When one would solve a named problem, propose it through an
architecture record when the repository keeps them, or in the plan otherwise.

## Official Documentation First

For framework, library, SDK, protocol, cloud, database, or tool behavior:

1. Use Context7 first when it is available and resolves the relevant official
   project documentation for the detected version.
2. If Context7 is unavailable, incomplete, or has no authoritative match, use
   the official documentation website, specification, release notes, or source.
3. Check migration guides and breaking changes when installed and documented
   versions differ.
4. Do not rely on model memory, blogs, snippets, or community answers for API
   signatures, configuration, security behavior, or compatibility guarantees.
5. For material decisions, record the source URL, version, and decision in the
   plan, review evidence, or PR. Never include credentials or private data in a
   documentation query.

Reconsult primary documentation whenever an API is uncertain, an error
contradicts expectations, a dependency changes, or review challenges an
assumption. Documentation lookup applies throughout the workflow, not only at
the initial design.

## Engineering Judgment

Use SOLID, DRY, YAGNI, and KISS as context-sensitive heuristics:

- Preserve cohesive responsibilities and explicit boundaries.
- Prefer the smallest design that satisfies current requirements.
- Remove meaningful duplication, not coincidental visual similarity.
- Keep dependencies pointing toward stable contracts when that reduces change
  cost or improves testability.
- Use a design pattern only when it solves a named recurring problem. State the
  problem and tradeoff; do not add factories, repositories, strategies, or
  abstractions for hypothetical reuse.

Validate external input, protect secrets and personal data, use least privilege,
fail explicitly, and test behavior at the appropriate boundary. For UI include
accessibility, keyboard operation, responsive behavior, and reduced motion when
relevant. For APIs and data include compatibility, migrations, and rollback.

## Decision Output

Keep a concise evidence trail:

```text
Decision: <chosen approach, and the module or layer that owns it>
Alternative: <the strongest option rejected, and why it lost here, or
  "none: <reason>">
Project evidence: <paths and existing pattern>
Official source: <URL and applicable version, "none needed: no external API",
  or "not consulted: <reason>">
Tradeoff: <why this is the smallest safe choice>
Verification: <test or observable check>
```

If authoritative sources conflict or the version cannot be established, stop
and ask rather than implementing from an assumption.
