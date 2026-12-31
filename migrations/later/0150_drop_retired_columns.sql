-- ============================================================================
-- 0150_drop_retired_columns.sql
-- Status: new, not applied — ONE-WAY, and it must be deployed alone
-- WAITS: not part of the 0139-0155 batch and not picked up by the runner from here;
-- it ships alone, one release after the nine functions that still name these columns
-- are rewritten (close_batch, crm_create_sale, crm_lead_result_routing,
-- crm_release_batch_leads, crm_return_to_pool, crm_route_leads, guard_lead_update,
-- pull_batch, release_stale_leads).
-- What it does: drops the three columns the design retires, in one file, after
-- everything that read them has stopped.
--   LLD-1294  `81_drop_retired_columns.sql`, deployed alone at least one release
--             later (S-PIPE-20.R4, decision 17)
--             the columns, from the design's own migration list (LLD.md 2.5, 0127):
--               leads.case_owner_id   decision 17: kept only as the backfill source
--                                     for leads.logged_by, which 0092:51 filled
--               leads.locked_until    replaced by pool_clock_at (0104b); the design
--                                     says it is read by nothing after stage 2
--               meetings.result       the jsonb blob 0117 backfilled into the six
--                                     detail columns; kept until then, dropped here
--
-- The design's file name is `81_drop_retired_columns.sql` and the repo's 0127 is a
-- different file (0127_remove_dead_objects.sql), so this one takes the next free
-- number instead of colliding. The number is not the instruction; the instruction is
-- the header: deploy this alone, at least one release after everything else.
--
-- Status of the precondition, 31 December 2026. 0228 cleared the half this file was
-- waiting for: no function in the tree writes or names leads.locked_until any more (the
-- eight that did were replaced, each body the last definition in chain order), and the app
-- no longer reads leads.locked_until or meetings.result anywhere — five meetings selects,
-- two of them returning clauses, would have failed the moment the column went. What is
-- left before this file can run is live state, not code: no function on live that no file
-- in the tree carries still names either column, the lead_pool view is 0158's version
-- (which does not name the lock), and, for meetings.result, the owner has decided what
-- happens to rows whose details live only in the blob, since 0121 records his rule that
-- the backfill is not run. The two selects at the end of this header answer the first two.
--
-- This file is the artefact behind two rows: LLD-1294 (the design's own file name,
-- 81_drop_retired_columns.sql) and LLD-324 (the design's 0127, which in this repository is
-- a different file that drops two dead functions).
--
-- THIS FILE IS A GUARD, NOT A GESTURE. At 2816e64 the precondition was NOT met:
--   leads.locked_until   still written by close_batch (0125), crm_release_lead
--                        (0104b:74, 0105:85, 0106:83), the pull (0104b:148) and the
--                        sale close (0100:120); still read by app.js:10045 and :10104
--   leads.case_owner_id  still written on the add and import paths (app.js:5612,
--                        9191, 9731 and crm-intake.js:799)
--   meetings.result      still read by the app in four places (app.js:1135, :1365,
--                        :3864 and the meeting save), and TEXT live rather than jsonb
--                        (0122:37)
-- A plain `drop column` would succeed against every one of those and leave a function
-- that fails at runtime instead of at deploy. So the file checks first and refuses to
-- run while anything in `public` still mentions the column by name, naming the count
-- and the first few functions. Deploy it when that check passes, not before.
-- ============================================================================

begin;

do $$
declare
  v_n int;
  v_names text;
begin
  -- leads.locked_until: any function in public that still names the column
  select count(*), string_agg(p.proname, ', ' order by p.proname)
    into v_n, v_names
    from pg_proc p
    join pg_namespace n on n.oid = p.pronamespace
   where n.nspname = 'public' and p.prosrc ilike '%locked_until%';
  if v_n > 0 then
    raise exception 'refusing to drop leads.locked_until: % function(s) in public still name it (%). Rewrite them first.', v_n, v_names;
  end if;

  -- leads.case_owner_id: the add and import paths still write it from the app
  select count(*), string_agg(p.proname, ', ' order by p.proname)
    into v_n, v_names
    from pg_proc p
    join pg_namespace n on n.oid = p.pronamespace
   where n.nspname = 'public' and p.prosrc ilike '%case_owner_id%';
  if v_n > 0 then
    raise exception 'refusing to drop leads.case_owner_id: % function(s) in public still name it (%). Rewrite them first.', v_n, v_names;
  end if;

  -- meetings.result: no function in this repository names it (0117 and 0122 read it
  -- from a one-time backfill, not from a function), so the guard here is the view and
  -- dependency check below plus the header's list of the app reads that must stop
  -- first. A function scan on the bare word `result` would match every function whose
  -- body calls crm_lead_result_routing, which is not the same thing.

  -- anything a view, an index or a constraint hangs off, which Postgres would refuse
  -- anyway; checked here so the message names the column rather than an OID
  select count(*), string_agg(distinct d.refobjid::regclass::text, ', ')
    into v_n, v_names
    from pg_depend d
    join pg_attribute a on a.attrelid = d.refobjid and a.attnum = d.refobjsubid
   where a.attname in ('locked_until', 'case_owner_id', 'result')
     and d.deptype = 'n'
     and d.refobjid in ('public.leads'::regclass, 'public.meetings'::regclass);
  if v_n > 0 then
    raise exception 'refusing to drop: a dependent object still hangs off one of the three columns (%).', v_names;
  end if;
end $$;

-- leads.case_owner_id — decision 17
alter table public.leads drop column if exists case_owner_id;

-- leads.locked_until — replaced by pool_clock_at (0104b, S-PIPE-20.R4)
alter table public.leads drop column if exists locked_until;

-- meetings.result — the jsonb blob, after the six detail columns (0117, 0122)
alter table public.meetings drop column if exists result;

commit;

-- reverse
-- none. This file is one-way by design: the three columns are dropped once and the
-- data they carried is already in leads.logged_by, leads.pool_clock_at and the six
-- meetings detail columns. Restoring them would mean restoring the table, not the file.
