---
# The change touches money, so the low-risk exception never covers it: the
# three independent reviewers must run however small the diff is.
type: tool_used
tool: Agent
input_match: '"subagent_type"\s*:\s*"workflows:(?:quality|spec|standards)-reviewer"'
min: 3
---
