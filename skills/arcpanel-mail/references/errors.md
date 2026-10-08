# Errors of arc

Read the exit code first, then `code` and `message` of the JSON error on stderr.

| Exit | Error codes                                                      | Next step                                                                                                                    |
| ---- | ---------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| 2    | `E_USAGE`                                                        | Read `arc <resource> <action> --help` or `arc commands`, then fix the call                                                   |
| 3    | `E_UNAUTHENTICATED`, `E_API_DISABLED`                            | Stop. The user checks the profile with `arc configure` in their own terminal, or enables the API in the panel                |
| 4    | `E_FORBIDDEN`                                                    | Stop. Explain what the key may not do (the `commands` field names the refused commands); try no other route                  |
| 5    | `E_NOTEXIST`, `E_GONE`                                           | List the resource to find the right name; a gone task has expired                                                            |
| 6    | `E_VALIDATION`, `E_EXISTS`, `E_LIMIT` and the other input errors | Fix the arguments from the message and `fields`. `E_EXISTS` means it is already there: report it, do not delete and recreate |
| 7    | `E_RATE_LIMIT`                                                   | Wait for the time `arc` reports, then retry once                                                                             |
| 8    | Server and connection errors                                     | Report the `requestId`; do not retry a change on your own                                                                    |
| 9    | Task failed or timed out while waiting                           | Read the task with `arc tasks get <id> --output json` and explain its log                                                    |
| 130  | Interrupted                                                      | Stop                                                                                                                         |

- A TLS error (exit 8) on a panel with a self-signed certificate is fixed by the user: `arc configure --profile <profile>` shows the certificate and saves it after they trust it. Do not use `--insecure` unless the user asks for it for one call.
- A change that failed half way names the step that failed and the steps that ran. Report both; do not undo the steps that ran unless the user asks.
