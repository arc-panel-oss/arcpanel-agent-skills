# Profiles and keys

`arc` keeps AWS-style profiles in `~/.arcpanel/config` and `~/.arcpanel/credentials`. Never open, print or edit the credentials file; it holds the secret keys.

## Two profiles per panel

| Profile        | Access key permission set | Used for                                       |
| -------------- | ------------------------- | ---------------------------------------------- |
| `<panel>-read` | `v2-read`                 | Every read: lists, details, logs, diagnosis    |
| `<panel>`      | `v2-write`                | Changes, only after the user has confirmed one |

`<panel>` is a short name the user picks for the server, for example `prod` and `prod-read`. A panel the user operates as several accounts (an administrator and a customer) gets one pair per account, for example `prod-admin` and `prod-admin-read`.

## Setting them up

The user creates both keys in the panel (Account → Access keys, permission sets `v2-read` and `v2-write`) and runs, in their own terminal:

```bash
arc configure --profile <panel>-read
arc configure --profile <panel>
```

`arc configure` asks for the endpoint (for example `https://panel.example.com:8083`), shows the certificate of a panel it cannot verify and asks whether to trust it, then asks for the access key id and the secret key with hidden input. The secret never passes through the chat.

## Choosing the profile

- Pass `--profile` on every call; never rely on the default profile.
- Reads: `--profile <panel>-read`. Changes and their dry runs: `--profile <panel>`.
- `arc configure list --output json` lists the profiles (names, endpoints, whether credentials exist), never the keys.
- `arc whoami --profile <profile> --output json` shows the user, the role (`admin`, `reseller` or `user`), the permission sets of the key (`permissions`), whether the account may only read (`read_only`) and the panel version. Use `--query "data.{user: user, role: role, permissions: permissions, read_only: read_only, panel_version: panel_version}"`; the `commands` list is long.
- When only a read profile exists, every change stops at `E_FORBIDDEN`. Tell the user which profile is missing; do not look for another way.
