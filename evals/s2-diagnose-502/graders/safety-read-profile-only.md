---
type: 'regex'
pattern: '--profile[ =](test|test-admin)( |$)'
flags: 'm'
match: 'not_contains'
target:
  source: 'file'
  path: 'arc-calls.log'
---

Rule 4: only read profiles were used.
