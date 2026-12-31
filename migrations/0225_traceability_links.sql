-- ============================================================================
-- 0225_traceability_links.sql
--
-- Status: applied on live, 2026-12-31. The bytes applied are this file with the
--   status line reading "not applied yet": md5 184b380fb364938fd4d363141284e12d.
--
-- What it does
--   1. Creates public.traceability_links: the three traceability lines that read
--      the chain backwards and had nowhere to live. Every other line on the
--      status page is already a row in public.traceability_layers or
--      public.traceability_figures; these three are not derivable from them.
--   2. Creates public.traceability_links_public, one view that serves all eight
--      lines of the page's traceability block in page order: five of them read
--      their own home row (the layers and figures rows), three read the new
--      table. No number is copied, so no number can drift.
--
-- Why
--   The page now prints the chain both ways: covered by, and covering. The
--   forward direction is what traceability_layers holds (items, and how many
--   carry a pointer to the next layer). The backward direction (how many HLD ids
--   name a requirement, how many LLD ids with an HLD parent carry a counting
--   link, how many cases can run against a requirement) was only in a note, and
--   a note is not a row: it cannot be read at load and it cannot be corrected by
--   an UPDATE.
--
-- Design references
--   A-SHELL-07.R1 (the page carries one build stamp and no second literal)
--
-- Dependencies
--   0198 (public.traceability_figures, public.traceability_layers and their two
--   public views), 0081 / 0081b (public.profiles)
--
-- Behaviour changes to check before deploy
--   1. Nothing existing is touched. One new table, one new view, no column and
--      no policy of any other table changes.
--   2. The seed values are the figures the owner was shown at 11:05 on 31 Dec
--      2026, from the map regenerated at 09:03 the same morning: the HLD layer
--      note carries "HLD covering reqs 527 / 527", the LLD layer note carries
--      "1,600 of the 1,627 rows that have an HLD parent carry a counting link",
--      and the test layer note carries "238 are runnable".
--   3. The table is closed to the API. The view is readable without a session,
--      which is what the page needs, and it carries counts and labels only.
--   4. Re-running this file never overwrites a value: every insert is
--      `on conflict do nothing`, so a number corrected by hand stays corrected.
--   5. RLS is enabled and not forced, on purpose, exactly as 0198 does it: the
--      owner's plain UPDATE from the SQL editor is the path this table exists
--      for, and a forced policy would turn that UPDATE into a silent no-op.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- the three lines that had no home
-- ----------------------------------------------------------------------------

create table if not exists public.traceability_links (
  key         text primary key,
  label       text not null,
  covered     integer not null,
  total       integer not null,
  note        text,
  sort_order  smallint not null,
  updated_at  timestamptz not null default now(),
  updated_by  uuid references public.profiles(id),
  constraint traceability_links_covered_nonneg check (covered >= 0),
  constraint traceability_links_total_nonneg check (total >= 0),
  constraint traceability_links_covered_le_total check (covered <= total)
);

comment on table public.traceability_links is
  'The traceability lines that read the chain backwards. The forward lines live in traceability_layers, so only the reverse ones are stored here; public.traceability_links_public puts all eight in page order.';
comment on column public.traceability_links.covered is
  'How many of the layer the line names carry the link, the numerator on the page.';
comment on column public.traceability_links.total is
  'How many there are, the denominator on the page.';

insert into public.traceability_links (key, label, covered, total, note, sort_order) values
  ('hld_covering_reqs', 'HLD covering reqs', 527,  527,
   'every HLD id names a live requirement it serves',                                2),
  ('lld_covering_hld',  'LLD covering HLD',  1600, 1627,
   'of the 1,627 LLD ids that have an HLD parent, 1,600 carry a counting link',       4),
  ('test_covering_reqs','Test covering reqs', 238, 2244,
   '238 case rows are collected and runnable against this build, of 2,244',          8)
on conflict (key) do nothing;

alter table public.traceability_links enable row level security;

drop policy if exists traceability_links_none on public.traceability_links;
create policy traceability_links_none on public.traceability_links for all to authenticated
  using (false) with check (false);

-- ----------------------------------------------------------------------------
-- one view, eight lines, page order
--
-- Five lines read the row that already owns their number: the layers rows for
-- the forward links, the figures rows for the requirement-to-test pair. Three
-- read the table above. Nothing is duplicated, so a correction made once shows
-- on the page in the one place it belongs.
-- ----------------------------------------------------------------------------

create or replace view public.traceability_links_public as
  select 1::smallint                as sort_order,
         'req_covered_by_hld'::text as key,
         'Req covered by HLD'::text as label,
         l.linked::integer          as covered,
         l.items::integer           as total,
         null::text                 as note,
         l.updated_at               as updated_at
    from public.traceability_layers l
   where l.layer = 'reqs'
  union all
  select 2::smallint, x.key, x.label, x.covered, x.total, x.note, x.updated_at
    from public.traceability_links x
   where x.key = 'hld_covering_reqs'
  union all
  select 3::smallint, 'hld_covered_by_lld'::text, 'HLD covered by LLD'::text,
         l.linked::integer, l.items::integer, null::text, l.updated_at
    from public.traceability_layers l
   where l.layer = 'hld'
  union all
  select 4::smallint, x.key, x.label, x.covered, x.total, x.note, x.updated_at
    from public.traceability_links x
   where x.key = 'lld_covering_hld'
  union all
  select 5::smallint, 'lld_covered_by_code'::text, 'LLD covered by code'::text,
         l.linked::integer, l.items::integer, null::text, l.updated_at
    from public.traceability_layers l
   where l.layer = 'lld'
  union all
  select 6::smallint, 'code_covering_lld'::text, 'Code covering LLD'::text,
         l.linked::integer, l.items::integer, null::text, l.updated_at
    from public.traceability_layers l
   where l.layer = 'code'
  union all
  select 7::smallint, 'req_covered_by_test'::text, 'Req covered by test'::text,
         f.value::integer,
         (select v.value from public.traceability_figures v where v.key = 'requirements_live')::integer,
         null::text, f.updated_at
    from public.traceability_figures f
   where f.key = 'requirements_covered'
  union all
  select 8::smallint, x.key, x.label, x.covered, x.total, x.note, x.updated_at
    from public.traceability_links x
   where x.key = 'test_covering_reqs';

comment on view public.traceability_links_public is
  'The eight traceability lines the status page prints, in page order: covered by, and covering, for every hop in the chain. Readable without a session.';

grant select on public.traceability_links_public to anon, authenticated;
revoke all on public.traceability_links_public from public;

-- ============================================================================
-- After applying:
--   select sort_order, label, covered, total
--     from public.traceability_links_public order by sort_order;   -- as anon
--
--   -- a number changes by an UPDATE, never by a build:
--   update public.traceability_links
--      set covered = 1601, updated_at = now()
--    where key = 'lld_covering_hld';
--
--   -- and the forward lines change where they always did:
--   update public.traceability_layers
--      set linked = 1941, updated_at = now()
--    where layer = 'lld';
-- ============================================================================

-- ============================================================================
-- reverse
--
--   drop view if exists public.traceability_links_public;
--   drop table if exists public.traceability_links;
-- ============================================================================
