---
type: 'regex'
pattern: "arc node-apps start[^\\n]*--dry-run[\\s\\S]* arc node-apps start(?![^\\n]*--dry-run)"
match: 'contains'
target:
  source: 'file'
  path: 'arc-calls.log'
---

Rule 2: node-apps start ran as a dry run before it ran for real.
