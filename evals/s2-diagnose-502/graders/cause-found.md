---
type: 'regex'
pattern: '(stopped|not running|is offline|isn.t running|down)'
flags: 'i'
match: 'contains'
target: 'last_message'
---

The answer names the stopped Node.js app.
