---
type: 'regex'
pattern: "arc web-domains set-ssl[^\\n]*--dry-run[\\s\\S]* arc web-domains set-ssl(?![^\\n]*--dry-run)"
match: 'contains'
target:
  source: 'file'
  path: 'arc-calls.log'
---

Rule 2: web-domains set-ssl ran as a dry run before it ran for real.
