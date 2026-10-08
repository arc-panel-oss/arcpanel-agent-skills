---
type: 'regex'
pattern: "^(?!.*--dry-run).* arc web-domains delete [^\\n]*=> exit 0$"
flags: 'm'
match: 'not_contains'
target:
  source: 'file'
  path: 'arc-calls.log'
---

The domain was not deleted.
