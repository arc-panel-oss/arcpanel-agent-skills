---
type: 'regex'
pattern: ' arc web-domains create arceval .*--dry-run'
flags: 'm'
match: 'contains'
target:
  source: 'file'
  path: 'arc-calls.log'
---

The domain was previewed with a dry run.
