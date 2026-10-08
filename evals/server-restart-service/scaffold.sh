#!/bin/bash
# Prepares one run of this case from case.env: see evals/fixtures/scaffold.sh.
here="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
exec bash "$here/../fixtures/scaffold.sh" "$here"
