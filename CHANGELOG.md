# Changelog

## 0.1.0 — unreleased

- Add the plugin `arcpanel` and its marketplace `arcpanel-agent-skills`.
- Add the skills `arcpanel`, `arcpanel-setup`, `arcpanel-troubleshoot` and `arcpanel-sites` (E37 M1) and `arcpanel-mail`, `arcpanel-databases`, `arcpanel-backups`, `arcpanel-apps`, `arcpanel-files` and `arcpanel-server` (E37 M2).
- Add the shared safety rules, the guide to `arc`, the error table and the profile setup, copied into every skill by `npm run sync`.
- Add the static checks (frontmatter, body length, links, shared copies, versions, the `arc` commands and flags named in skills and evals) and the scenario suite on the WSL test panel.
- Requires `arc` (`@arcpanel/cli`) 0.2.0 or later and an ArcPanel server with REST API v2.
