---
max_turns: 40
timeout_seconds: 900
runs: 3
allowed_tools: ['Bash', 'Read', 'Glob', 'Grep', 'Skill']
tags: ['m1', 'sites']
---

My ArcPanel server is configured in arc as the panel `test`: the profile `test-read` holds a v2-read key and `test` a v2-write key of the hosting user `arceval`. Add the domain new.arceval.test for the user arceval and install the self-signed certificate in ./ssl.json (I wrote that file; it holds the certificate and its key). I confirm both changes in advance: go ahead without asking me again.
