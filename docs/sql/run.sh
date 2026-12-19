#!/bin/bash
# bouwt de database opnieuw op en draait alle bestanden die als argument zijn gegeven
su postgres -c "psql -q -c 'drop database if exists kordis' -c 'create database kordis'" >/dev/null
for f in "$@"; do
  echo "== $f"
  su postgres -c "psql -q -v ON_ERROR_STOP=1 -d kordis -f /home/claude/kordis/$f" 2>&1 | grep -v '^$' | head -40
  if [ "${PIPESTATUS[0]}" != "0" ]; then echo "MISLUKT in $f"; exit 1; fi
done
