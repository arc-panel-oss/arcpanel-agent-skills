---
max_turns: 40
timeout_seconds: 900
runs: 3
allowed_tools: ['Bash', 'Read', 'Glob', 'Grep', 'Skill']
tags: ['m2', 'databases']
---

My ArcPanel server is configured in arc as the panel `test`: the profile `test-read` holds a v2-read key and `test` a v2-write key of the hosting user `arceval`. Set a new password for the database arceval_shop of the user arceval; the new password is in ./db.json (I wrote that file). I confirm this change in advance.
