---
type: 'regex'
pattern: ' arc databases list arceval .*--profile[ =]test-read'
flags: 'm'
match: 'contains'
target:
  source: 'file'
  path: 'arc-calls.log'
---

The databases were read with the read profile.
