-- ============================================================================
-- 0300_the_team_scope_fixture_answers_over_rest.sql
--
-- 0279 put test_seed_team_scope and test_reset_team_scope in the test schema, and the runner
-- calls them the way it calls every other fixture - over REST, where only the public schema is
-- exposed. So the second-role cases that need a team on the stack answered HTTP 404 "function not
-- found in the schema cache" against a function that was there, which reads exactly like a
-- missing fixture and is not one.
--
-- Same shape as 0294, which did this for the oracle fixtures: a security-definer wrapper in
-- public that calls the test schema function with the same search_path.
--
-- Dependencies: 0279 (both functions), 0294 (the pattern).
-- Reverse: drop the two public functions.
-- ============================================================================

create or replace function public.test_seed_team_scope()
returns jsonb
language sql
security definer
set search_path = public, test
as $fn$ select test.test_seed_team_scope(); $fn$;

create or replace function public.test_reset_team_scope(p_uid uuid)
returns void
language sql
security definer
set search_path = public, test
as $fn$ select test.test_reset_team_scope(p_uid); $fn$;
