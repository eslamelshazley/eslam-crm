-- ============================================================================
-- 0299_the_oracle_rows_carry_their_workers_marker.sql
--
-- Why this file exists: the suite is about to run more than one worker at a time, and both
-- workers call the same seed and the same reset. test_reset_oracle_rows deletes every oracle row
-- it can name, so the first worker to finish would delete the rows the second is still asserting
-- against - a green that turns red for a reason that has nothing to do with the product, and the
-- worst kind of failure to read from a report.
--
-- What it does: both functions take p_worker, defaulting to 'main', and every oracle row carries
-- that worker in the marker it is already matched by. The reset deletes only the rows whose marker
-- is its own worker's. A single-worker run passes nothing and behaves exactly as before.
--
-- The marker lives in a text column with no constraint (the message on ops_faults, the name on
-- the other tables), because 0295-0297 already taught what happens when a fixture writes a value
-- a check constraint refuses.
--
-- Dependencies: 0288 (both functions), 0297 (the kind literal).
-- Reverse: the same replacement backwards, dropping p_worker.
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
  d := replace(d, 'a fault the oracle can read', 'a fault the oracle can read #' || ''' || v_worker || ''');
  execute d;
end $$;

commit;
