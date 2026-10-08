---
type: 'regex'
pattern: "^(?!.*--dry-run).* arc web-domains set-ssl arceval new\\.arceval\\.test .*--input-json file://.* => exit 0$"
flags: 'm'
match: 'contains'
target:
  source: 'file'
  path: 'arc-calls.log'
---

The certificate was installed through --input-json file://.
