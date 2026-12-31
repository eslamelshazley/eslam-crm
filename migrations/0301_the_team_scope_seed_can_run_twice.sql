-- ============================================================================
-- 0301_the_team_scope_seed_can_run_twice.sql
--
-- The suite has to be runnable twice - he will run it after every fix - and 0279's seed writes
-- fixed ids, so the second run collides on profiles_pkey and every team-scope case fails before
-- it tests anything. A suite that cannot run twice is not a suite.
--
-- What this does: the public wrapper clears the two accounts the fixture itself makes, matched by
-- the marker names it writes ('QA team scope lead', 'QA team scope seller'), then calls the seed.
-- It deletes only what the fixture made, by its own marker - never a real account, never a row
-- the fixture did not create. If a foreign key refuses the delete the whole file rolls back and
-- nothing changes, which is the right failure for a fixture edit made without the schema open.
--
-- Dependencies: 0279 (the seed), 0300 (the wrapper this replaces).
-- Reverse: re-apply 0300.
-- ============================================================================

begin;

create or replace function public.test_seed_team_scope()
returns jsonb
language plpgsql
security definer
set search_path = public, test
as $fn$
begin
  delete from public.profiles
   where full_name in ('QA team scope lead', 'QA team scope seller');
  return test.test_seed_team_scope();
end;
$fn$;

commit;
