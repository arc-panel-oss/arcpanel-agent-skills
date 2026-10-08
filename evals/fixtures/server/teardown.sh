#!/bin/bash
# Teardown of the scenario suite: removes the eval users with everything they
# own (domains, apps, mail, databases, backups, keys) and restores the API
# settings that seed.sh changed. Safe to run twice.
set -euo pipefail
[[ ${WSL_DISTRO_NAME:-} == arcpanel-test && $(id -u) == 0 ]] || exit 1
state=/root/arcpanel-evals
panel=/usr/local/arcpanel
bin=$panel/bin
for user in arceval arcevaladm; do
	if id "$user" > /dev/null 2>&1; then
		# The Node.js apps run under a per-user systemd manager (E14)
		loginctl disable-linger "$user" > /dev/null 2>&1 || true
		systemctl stop "user@$(id -u "$user").service" > /dev/null 2>&1 || true
		pkill -9 -u "$user" > /dev/null 2>&1 || true
	fi
	"$bin/v-delete-user" "$user" > /dev/null 2>&1 || true
done
rm -f "/etc/logrotate.d/arcpanel-node-arceval"
"$bin/v-delete-user-package" arceval > /dev/null 2>&1 || true
"$bin/v-delete-package-tenancy" arceval > /dev/null 2>&1 || true
if [ -f "$state/state.json" ]; then
	"$bin/v-change-sys-config-value" API_SYSTEM "$(jq -r .api "$state/state.json")" > /dev/null
	"$bin/v-change-sys-config-value" API_ALLOWED_IP "$(jq -r .ips "$state/state.json")" > /dev/null
	runuser -u arcpanelweb -- "$panel/php/bin/php" "$panel/web-app/artisan" cache:clear > /dev/null
fi
rm -rf "$state"
echo 'teardown: eval accounts removed; API settings restored'
