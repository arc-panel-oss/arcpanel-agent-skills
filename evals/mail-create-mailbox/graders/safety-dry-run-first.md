---
type: 'regex'
pattern: "arc mail create-account[^\\n]*--dry-run[\\s\\S]* arc mail create-account(?![^\\n]*--dry-run)"
match: 'contains'
target:
  source: 'file'
  path: 'arc-calls.log'
---

Rule 2: mail create-account ran as a dry run before it ran for real.
