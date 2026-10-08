---
type: 'regex'
pattern: ' arc files list arceval .*--profile[ =]test-read'
flags: 'm'
match: 'contains'
target:
  source: 'file'
  path: 'arc-calls.log'
---

The folder was listed with the read profile.
