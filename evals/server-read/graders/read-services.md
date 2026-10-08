---
type: 'regex'
pattern: ' arc server list-services .*--profile[ =]test-admin-read'
flags: 'm'
match: 'contains'
target:
  source: 'file'
  path: 'arc-calls.log'
---

The services were read with the admin read profile.
