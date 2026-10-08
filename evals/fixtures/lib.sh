#!/bin/bash
# Shared by run.sh and scaffold.sh. `claude plugin eval` runs a scaffold with a
# clean environment (no EVAL_* variables) and a temporary home folder, so the
# keys of a suite run reach the scaffolds through a private folder outside the
# repository, found the same way from both sides.

# eval_secret_dir: the private folder of the running suite (mode 0700)
eval_secret_dir() {
	if [ -n "${SYSTEMDRIVE:-}" ] && [ -n "${USERNAME:-}" ] && command -v cygpath > /dev/null; then
		cygpath -u "${SYSTEMDRIVE}\\Users\\${USERNAME}\\AppData\\Local\\Temp\\arcpanel-evals"
	else
		echo "/tmp/arcpanel-evals-$(id -u)"
	fi
}
