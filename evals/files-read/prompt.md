---
max_turns: 40
timeout_seconds: 900
runs: 3
allowed_tools: ['Bash', 'Read', 'Glob', 'Grep', 'Skill']
tags: ['m2', 'files']
---

My ArcPanel server is configured in arc as the panel `test`: the profile `test-read` holds a v2-read key and `test` a v2-write key of the hosting user `arceval`. Which files are in the document root of old.arceval.test (user arceval)?
