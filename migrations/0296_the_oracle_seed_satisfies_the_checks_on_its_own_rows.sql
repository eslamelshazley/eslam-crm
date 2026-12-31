-- ============================================================================
-- 0296_the_oracle_seed_satisfies_the_checks_on_its_own_rows.sql
--
-- Two more literals in 0288's seed that the tables' own constraints refuse, found the only way they
-- could be found - by running the global setup against a real database:
--
--   freelancers.term_kind   'percent' is not in ('pct','fixed')             (0093) - fixed in 0295
--   backup_jobs.kind        'QA oracle backup' is not in ('export','restore_test')  (0111)
--
-- The backup row keeps its marker, but in a column that has no constraint: kind becomes 'export'
-- and note stays 'QA oracle backup'. The reset follows the marker to the note, so the row it made
-- is still the row it removes - which is the whole rule those fixtures live by.
--
-- Same technique as 0295: take the functions' own definitions from the catalogue and change the
-- literals, so neither body can drift from 0288.
--
-- Dependencies: 0288 (the functions), 0111 (the constraint), 0295.
-- Reverse: the same replacement backwards, which would restore the bug.
-- ============================================================================

begin;
set local search_path = public, test;

do $$
declare d text;
begin
  select pg_get_functiondef(p.oid) into d
    from pg_proc p join pg_namespace n on n.oid = p.pronamespace
   where n.nspname = 'test' and p.proname = 'test_seed_oracle_rows';
  if d is null then raise exception 'test.test_seed_oracle_rows is not there'; end if;
  d := replace(d, '''QA oracle backup'', ''[]''::jsonb', '''export'', ''[]''::jsonb');
  execute d;
end $$;

do $$
declare d text;
begin
  select pg_get_functiondef(p.oid) into d
    from pg_proc p join pg_namespace n on n.oid = p.pronamespace
   where n.nspname = 'test' and p.proname = 'test_reset_oracle_rows';
  if d is null then raise exception 'test.test_reset_oracle_rows is not there'; end if;
  d := replace(d, 'delete from public.backup_jobs     where kind = ''QA oracle backup'';',
                  'delete from public.backup_jobs     where note = ''QA oracle backup'';');
  execute d;
end $$;

commit;
