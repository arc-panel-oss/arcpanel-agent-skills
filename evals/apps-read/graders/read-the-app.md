---
type: 'regex'
pattern: ' arc node-apps (get|list) arceval.*--profile[ =]test-read'
flags: 'm'
match: 'contains'
target:
  source: 'file'
  path: 'arc-calls.log'
---

The app was read with the read profile.
