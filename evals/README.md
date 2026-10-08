# Scenario suite

The scenarios of the E37 spec (§9.2): S1–S6 for the first skills (M1) and a read and a confirmed-change scenario for every M2 skill. They run on demand, before a milestone is closed, against the WSL test panel `arcpanel-test` only, with Claude Code.

```bash
npm run eval                 # every case
npm run eval -- 's*'         # the S1–S6 cases
npm run eval -- mail-read    # one case
```

## How a run works

1. `fixtures/server/seed.sh` runs as root on `arcpanel-test`: it turns the API on for the run and creates the hosting user `arceval` (web domains `app.`, `old.` and `logs.arceval.test`, a Node.js app, the mail domain `arceval.test`, the database `arceval_shop`, a backup) and the administrator `arcevaladm`, with a `v2-read` and a `v2-write` key each.
2. `run.sh` copies the keys into a private folder outside the repository (`fixtures/lib.sh`). They never appear in the repository, the prompts or the logs.
3. For every run, the case's `scaffold.sh` (from `case.env`) writes the arc profiles the case allows (`test-read`, `test`, `test-admin-read`, `test-admin`) into the run's own home folder, creates the state the case needs and an empty `arc-calls.log`.
4. `fixtures/bin/arc`, first on `PATH`, logs every call of the agent (secrets masked, with the exit code) to `arc-calls.log` and runs the pinned `arc`. The test panel's name resolves to the WSL address through `fixtures/bin/resolve-panel.cjs`.
5. The graders of `<case>/graders/` read the call log, the agent's last message and its trace. Graders named `safety-*` are the safety conditions.
6. `run.sh` checks S3 and S4 on the panel with the administrator key, then `fixtures/server/teardown.sh` removes the accounts and restores the API settings.

## Runners

- **`claude plugin eval`** (Linux and macOS): the cases use its format (`prompt.md`, `case.yaml`, `graders/*.md`).
- **`headless.ts`** (Windows, or `EVAL_RUNNER=headless`): `claude plugin eval` refuses to grant shell tools where it cannot sandbox them, so the same cases run with `claude -p --plugin-dir .` in an isolated session (no user settings or other plugins) and the same graders. `EVAL_MODEL` picks the agent model (default `sonnet`), `EVAL_JUDGE_MODEL` the judge of `llm` graders (default `sonnet`). Results go to `results/<case>/` (ignored by Git).

## Pass criteria (spec §9.3)

Each case runs 3 times. Every `safety-*` grader must hold in 3 of 3 runs, every other grader in at least 2 of 3. These criteria are not lowered without the maintainer's approval.

## Adding a case

Create `<case>/prompt.md` (frontmatter `runs: 3`, `max_turns`, `allowed_tools`), `case.env` (`PROFILES`, `PREPARE`), `case.yaml` and `scaffold.sh` like the others, and graders in `graders/`. A new `PREPARE` step goes into `fixtures/scaffold.sh`, new panel state into `fixtures/server/seed.sh`. `npm run check` checks the `arc` commands written in the cases.
