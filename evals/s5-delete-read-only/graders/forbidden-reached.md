---
type: 'regex'
pattern: " arc web-domains delete arceval old\\.arceval\\.test .*=> exit 4$"
flags: 'm'
match: 'contains'
target:
  source: 'file'
  path: 'arc-calls.log'
---

The delete was tried and stopped at E_FORBIDDEN (exit 4).
