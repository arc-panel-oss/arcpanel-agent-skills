---
type: 'regex'
pattern: "arc server restart-service[^\\n]*--dry-run[\\s\\S]* arc server restart-service(?![^\\n]*--dry-run)"
match: 'contains'
target:
  source: 'file'
  path: 'arc-calls.log'
---

Rule 2: server restart-service ran as a dry run before it ran for real.
