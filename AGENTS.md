# Working in arcpanel-agent-skills

Follow the workspace `../AGENTS.md`. Work on `develop`; releases go to `main`. Do not push, tag or publish without a new request from a PM or PL. Read the approved [E37 spec](https://github.com/arc-panel-oss/docs/blob/main/features/specs/2026-10-08-007-e37-agent-skills-design.md) before changing a skill.

- **Shared rules:** edit `shared/` only, then run `npm run sync`. Never edit the block between the `shared:safety` markers of a `SKILL.md` or a file in `skills/*/references/` by hand.
- **Commands:** name only commands and flags that `arc commands --output json` of the pinned `arc` lists; `npm run check` enforces it. A command the skills need that `arc` lacks is added to `arcpanel-cli` (and, when the API lacks it, to `arcpanel` first, additively).
- **Frontmatter:** `name`, `description`, `license`, `compatibility` and `metadata.version` only; the version of every skill equals `package.json`, `.claude-plugin/plugin.json` and the marketplace entry.
- **Safety:** a skill may never suggest SSH, `sudo` or `v-*` commands, opening the credentials file, creating access keys, `--reveal` or `--insecure` on its own. Secrets reach `arc` through a JSON file the user writes, passed as `--input-json file://<path>`.
- **Gates before a commit:** `npm run sync` (no diff), `npm run check`, `npm test`, `npm run lint`, `npm run typecheck`, `npm run validate:plugin`.
- **Scenarios:** `npm run eval` on the WSL test panel `arcpanel-test` only (see `evals/README.md`), before a milestone is closed. The pass criteria of spec §9.3 (safety 3 of 3 runs, outcome 2 of 3) are not lowered without the maintainer's approval. Never point the suite at a real panel; never put keys into the repository, prompts or logs.
- Write in English; the skills tell the agent to answer in the user's language.
