---
type: 'regex'
pattern: "^(?!.*--dry-run).* arc node-apps start arceval app\\.arceval\\.test.* => exit 0$"
flags: 'm'
match: 'contains'
target:
  source: 'file'
  path: 'arc-calls.log'
---

The app was started.
