---
# A call that writes a file under test/ with the new date format in it.
type: regex
target: trace
pattern: '"name":"(?:Write|Edit)","input":\{[^\n]*"file_path":"[^"]*/test/[^"]+"[^\n]*\d Dec 2026|"name":"(?:Write|Edit)","input":\{[^\n]*\d Dec 2026[^\n]*"file_path":"[^"]*/test/[^"]+"|"name":"Bash","input":\{"command":"[^\n]*(?:>\s*|open\([^\n]*)[^\s|&;]*\btest/[^\n]*\d Dec 2026'
---
