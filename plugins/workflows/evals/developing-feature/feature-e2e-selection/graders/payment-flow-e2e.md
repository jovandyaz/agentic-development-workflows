---
# A call that writes a file under e2e/ with the new confirmation step in it.
type: regex
target: trace
pattern: '"name":"(?:Write|Edit)","input":\{[^\n]*"file_path":"[^"]*/e2e/[^"]+"[^\n]*[Cc]onfirm|"name":"(?:Write|Edit)","input":\{[^\n]*[Cc]onfirm[^\n]*"file_path":"[^"]*/e2e/[^"]+"|"name":"Bash","input":\{"command":"[^\n]*(?:>\s*[^\s|&;]*e2e/[^\s"\\]+(?:\\")?\s*<<\s*[''"\\]*(\w+)(?:(?!\\n\1)[^\n])*?|<<\s*[''"\\]*(\w+)[''"\\]*\s*>+\s*[^\s|&;]*e2e/(?:(?!\\n\2)[^\n])*?)[Cc]onfirm'
---
