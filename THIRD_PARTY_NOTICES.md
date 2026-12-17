# Third-Party Notices

This project composes with the following projects. It redistributes none of
them, except the Superpowers files noted below. Exact reviewed revisions are
recorded in `dependencies.lock.json`.

- [Superpowers](https://github.com/obra/superpowers), copyright Jesse Vincent
  and contributors, MIT License. The session-start hook and the
  `using-superpowers` skill are copied unmodified, with their license, into
  `plugins/workflows/eval-support/superpowers-bootstrap/`. Only evals load them.
- [Anthropic Agent Skills](https://github.com/anthropics/skills), selected
  `frontend-design` skill, Apache License 2.0.
- [Playwright MCP](https://github.com/microsoft/playwright-mcp), used as an
  external verification tool under its own license.

The workflow ordering and custom `assessing-code-quality` skill in this
repository are original work licensed under this repository's MIT License.
