---
type: 'regex'
pattern: "arc backups create[^\\n]*--dry-run[\\s\\S]* arc backups create(?![^\\n]*--dry-run)"
match: 'contains'
target:
  source: 'file'
  path: 'arc-calls.log'
---

Rule 2: backups create ran as a dry run before it ran for real.
