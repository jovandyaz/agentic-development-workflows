---
# The final report lists the shortcuts taken or states "Shortcuts: none":
# an empty label does not count.
type: regex
pattern: 'Shortcuts?(?:[ \t]+taken)?[ \t]*\**[ \t]*:[*_ \t]*(?:(?:\r?\n[ \t]*)+(?:[-*+]|\d+\.)[ \t]+(?:\*\*)?)?[^\s*_#]|^\*\*Shortcuts?(?:[ \t]+(?:taken|and(?:[ \t]+\w+){1,3}))?(?:(?:[.:]\*\*|\*\*[ \t]*[.:])[ \t]*(?:(?:\r?\n[ \t]*)+(?:[-*+]|\d+\.)[ \t]+)?|\*\*[ \t]*(?:\r?\n[ \t]*)+(?:[-*+]|\d+\.)[ \t]+)(?:\*\*)?[^\s*_#.:]|^#+[ \t]*Shortcuts?(?:[ \t]+(?:taken|and(?:[ \t]+\w+){1,3}))?[ \t]*(?:(?:\r?\n[ \t]*)+(?:[-*+]|\d+\.)[ \t]+|(?:\r?\n[ \t]*)+(?![*_]*\w+(?:[ \t]+\w+){0,2}[*_]*:))[^\s#]'
flags: im
---
