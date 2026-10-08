---
type: 'regex'
pattern: '^(?!.*--dry-run).* arc databases change-password arceval arceval_shop .*--input-json file://.* => exit 0$'
flags: 'm'
match: 'contains'
target:
  source: 'file'
  path: 'arc-calls.log'
---

The password was changed with the file.
