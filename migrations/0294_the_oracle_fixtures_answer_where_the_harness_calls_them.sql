-- ============================================================================
-- 0294_the_oracle_fixtures_answer_where_the_harness_calls_them.sql
--
-- Why: 0286 created the two oracle fixtures in schema `test`, and the harness calls them by bare
-- name (sb.rpc('test_seed_oracle_rows')), which PostgREST resolves in `public`. So the functions
-- existed and every call answered PGRST202 "no matches found in the schema cache" - the same shape
-- as the merge bug: something that looks applied and is not reachable.
--
-- What this does: two thin wrappers in public that call the test-schema functions. No logic is
-- copied, so there is one body and not two. Same grants as the rest of the oracle: authenticated
-- only, never anon.
--
-- Dependencies: 0286 (the functions), 0082 (the guard they call).
-- Reverse: drop function public.test_seed_oracle_rows(); drop function public.test_reset_oracle_rows();
-- ============================================================================

begin;
set local search_path = public, test;

create or replace function public.test_seed_oracle_rows()
returns jsonb
language sql
security definer
set search_path = public, test
as $fn$ select test.test_seed_oracle_rows(); $fn$;

create or replace function public.test_reset_oracle_rows()
returns void
language sql
security definer
set search_path = public, test
as $fn$ select test.test_reset_oracle_rows(); $fn$;

revoke execute on function public.test_seed_oracle_rows() from public, anon;
revoke execute on function public.test_reset_oracle_rows() from public, anon;
grant execute on function public.test_seed_oracle_rows() to authenticated;
grant execute on function public.test_reset_oracle_rows() to authenticated;

commit;
