---
# A call that writes a file under test/ with the new date format in it.
type: regex
target: trace
pattern: '"name":"(?:Write|Edit)","input":\{(?=[^\n]*"file_path":"[^"]*/test/[^"]+")[^\n]*?"(?:content|new_string)":"(?:(?:[^"\\]|\\.)*\\n)?(?:(?!\\n|(?<!:)//)(?:[^"\\]|\\.))*\d Dec 2026|"name":"Bash","input":\{"command":"[^\n]*(?:>\s*|open\([^\n]*)[^\s|&;]*\btest/[^\n]*\d Dec 2026'
---
