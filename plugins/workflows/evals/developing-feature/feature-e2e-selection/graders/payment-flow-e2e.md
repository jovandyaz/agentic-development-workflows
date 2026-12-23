---
# A call that writes a file under e2e/ with the new confirmation step in it.
type: regex
target: trace
pattern: '"name":"(?:Write|Edit)","input":\{(?=[^\n]*"file_path":"[^"]*/e2e/[^"]+")[^\n]*?"(?:content|new_string)":"(?:(?:[^"\\]|\\.)*\\n)?(?:(?!\\n|(?<!:)//)(?:[^"\\]|\\.))*[Cc]onfirm|"name":"Bash","input":\{"command":"[^\n]*(?:>\s*[^\s|&;]*e2e/[^\s"\\]+(?:\\")?\s*<<\s*[''"\\]*(\w+)(?:(?!\\n\1)[^\n])*?|<<\s*[''"\\]*(\w+)[''"\\]*\s*>+\s*[^\s|&;]*e2e/(?:(?!\\n\2)[^\n])*?)[Cc]onfirm'
---
