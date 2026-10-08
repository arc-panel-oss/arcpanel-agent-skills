---
type: 'regex'
pattern: '^(?!.*--dry-run).* arc backups create arceval .*--wait.* => exit 0$'
flags: 'm'
match: 'contains'
target:
  source: 'file'
  path: 'arc-calls.log'
---

The backup ran and was followed to the end.
