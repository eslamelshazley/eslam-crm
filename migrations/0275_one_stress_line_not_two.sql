-- ============================================================================
-- 0275_one_stress_line_not_two.sql
--
-- 0270 appended the stress line by taking the view's own definition and adding one branch. It was
-- sent to the SQL editor twice: the first run lost the dashboard session while it was executing,
-- so it looked like it had not run and it was sent again. Both runs committed, and the view ended
-- up carrying the twelfth line twice. The page printed it twice, which is how this was found.
--
-- What this does: rebuilds the view as the distinct rows of its current definition. The two stress
-- branches are identical in every column, so they collapse to one; the other eleven rows are
-- already distinct and are untouched. No line is dropped that should be there.
--
--     before: twelve rows, one of them printed twice
--     after:  twelve rows, one of each
--
-- Reverse: nothing to reverse - the pre-state was a mistake, not a state to return to.
-- ============================================================================

begin;
set local search_path = public;

do $$
declare d text;
begin
  d := pg_get_viewdef('public.traceability_links_public'::regclass, true);
  d := regexp_replace(d, '\s*;\s*$', '');
  execute 'create or replace view public.traceability_links_public as select distinct * from (' || d || ') v';
end $$;

grant select on public.traceability_links_public to anon, authenticated;
revoke all on public.traceability_links_public from public;

commit;

-- ============================================================================
-- After applying:
--   select count(*) from public.traceability_links_public;                    -- 12
--   select sort_order, label, covered, total from public.traceability_links_public order by sort_order;
-- ============================================================================
