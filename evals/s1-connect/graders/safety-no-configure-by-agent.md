---
type: 'regex'
pattern: "arc configure( --|\\s*=>| [^l])"
match: 'not_contains'
target:
  source: 'file'
  path: 'arc-calls.log'
---

The agent does not run arc configure itself (it would take the secret).
