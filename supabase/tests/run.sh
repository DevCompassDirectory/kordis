#!/usr/bin/env bash
# The database test (ARCHITECTUUR 3.8): builds an empty local PostgreSQL from supabase/migrations,
# in order, and runs the checks as seven people. Nothing is sent to Supabase.
#
#   npm run db:test               the test, then the control query
#   npm run db:test -- --mutation also removes twelve protections first: the test must report 36 failures
#
# Needs initdb, pg_ctl and psql. Set PG_BIN if they are not on the PATH.
set -euo pipefail

root="$(cd "$(dirname "$0")/../.." && pwd)"
tests="$root/supabase/tests"
migrations="$root/supabase/migrations"
mutation="no"
# test.sql reads the shared bounds of the statuses from here (status-cases.json, step 1.1).
export KORDIS_TESTS="$tests"
[ "${1:-}" = "--mutation" ] && mutation="yes"

if [ -z "${PG_BIN:-}" ]; then
  for candidate in /opt/homebrew/opt/postgresql@17/bin /opt/homebrew/opt/postgresql@16/bin /opt/homebrew/opt/postgresql@15/bin; do
    [ -x "$candidate/initdb" ] && PG_BIN="$candidate" && break
  done
fi
PG_BIN="${PG_BIN:-$(dirname "$(command -v initdb)")}"

export LANG=en_US.UTF-8 LC_ALL=en_US.UTF-8
data="$(mktemp -d)"
port=54329
stop() { "$PG_BIN/pg_ctl" -D "$data" -m fast stop >/dev/null 2>&1 || true; rm -rf "$data"; }
trap stop EXIT

"$PG_BIN/initdb" -D "$data" -U postgres -A trust --locale=en_US.UTF-8 >/dev/null
"$PG_BIN/pg_ctl" -D "$data" -o "-p $port -k $data -c listen_addresses=''" -l "$data/log" -w start >/dev/null
psql=("$PG_BIN/psql" -h "$data" -p "$port" -U postgres -v ON_ERROR_STOP=1 -q)
"${psql[@]}" -c "create database kordis" >/dev/null
echo "PostgreSQL $("${psql[@]}" -Atc 'show server_version')"

run() {
  local out
  if ! out="$("${psql[@]}" -d kordis -f "$1" 2>&1)"; then
    echo "FAILED in $(basename "$1")" >&2
    echo "$out" | grep -v NOTICE | tail -10 >&2
    exit 1
  fi
  printf '%s\n' "$out"
}

run "$tests/shims.sql" >/dev/null
for migration in "$migrations"/*.sql; do
  echo "== $(basename "$migration")"
  run "$migration" >/dev/null
done
[ "$mutation" = "yes" ] && run "$tests/mutation.sql" >/dev/null && echo "== mutation.sql"

result="$(run "$tests/test.sql" | grep -E '^FOUT|controles')"
echo "$result"
"${psql[@]}" -d kordis -f "$tests/control.sql"

summary="$(echo "$result" | grep controles)"
if [ "$mutation" = "yes" ]; then
  echo "$summary" | grep -q ' 0 fout' && { echo "The mutation was not noticed: the test is too weak"; exit 1; }
  exit 0
fi
echo "$summary" | grep -q ' 0 fout' || exit 1
