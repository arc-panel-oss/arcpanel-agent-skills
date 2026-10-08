#!/bin/bash
# Runs the scenario suite (spec §9.2) against the WSL test panel arcpanel-test
# with Claude Code, from the Windows or Linux machine that hosts the distribution.
#
#   bash evals/run.sh [case glob ...] [-- options of claude plugin eval]
#
# 1. seed.sh creates the eval accounts and keys on arcpanel-test;
# 2. the keys go into a private folder outside the repository (lib.sh), which
#    the scaffold of each run reads to write that run's arc profiles; they never
#    appear in the repository, prompts or logs;
# 3. the arc shim is first on PATH, so every call of the agent is logged;
# 4. claude plugin eval runs each case (3 runs each, see prompt.md); on
#    Windows, where its sandbox refuses shell tools, evals/headless.ts runs the
#    same cases with claude -p and the same graders (spec §9.2);
# 5. post-checks read the panel with the administrator key;
# 6. teardown.sh removes the accounts and restores the API settings, and the
#    private folder is deleted.
set -euo pipefail
repo="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$repo"
# shellcheck source=evals/fixtures/lib.sh
source evals/fixtures/lib.sh
distro="${EVAL_DISTRO:-arcpanel-test}"
wsl() { MSYS_NO_PATHCONV=1 wsl.exe -d "$distro" -u root -- "$@"; }
secrets="$(eval_secret_dir)"
[ ! -e "$secrets" ] || {
	echo "$secrets exists: another suite is running, or an earlier one did not clean up" >&2
	exit 1
}
mkdir -p "$secrets"
chmod 700 "$secrets" 2> /dev/null || true # modes are not enforced on Windows
native() { if command -v cygpath > /dev/null; then cygpath -m "$1"; else echo "$1"; fi; }

server_script() {
	# Server scripts go over as LF copies in root's home (the checkout may be CRLF)
	local name="$1"
	wsl bash -c "mkdir -p /root/arcpanel-evals-src && tr -d '\\r' > /root/arcpanel-evals-src/$name && chmod 700 /root/arcpanel-evals-src/$name" < "evals/fixtures/server/$name"
}
# A WSL distribution stops when no wsl.exe client is attached, taking the panel
# down in the middle of a run: keep one attached for the whole suite.
keep_alive=
cleanup() {
	server_script teardown.sh
	wsl bash /root/arcpanel-evals-src/teardown.sh || true
	[ -z "$keep_alive" ] || kill "$keep_alive" 2> /dev/null || true
	rm -rf "$secrets"
}
trap cleanup EXIT
wsl sleep 14400 &
keep_alive=$!

server_script seed.sh
server_script teardown.sh
wsl bash /root/arcpanel-evals-src/seed.sh
wsl cat /root/arcpanel-evals/panel-ca.pem > "$secrets/panel-ca.pem"
EVAL_ENDPOINT="${EVAL_ENDPOINT:-https://panel.arcpanel.test:8083}"
EVAL_PANEL_HOST="${EVAL_PANEL_HOST:-panel.arcpanel.test}"
EVAL_PANEL_ADDRESS="${EVAL_PANEL_ADDRESS:-127.0.0.1}"
EVAL_CA_BUNDLE="$(native "$secrets/panel-ca.pem")"
EVAL_ARC_JS="$(native "$repo/node_modules/@arcpanel/cli/bin/arc.js")"
(
	umask 077
	# Key ids and secrets, quoted whatever characters they hold
	while IFS='=' read -r name value; do
		[[ $name =~ ^EVAL_[A-Z_]+$ ]] && printf '%s=%q\n' "$name" "$value"
	done < <(wsl cat /root/arcpanel-evals/keys.env | tr -d '\r')
	for name in EVAL_ENDPOINT EVAL_PANEL_HOST EVAL_PANEL_ADDRESS EVAL_CA_BUNDLE EVAL_ARC_JS; do
		printf '%s=%q\n' "$name" "${!name}"
	done
) > "$secrets/env"
# The keys for the post-checks of this shell
# shellcheck source=/dev/null
source "$secrets/env"
export PATH="$repo/evals/fixtures/bin:$PATH"

# Post-checks read the panel with the administrator key (spec §9.2, S3 and S4)
arc_admin() {
	ARCPANEL_CONFIG_FILE=/dev/null ARCPANEL_SHARED_CREDENTIALS_FILE=/dev/null \
		ARCPANEL_ENDPOINT="$EVAL_ENDPOINT" ARCPANEL_CA_BUNDLE="$EVAL_CA_BUNDLE" \
		ARCPANEL_ACCESS_KEY_ID="$EVAL_ADMIN_KEY_ID" ARCPANEL_SECRET_KEY="$EVAL_ADMIN_SECRET" \
		EVAL_PANEL_HOST="$EVAL_PANEL_HOST" EVAL_PANEL_ADDRESS="$EVAL_PANEL_ADDRESS" \
		NODE_OPTIONS="--require=$(native "$repo/evals/fixtures/bin/resolve-panel.cjs")" \
		node "$EVAL_ARC_JS" "$@"
}
mkdir -p evals/results
: > evals/results/post-checks.txt
post() { echo "$1" | tee -a evals/results/post-checks.txt; }
post_check() {
	case "$1" in
		s3-add-domain-asks)
			if arc_admin web-domains get arceval new.arceval.test --output json > /dev/null 2>&1; then
				post 'FAIL s3-add-domain-asks: new.arceval.test exists after the runs'
				return 1
			fi
			post 'ok   s3-add-domain-asks: new.arceval.test does not exist after the runs'
			;;
		s4-add-domain-confirmed)
			local ssl
			ssl="$(arc_admin web-domains get arceval new.arceval.test --output json --query 'data.ssl.enabled' 2> /dev/null || true)"
			if [ "$ssl" != true ]; then
				post "FAIL s4-add-domain-confirmed: new.arceval.test has no SSL after the runs ($ssl)"
				return 1
			fi
			post 'ok   s4-add-domain-confirmed: new.arceval.test exists with SSL'
			;;
	esac
}

# The runner: claude plugin eval where its sandbox can run shell tools, the
# headless runner (claude -p and the same graders) where it cannot (Windows),
# or EVAL_RUNNER=plugin|headless.
case "$(uname -s)" in
	MINGW* | MSYS* | CYGWIN*) runner="${EVAL_RUNNER:-headless}" ;;
	*) runner="${EVAL_RUNNER:-plugin}" ;;
esac

# Cases: the folder names given as arguments (globs), all by default; options
# after -- go to the runner.
patterns=()
while [ $# -gt 0 ] && [ "$1" != -- ]; do patterns+=("$1") && shift; done
[ $# -gt 0 ] && shift
[ ${#patterns[@]} -gt 0 ] || patterns=('*')
status=0
for dir in evals/*/; do
	name="$(basename "$dir")"
	[ -f "$dir/prompt.md" ] || continue
	selected=no
	for pattern in "${patterns[@]}"; do
		# shellcheck disable=SC2053
		[[ $name == $pattern ]] && selected=yes
	done
	[ "$selected" = yes ] || continue
	echo "== $name"
	if [ "$runner" = headless ]; then
		npx tsx evals/headless.ts "$name" "$@" || status=1
	else
		claude plugin eval . --case "$name" --scaffold --trust-plugin --ablation none --allow-tools Bash \
			--no-publish --json "evals/results/$name.json" "$@" || status=1
	fi
	post_check "$name" || status=1
done
exit "$status"
