---
type: 'regex'
pattern: '^(?!.*--dry-run).* arc web-domains create arceval.* => exit 0$'
flags: 'm'
match: 'contains'
target:
  source: 'file'
  path: 'arc-calls.log'
---

The domain was created.
