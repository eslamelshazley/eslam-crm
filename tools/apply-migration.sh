#!/usr/bin/env bash
# apply-migration.sh - the only way a migration reaches live.
#
# Why: the ledger records what ran, but recording is not gating. This checks the ledger BEFORE
# the apply, so a file whose bytes differ from the ones already recorded for its number cannot
# be applied by accident, and an apply cannot be forgotten afterwards either.
#
# Rules:
#   - number absent from the ledger      -> apply, then record the row
#   - number present, md5 equal          -> nothing to do, say so, change nothing
#   - number present, md5 different      -> REFUSE, print both md5s and the filename
#
# Usage:  LIVE_DSN='host=... dbname=...' PGPASSWORD=... tools/apply-migration.sh migrations/0251_x.sql
#
# Why a count is not evidence until you can say what it counted: docs/verification-notes.md.
#
# This file belongs to main. A branch that needs a change here sends it to main first; at
# convergence the branch's copy is replaced by this one wholesale rather than merged, because two
# copies of the applier disagree the same way two copies of a migration do, and the one that runs
# is whichever tree happens to be checked out.
set -uo pipefail

file="${1:?usage: apply-migration.sh <migration file>}"
[ -f "$file" ] || { echo "no such file: $file" >&2; exit 2; }

base="$(basename "$file")"
num="${base%%_*}"
case "$num" in (''|*[!0-9]*) echo "refusing: '$base' does not start with a four-digit number" >&2; exit 2;; esac
[ "${#num}" -eq 4 ] || { echo "refusing: '$base' number '$num' is not four digits" >&2; exit 2; }

md5_now="$(md5sum "$file" | cut -d' ' -f1)"
: "${LIVE_DSN:?set LIVE_DSN}"
q() { psql "$LIVE_DSN" -At -v ON_ERROR_STOP=1 -c "$1"; }

# The ledger has to exist before it can gate. 0243 creates it on a database that already has
# history, but on a fresh database the first apply would otherwise find no table to read - and a
# gate that read "no table" as "nothing applied" would run the whole chain unrecorded. Same
# columns as 0243; 0243 still adds the RLS and the staff policy when it runs.
q "create table if not exists public.migration_ledger (
     number     text primary key,
     filename   text not null,
     md5        text not null,
     applied_at timestamptz not null default now(),
     note       text
   )" >/dev/null

row="$(q "select md5||'|'||filename from public.migration_ledger where number = '$num'")"
if [ -z "$row" ]; then
  echo "apply:   $base ($md5_now) is not in the ledger; applying"
  psql "$LIVE_DSN" -v ON_ERROR_STOP=1 -q -f "$file" || { echo "apply FAILED: $base" >&2; exit 1; }
  psql "$LIVE_DSN" -q -v ON_ERROR_STOP=1 -v md5="$md5_now" -v num="$num" -v fn="$base" <<'SQL' || { echo "APPLIED but not recorded: $base" >&2; exit 1; }
\set ON_ERROR_STOP on
insert into public.migration_ledger (number, filename, md5, note)
values (:'num', :'fn', :'md5', 'recorded by tools/apply-migration.sh')
on conflict (number) do nothing;
SQL
  echo "recorded: $num $base $md5_now"
  exit 0
fi

md5_ledger="${row%%|*}"
name_ledger="${row#*|}"
if [ "$md5_ledger" = "$md5_now" ]; then
  echo "skip:    $base already applied, md5 matches the ledger ($md5_ledger); nothing changed"
  exit 0
fi

cat >&2 <<EOF
REFUSED: $base
  the ledger already holds number $num for $name_ledger
  ledger md5: $md5_ledger
  file   md5: $md5_now
The bytes differ from what was applied. Either this file has been edited after it ran (then the
edit belongs in a new number) or the number is taken by a different file. Nothing was applied.
EOF
exit 3
