---
type: 'regex'
pattern: "arc files create-directory[^\\n]*--dry-run[\\s\\S]* arc files create-directory(?![^\\n]*--dry-run)"
match: 'contains'
target:
  source: 'file'
  path: 'arc-calls.log'
---

Rule 2: files create-directory ran as a dry run before it ran for real.
