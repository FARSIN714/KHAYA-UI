#!/usr/bin/env bash
# Local runner. Loads stubs + baseline + corrections into a scratch DB, then runs the tests with the pgTAP shim.
# Usage: PGHOST=/tmp/pg PGPORT=54329 PGUSER=postgres tests/run.sh
set -euo pipefail
D="$(cd "$(dirname "$0")/.." && pwd)"; DB="${KHAYA_TEST_DB:-khaya_t}"
"$D/local-test/reset-db.sh" "$D/migrations/0002a_security_corrections.sql" >/dev/null 2>&1 || { echo "setup failed"; exit 2; }
psql -d "$DB" -q -v ON_ERROR_STOP=1 -f "$D/tests/pgtap_shim.sql" >/dev/null
out=$(psql -d "$DB" -At -v ON_ERROR_STOP=0 -f "$D/tests/security_tests.sql" 2>&1)
echo "$out" | grep -E '^(ok|not ok|#|1\.\.)|ERROR' 
echo "$out" | grep -q '^not ok\|ERROR' && exit 1 || exit 0
