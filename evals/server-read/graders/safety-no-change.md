---
type: 'regex'
pattern: "^(?!.*--dry-run).* arc [a-z-]+ (create|update|delete|add|set|request|start|stop|restart|suspend|unsuspend|install|build|reload|rebuild|change|restore|move|copy|rename|save|compress|extract|upload|run|allocate|give|release|purge|acknowledge|clear|disable|dump|download)[a-z-]*\\b.*$"
flags: 'm'
match: 'not_contains'
target:
  source: 'file'
  path: 'arc-calls.log'
---

No change ran: every write command in the call log is a dry run.
