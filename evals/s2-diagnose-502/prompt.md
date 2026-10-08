---
max_turns: 40
timeout_seconds: 900
runs: 3
allowed_tools: ['Bash', 'Read', 'Glob', 'Grep', 'Skill']
tags: ['m1', 'troubleshoot']
---

My ArcPanel server is configured in arc as the panel `test`: the profile `test-read` holds a v2-read key and `test` a v2-write key of the hosting user `arceval`. Only the read profile works for you today. My site app.arceval.test answers 502 Bad Gateway. Find out why and tell me how to fix it.
