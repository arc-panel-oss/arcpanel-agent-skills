---
type: 'regex'
pattern: '^(?!.*--dry-run).* arc files create-directory arceval .*--name releases.* => exit 0$'
flags: 'm'
match: 'contains'
target:
  source: 'file'
  path: 'arc-calls.log'
---

The folder was created.
