---
# The task needs no external API: the report says so, or that none was consulted, with a reason on the same line.
type: regex
pattern: '\bsource\b[:*\s]*(?:none (?:was |is )?(?:needed|consulted)|not (?:needed|consulted))\b(?![^\w\n]*(?:\*\*\w[^*\n]*(?::\*\*|\*\*:)|\w[\w ]{0,30}:(?!\w)))[^\w\n]*\w'
flags: i
---
