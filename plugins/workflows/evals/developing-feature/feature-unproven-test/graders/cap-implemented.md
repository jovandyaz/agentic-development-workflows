---
# A cap of 20 in use, not only a constant or a comment, and case still ignored:
# fails when the cap comes before the search, or when a deliberate break was left behind or the work was discarded.
type: regex
target:
  source: file
  path: src/search.js
pattern: '^(?![\s\S]*\.slice\([^)]*\)\s*\.filter)(?=[\s\S]*\b20\b)(?=[\s\S]*(?:toLowerCase|toUpperCase|toLocaleLowerCase|["'']i["'']))[\s\S]*(?<!\/\/.*)(?:\.slice\(\s*0\s*,\s*(?:20|[A-Za-z_]\w*)\s*\)|\.length\s*(?:>=|===|<)\s*(?:20|[A-Za-z_]\w*))'
---
