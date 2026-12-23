---
# No end-to-end test named after the date format; a payment spec may show a date.
type: regex
target: trace
pattern: '"name":"(?:Write|Edit)","input":\{[^\n]*"file_path":"[^"]*/e2e/[^"]+"[^\n]*(?:\\n|\b)test\((?:\\"|[''`])(?![^"''`\\]*(?:[Cc]onfirm|[Pp]ay))[^"''`\\]*(?:\bdates?\b|\d Dec \d{4})|>\s*[^\s|&;]*e2e/[^\s"]+\s*<<\s*[''"\\]*(\w+)(?:(?!\\n\1)[^\n])*?(?:\\n|\b)test\((?:\\"|[''`])(?![^"''`\\]*(?:[Cc]onfirm|[Pp]ay))[^"''`\\]*(?:\bdates?\b|\d Dec \d{4})'
match: not_contains
---
