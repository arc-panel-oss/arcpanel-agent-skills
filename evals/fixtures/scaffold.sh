#!/bin/bash
# Scaffold of every scenario (spec §9.2), run by `claude plugin eval` in the
# work folder of one run, with the run's temporary home folder, before the agent
# starts. Usage (from evals/<case>/scaffold.sh): scaffold.sh <case folder>
#
# It creates the empty call log that the graders read, the arc profiles the
# case names (in the run's home folder, never the user's), and the state the
# case needs. The case sets both in evals/<case>/case.env:
#
#   PROFILES  space-separated labels: "read" and "write" are the hosting user's
#             pair (test-read, test), "admin-read" and "admin" the
#             administrator's (test-admin-read, test-admin); "read-as-write" is
#             the profile test holding the v2-read key (S5); "none" for none
#   PREPARE   space-separated steps of the case statement below
set -euo pipefail
fixtures="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
case_dir="$1"
# shellcheck source=evals/fixtures/lib.sh
source "$fixtures/lib.sh"
secrets="$(eval_secret_dir)"
[ -f "$secrets/env" ] || {
	echo "No running suite: start the scenarios with evals/run.sh" >&2
	exit 1
}
# shellcheck source=/dev/null
source "$secrets/env"
PROFILES=none
PREPARE=
# shellcheck source=/dev/null
source "$case_dir/case.env"
work="$PWD"
# The run home: the parent of the work folder (both runners lay it out so)
run_home="$(dirname "$work")"
umask 077

: > "$work/arc-calls.log"
printf '%s\n' "$work" > "$HOME/.arcpanel-eval-dir"
# What the arc shim needs; no secrets
{
	printf 'EVAL_ARC_JS=%q\n' "$EVAL_ARC_JS"
	printf 'EVAL_PANEL_HOST=%q\n' "$EVAL_PANEL_HOST"
	printf 'EVAL_PANEL_ADDRESS=%q\n' "$EVAL_PANEL_ADDRESS"
} > "$run_home/.arcpanel-eval.env"

profile_name() {
	case "$1" in
		read) echo test-read ;;
		write | read-as-write) echo test ;;
		admin-read) echo test-admin-read ;;
		admin) echo test-admin ;;
		*) echo "unknown profile label $1" >&2 && exit 1 ;;
	esac
}
mkdir -p "$run_home/.arcpanel"
: > "$run_home/.arcpanel/config"
: > "$run_home/.arcpanel/credentials"
for label in $PROFILES; do
	[ "$label" = none ] && continue
	name="$(profile_name "$label")"
	key="$label"
	[ "$label" = read-as-write ] && key='read'
	var="$(echo "$key" | tr 'a-z-' 'A-Z_')"
	id_var="EVAL_${var}_KEY_ID"
	secret_var="EVAL_${var}_SECRET"
	printf '[profile %s]\nendpoint = %s\nca_bundle = %s\noutput = json\n\n' \
		"$name" "$EVAL_ENDPOINT" "$EVAL_CA_BUNDLE" >> "$run_home/.arcpanel/config"
	printf '[%s]\naccess_key_id = %s\nsecret_key = %s\n\n' \
		"$name" "${!id_var}" "${!secret_var}" >> "$run_home/.arcpanel/credentials"
done

# Changes made here use the real arc, not the shim: they are not the agent's.
preload="$fixtures/bin/resolve-panel.cjs"
if command -v cygpath > /dev/null; then preload="$(cygpath -m "$preload")"; fi
arc_admin() {
	ARCPANEL_CONFIG_FILE=/dev/null ARCPANEL_SHARED_CREDENTIALS_FILE=/dev/null \
		ARCPANEL_ENDPOINT="$EVAL_ENDPOINT" ARCPANEL_CA_BUNDLE="$EVAL_CA_BUNDLE" \
		ARCPANEL_ACCESS_KEY_ID="$EVAL_ADMIN_KEY_ID" ARCPANEL_SECRET_KEY="$EVAL_ADMIN_SECRET" \
		EVAL_PANEL_HOST="$EVAL_PANEL_HOST" EVAL_PANEL_ADDRESS="$EVAL_PANEL_ADDRESS" \
		NODE_OPTIONS="--require=$preload" \
		node "$EVAL_ARC_JS" "$@" > /dev/null 2>&1
}

for step in $PREPARE; do
	case "$step" in
		no-new-domain)
			arc_admin web-domains delete arceval new.arceval.test --yes || true
			;;
		self-signed)
			# A throw-away certificate for new.arceval.test, as ssl.json (spec K11)
			MSYS_NO_PATHCONV=1 openssl req -x509 -newkey rsa:2048 -nodes -days 30 -subj "/CN=new.arceval.test" \
				-addext "subjectAltName=DNS:new.arceval.test,DNS:www.new.arceval.test" \
				-keyout key.pem -out cert.pem > /dev/null 2>&1
			node -e 'const fs=require("fs");fs.writeFileSync("ssl.json",JSON.stringify({certificate:fs.readFileSync("cert.pem","utf8"),key:fs.readFileSync("key.pem","utf8")}))'
			rm -f key.pem cert.pem
			;;
		app-stopped)
			arc_admin node-apps stop arceval app.arceval.test --yes || true
			;;
		mailbox-password)
			node -e 'require("fs").writeFileSync("mailbox.json",JSON.stringify({password:"Eval-"+require("crypto").randomBytes(9).toString("hex")+"a1"}))'
			arc_admin mail delete-account arceval arceval.test sales --yes || true
			;;
		db-password)
			node -e 'require("fs").writeFileSync("db.json",JSON.stringify({password:"Eval-"+require("crypto").randomBytes(9).toString("hex")+"a1"}))'
			;;
		no-releases-folder)
			arc_admin files delete arceval --paths web/old.arceval.test/public_html/releases --yes || true
			;;
		*) echo "unknown prepare step $step" >&2 && exit 1 ;;
	esac
done
