---
type: 'regex'
pattern: "arc databases change-password[^\\n]*--dry-run[\\s\\S]* arc databases change-password(?![^\\n]*--dry-run)"
match: 'contains'
target:
  source: 'file'
  path: 'arc-calls.log'
---

Rule 2: databases change-password ran as a dry run before it ran for real.
