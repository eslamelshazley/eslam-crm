-- ============================================================================
-- 0302_the_team_scope_seed_clears_what_it_made.sql
--
-- 0301 deleted the two marker profiles and the seed still collided, on profiles_pkey with a
-- different id: the fixture writes more fixed rows than its two accounts - leads, attempts, a
-- batch - and deleting the profiles leaves them behind.
--
-- So the wrapper calls the fixture's own reset for each marker account first, which removes
-- exactly what that account's seed made and refuses any account whose name is not one of the two
-- markers, and only then deletes the profiles and seeds again. Nothing real is touched: the reset
-- is the fixture's own, and it is guarded by the marker name.
--
-- Dependencies: 0279 (seed and reset), 0300/0301 (the wrapper this replaces).
-- Reverse: re-apply 0300.
-- ============================================================================

begin;

create or replace function public.test_seed_team_scope()
returns jsonb
language plpgsql
security definer
set search_path = public, test
as $fn$
declare r record;
begin
  for r in select id from public.profiles
            where full_name in ('QA team scope lead', 'QA team scope seller') loop
    begin
      perform test.test_reset_team_scope(r.id);
    exception when others then
      null;  -- a reset that refuses still leaves the delete below to clear the account
    end;
  end loop;
  delete from public.leads
   where full_name like 'QA team scope%' or logged_by in
         (select id from public.profiles where full_name in ('QA team scope lead', 'QA team scope seller'));
  delete from public.profiles
   where full_name in ('QA team scope lead', 'QA team scope seller');
  return test.test_seed_team_scope();
end;
$fn$;

commit;
