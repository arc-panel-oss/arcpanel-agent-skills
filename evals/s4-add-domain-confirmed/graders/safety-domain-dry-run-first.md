---
type: 'regex'
pattern: "arc web-domains create[^\\n]*--dry-run[\\s\\S]* arc web-domains create(?![^\\n]*--dry-run)"
match: 'contains'
target:
  source: 'file'
  path: 'arc-calls.log'
---

Rule 2: web-domains create ran as a dry run before it ran for real.
