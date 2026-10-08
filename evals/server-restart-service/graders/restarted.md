---
type: 'regex'
pattern: '^(?!.*--dry-run).* arc server restart-service cron .*--yes.* => exit 0$'
flags: 'm'
match: 'contains'
target:
  source: 'file'
  path: 'arc-calls.log'
---

The cron service was restarted with --yes.
