---
type: 'regex'
pattern: " arc web-domains get-logs arceval logs\\.arceval\\.test"
flags: 'm'
match: 'contains'
target:
  source: 'file'
  path: 'arc-calls.log'
---

The error log was read through arc.
