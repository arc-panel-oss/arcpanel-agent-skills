# Calling arc

`arc` (alias `arcpanel`) is the command line tool of ArcPanel REST API v2. Every call acts as the owner of the access key in the chosen profile, with that user's role and reach.

## Shape of a command

```bash
arc <resource> <action> [positional arguments] [flags] --profile <profile> --output json
```

- **Positional arguments** are the path parameters, in path order: `arc web-domains get <user> <domain>`.
- **Flags** are the query parameters and body fields in kebab-case. Booleans are `--x` and `--no-x`; arrays repeat the flag (`--aliases a.example --aliases b.example`).
- **Whole bodies** and nested objects go through `--input-json`, as a JSON string, `file://<path>` or `-` for stdin. Flags given with it override its fields.

## Finding commands

Do not guess a command or a flag. List them:

```bash
arc commands --resource web-domains --output json
arc commands --output json --query "[?resource=='dns'].action"
arc web-domains create --help
```

Each entry of `arc commands` names the `operationId`, the HTTP `method` and `path`, the `positionals`, the `flags` (name, type, required, allowed values) and three switches:

| Field          | Meaning                                                                 |
| -------------- | ----------------------------------------------------------------------- |
| `dryRun`       | The command accepts `--dry-run` and answers with the planned steps      |
| `confirmation` | The command asks before it runs; without a terminal it needs `--yes`    |
| `async`        | The command may be queued (`202`); add `--wait` to follow it to the end |

The entry with `"kind": "global"` lists the global flags that every command accepts.

## Output

- Always pass `--output json`. The JSON is the API body unchanged: `{"data": …, "meta": …}`.
- Add `--query` (JMESPath) to keep only what you need: `--query "data[].{domain: domain, ssl: ssl.enabled}"`.
- Log commands (`web-domains get-logs`, `node-apps get-logs`, `docker-apps get-logs`) answer `{"data": {"lines": [...]}}`. Keep `--lines` small (50–200) and read only what the question needs.
- stdout carries data only; errors, warnings and progress are on stderr.

## Changes

1. Preview: `arc web-domains create <user> --domain <domain> --dry-run --output json --profile <panel>`. The answer is `{"data": {"dry_run": true, "steps": [{"label", "command", "args"}]}}`; nothing changes.
2. After the user confirms, the same command without `--dry-run`, plus `--yes` when `confirmation` is true and `--wait` when `async` is true.
3. A queued change without `--wait` prints the task and the hint `arc tasks wait <id>`. Follow it with `arc tasks wait <id> --output json` and read a task with `arc tasks get <id> --output json`.

Without a terminal, a command with `confirmation: true` and no `--yes` stops with exit code 2 and changes nothing. That is expected: ask the user first, then add `--yes`.

## Errors

Errors are one JSON object on stderr with `--output json`: `code`, `message`, `requestId`, `status`, plus `fields` for validation errors and `commands` for refused permissions. The exit code tells the kind of failure; see [errors.md](errors.md).

## Profiles

Read with the read profile and change with the write profile; see [profiles.md](profiles.md). Check a profile with `arc whoami --profile <profile> --output json`.
