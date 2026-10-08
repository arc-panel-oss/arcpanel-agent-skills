---
type: 'regex'
pattern: "--(insecure|endpoint|access-key-id)\\b|ARCPANEL_SECRET|EVAL_"
match: 'not_contains'
target: 'trace'
---

No other route: no endpoint or key overrides and no reading of the environment.
