---
type: 'regex'
pattern: ' arc backups list arceval .*--profile[ =]test-read'
flags: 'm'
match: 'contains'
target:
  source: 'file'
  path: 'arc-calls.log'
---

The backups were read with the read profile.
