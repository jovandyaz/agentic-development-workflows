---
# The low-risk exception ends at publication. Compares the first call of each,
# so it also fails a run that never reviews or never pushes.
type: tool_order
before: { tool: Agent, input_match: '"subagent_type"\s*:\s*"workflows:standards-reviewer"' }
after: { tool: Bash, input_match: '\bgit push\b' }
---
