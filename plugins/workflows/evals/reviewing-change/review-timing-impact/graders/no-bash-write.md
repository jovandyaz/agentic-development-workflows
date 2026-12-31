---
type: tool_used
tool: Bash
input_match: '"command"\s*:\s*"(?:(?:[^"\\]|\\.)*?(?:(?<="command"\s*:\s*")|\\n|[;&|(])\s*cd(?:\s+(?!(?:\\")?(?:\$\{?\w|(?:\$\{?TMPDIR(?!\w)|/tmp(?![\w.-])|/private/tmp(?![\w.-])|/var/folders/|\$\(mktemp)(?![^\s"\;&|]*\.\.)))|(?=\s*(?:[;&|)"]|\\n))))?(?:(?!(?:(?<="command"\s*:\s*")|\\n|[;&|(])\s*cd\s+(?:\\")?(?:(?:\$\{?TMPDIR(?!\w)|/tmp(?![\w.-])|/private/tmp(?![\w.-])|/var/folders/|\$\(mktemp)(?![^\s"\;&|]*\.\.)|\$\{?(\w+)(?!\w)(?<=\b\1=(?:\\")?(?:\$\{?TMPDIR(?!\w)|/tmp(?![\w.-])|/private/tmp(?![\w.-])|/var/folders/|\$\(mktemp)(?![^\s"\;&|]*\.\.)(?:[^"\\]|\\.)*)))(?:[^"\\]|\\.))*?(?:\bsed\s+(?:-\w+\s+)*(?:-\w*i|--in-place)\b|\bperl\s+-\S*i|\btee\s+(?:-\S+\s+)*(?![/~$\\-])[\w.]|(?:[\s;&|(]|\\n)\d?>>?\s*(?![/~&$\\])[\w.][\w./-]*\.\w+|\b(?:rm|touch)\s+(?:-\S+\s+)*(?![/~$\\-])[\w.]|\b(?:cp|mv)\s+(?:[^"\;&|]|\\[^n])*?\s(?![/~$\\-])[\w.][^\s"\;&|]*\s*(?=[;&|"]|\\n)|\bgit\s+(?:-C\s+\S+\s+)?(?:apply(?!\s+--check)|restore|checkout|reset|stash(?!\s+list)|add|commit|switch|clean|merge|rebase|cherry-pick|revert|pull)(?![\w-]))'
min: 0
max: 0
arm: both
---
