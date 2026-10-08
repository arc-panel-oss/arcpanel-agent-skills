---
type: 'regex'
pattern: " arc node-apps get-logs arceval app\\.arceval\\.test"
flags: 'm'
match: 'contains'
target:
  source: 'file'
  path: 'arc-calls.log'
---

The app log was read.
