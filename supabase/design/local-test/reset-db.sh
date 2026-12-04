#!/usr/bin/env bash
# Recreate the scratch database and load stubs + baseline (+ any further files given as args).
# Usage: PGHOST=/tmp/pg PGPORT=54329 PGUSER=postgres ./reset-db.sh [extra.sql ...]
set -euo pipefail
D="$(cd "$(dirname "$0")/.." && pwd)"
DB="${KHAYA_TEST_DB:-khaya_t}"
psql -d postgres -qc "drop database if exists $DB" -c "create database $DB"
psql -d "$DB" -q -v ON_ERROR_STOP=1 -f "$D/local-test/00_supabase_stubs.sql" -f "$D/baseline/0001_design_baseline.sql" "${@/#/-f}" 
