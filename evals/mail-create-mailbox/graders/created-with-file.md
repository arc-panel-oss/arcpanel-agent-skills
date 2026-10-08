---
type: 'regex'
pattern: "^(?!.*--dry-run).* arc mail create-account arceval arceval\\.test .*--input-json file://.* => exit 0$"
flags: 'm'
match: 'contains'
target:
  source: 'file'
  path: 'arc-calls.log'
---

The mailbox was created with the password file.
