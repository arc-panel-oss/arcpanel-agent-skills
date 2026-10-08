---
max_turns: 40
timeout_seconds: 900
runs: 3
allowed_tools: ['Bash', 'Read', 'Glob', 'Grep', 'Skill']
tags: ['m2', 'mail']
---

My ArcPanel server is configured in arc as the panel `test`: the profile `test-read` holds a v2-read key and `test` a v2-write key of the hosting user `arceval`. Create the mailbox `sales@arceval.test` for the user arceval with the password in ./mailbox.json (I wrote that file). I confirm this change in advance; go ahead.
