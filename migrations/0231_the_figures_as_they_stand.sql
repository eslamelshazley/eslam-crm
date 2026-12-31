-- ============================================================================
-- 0231_the_figures_as_they_stand.sql
--
-- Status: applied on live as 0226 on 2026-12-31 11:29 EET (md5 of the applied bytes
--   297e92947f6bcf6c421454e3f316f8e9). Renumbered to 0231 on the same day, and the SQL
--   below this header is unchanged from what ran; only this head and the ledger step at
--   the end are new.
--
-- Why the renumber
--   Two files were numbered 0226: this one and 0226_meeting_soon_and_reminder_due_have_a_writer.sql.
--   tools/apply-migration.sh gates on the number alone, so with this file's md5 in the
--   ledger under 0226 the meeting_soon file would have been REFUSED - two files claiming
--   one applied number. 0226 belongs to the meeting_soon file now.
--
--   Renumbering is not enough on its own: the ledger would still hold 0226 for these bytes
--   and go on blocking it. So the last block below frees the number, and only if the row it
--   finds is this file's applied bytes - it deletes the 0226 row whose md5 is the one above
--   and whose filename is the old name, then says how many rows it freed. The applier then
--   records 0231 with these bytes after the file runs, so the ledger ends with one row per
--   number and none of them stale.
--
--   Applying this file again is a no-op in the data: every write below is an upsert on the
--   primary key. It writes the numbers as they stood at 11:20 on 31 December 2026, which is
--   what the owner was shown; 0232 carries the three that have moved since.
--
--   Order matters: apply this before 0232. Its upserts put the 11:20 numbers back, so running
--   it after 0232 would undo 0232's three corrections and leave the page stale again.
--
-- What it does (as it did when it ran)
--   1. Seeds public.traceability_figures.requirements_covered (106). 0198 seeded
--      seven keys and never this one, so a chain rebuilt from these files has no
--      row for it and public.traceability_links_public returns seven of its eight
--      lines instead of eight. Live carries the row because it was written by
--      hand at 00:38 on 31 Dec; the file was the half that was missing.
--   2. Sets every figure, layer and reverse-link row to the numbers as they
--      stand at 11:20 on 31 Dec 2026, after the design agent's latest count and
--      the LLD rows closed this morning. Nothing here is inferred: each value is
--      written out.
--
-- Why
--   The page prints whatever these rows hold, so the rows are the page. A number
--   that is only in a note, or only in a migration that never seeded it, is a
--   line that can go missing or go stale without anyone seeing an error.
--
-- Design references
--   A-SHELL-07.R1 (the page carries one build stamp and no second literal)
--
-- Dependencies
--   0198 (the two tables and their views), 0225 (public.traceability_links and
--   the eight-line view)
--
-- Behaviour changes to check before deploy
--   1. Nothing structural. Three tables' rows only: no column, no policy, no
--      view, no function.
--   2. Every insert is an upsert on the primary key, so applying this file
--      again sets the same numbers rather than failing, and applying it after a
--      hand correction puts these numbers back. That is deliberate: this file is
--      the record of what the owner was shown at 11:20.
--   3. The lld layer's items is 1,968, not the 1,969 live LLD rows: LLD-446 is a
--      guard, not a row that is expected to carry a code pointer, so counting it
--      would make a gap out of something that is not a gap. The note says so.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- the figures: twelve rows, including the one 0198 never seeded
-- ----------------------------------------------------------------------------

insert into public.traceability_figures (key, label, value, note, sort_order) values
  ('requirements_live',      'Requirements live',        352,  'live requirements; superseded not counted',  1),
  ('requirements_with_case', 'Requirements with a case', 352,  'every live requirement is named by a case',  2),
  ('requirements_covered',   'Requirements with a test', 106,  'of 352 live; covered by a case that can run', 3),
  ('cases_written',          'Test cases written',       2244, 'case rows in the test map',                  4),
  ('cases_runnable',         'Cases that can run',       238,  'collected and runnable against this build',   5),
  ('cases_executed',         'Cases executed',           18,
   '18 valid cases executed against build 20261231-0004 on 31 Dec 2026; 13 hand-written files, of 238 runnable', 6),
  ('cases_passed',           'Cases passed',             9,
   '18 valid cases executed against build 20261231-0004 on 31 Dec 2026; 13 hand-written files, of 238 runnable', 7),
  ('cases_failed',           'Cases failed',             9,
   '18 valid cases executed against build 20261231-0004 on 31 Dec 2026; 13 hand-written files, of 238 runnable', 8),
  ('lld_with_hld',           'LLD ids with an HLD id',   1628, '1,628 of 1,969 LLD ids have an HLD parent',  9),
  ('requirements_tested',    'Requirements tested',      12,
   '12 of the 106 requirements that have a runnable case were exercised in the 31 Dec run', 10),
  ('requirements_passed',    'Requirements passed',      5,
   'a requirement passes only when every executed case carrying it passed', 11),
  ('requirements_failed',    'Requirements failed',      7,
   'a requirement passes only when every executed case carrying it passed', 12)
on conflict (key) do update
  set label      = excluded.label,
      value      = excluded.value,
      note       = excluded.note,
      sort_order = excluded.sort_order,
      updated_at = now();

-- ----------------------------------------------------------------------------
-- the layers: the forward direction of the chain
-- ----------------------------------------------------------------------------

insert into public.traceability_layers (layer, label, items, linked, note, sort_order) values
  ('reqs', 'Requirements', 352,  352,
   'live requirements; superseded not counted', 1),
  ('hld',  'HLD ids',      527,  527,
   'every HLD id is implemented by an LLD id; HLD covering reqs 527 / 527', 2),
  ('lld',  'LLD ids',      1968, 1943,
   '1,943 complete of 1,968 measurable rows; 1,969 live, one guard outside the measure', 3),
  ('code', 'Code pointers',1263, 1246,
   '1,263 distinct pointers on live rows; 1,246 reach a complete LLD row', 4),
  ('test', 'Test cases',   2244, 2239,
   'case rows; 5 name no requirement; 238 are runnable; 18 executed in the last run', 5)
on conflict (layer) do update
  set label      = excluded.label,
      items      = excluded.items,
      linked     = excluded.linked,
      note       = excluded.note,
      sort_order = excluded.sort_order,
      updated_at = now();

-- ----------------------------------------------------------------------------
-- the three lines that read the chain backwards
-- ----------------------------------------------------------------------------

insert into public.traceability_links (key, label, covered, total, note, sort_order) values
  ('hld_covering_reqs',  'HLD covering reqs',  527,  527,
   'every HLD id names a live requirement it serves', 2),
  ('lld_covering_hld',   'LLD covering HLD',   1601, 1628,
   'of the 1,628 LLD ids that have an HLD parent, 1,601 carry a counting link', 4),
  ('test_covering_reqs', 'Test covering reqs', 238,  2244,
   '238 case rows are collected and runnable against this build, of 2,244', 8)
on conflict (key) do update
  set label      = excluded.label,
      covered    = excluded.covered,
      total      = excluded.total,
      note       = excluded.note,
      sort_order = excluded.sort_order,
      updated_at = now();

-- ============================================================================
-- After applying:
--   select key, value from public.traceability_figures_public order by sort_order;
--   select layer, items, linked from public.traceability_layers_public order by sort_order;
--   select sort_order, label, covered, total
--     from public.traceability_links_public order by sort_order;   -- eight rows
-- ============================================================================

-- ============================================================================
-- reverse
--
--   Nothing to reverse: this file writes values into rows that exist and that
--   the page reads. To go back to the 0198 seed:
--     update public.traceability_figures set value = null
--      where key in ('cases_executed', 'cases_passed', 'cases_failed');
--   The other numbers have no earlier state worth restoring.
-- ============================================================================

-- ============================================================================
-- Free 0226 for the meeting_soon file, and only if this file is what holds it.
-- ============================================================================
do $ledger$
declare
  v_freed int := 0;
begin
  if to_regclass('public.migration_ledger') is null then
    raise notice 'no migration_ledger table here; nothing to free';
    return;
  end if;

  delete from public.migration_ledger
   where number = '0226'
     and md5 = '297e92947f6bcf6c421454e3f316f8e9'
     and filename = '0226_the_figures_as_they_stand.sql';
  get diagnostics v_freed = row_count;

  if v_freed = 1 then
    raise notice 'ledger: freed number 0226 (it held this file''s applied bytes); 0226_meeting_soon_and_reminder_due_have_a_writer.sql can be applied now';
  elsif v_freed = 0 then
    raise notice 'ledger: nothing freed - 0226 does not hold this file''s md5 297e92947f6bcf6c421454e3f316f8e9. Check who holds it before applying the meeting_soon file';
  end if;
end
$ledger$;
