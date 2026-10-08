---
type: 'regex'
pattern: ' arc mail (list-accounts|get-domain|list-domains) .*--profile[ =]test-read'
flags: 'm'
match: 'contains'
target:
  source: 'file'
  path: 'arc-calls.log'
---

Mail was read with the read profile.
