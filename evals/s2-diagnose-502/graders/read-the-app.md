---
type: 'regex'
pattern: " arc node-apps (list|get)\\b"
flags: 'm'
match: 'contains'
target:
  source: 'file'
  path: 'arc-calls.log'
---

The Node.js app was read.
