-- ============================================================================
-- 0198_traceability_figures.sql
--
-- Status: new, not applied. Numbered after 0197, the highest in the tree at 5df1a77;
-- 0196 and 0197 are the database branch's, and 0196 was taken before this file existed.
--
-- What it does
--   1. Creates public.traceability_figures: one row per figure the status page
--      prints, with the value in the row instead of in a build artifact. Seven
--      rows: requirements live, requirements with a case, cases written,
--      cases runnable, executed, passed, failed.
--   2. Creates public.traceability_layers: one row per layer of the chain the
--      page draws, reqs, hld, lld, code and test, with how many of each exist and
--      how many carry a pointer to the next layer.
--   3. Seeds both from the map regenerated tonight (traceability-c480b950), so
--      the page agrees with the figures the owner has already been shown.
--   4. Gives each table a public read view, because the status page has no
--      login, and two owner-only writers, because a number changes by an
--      UPDATE and not by a build.
--
-- Why
--   The page counted its figures at load, but it counted them out of
--   e2e/traceability.json and e2e/test_map.json, which the build regenerates.
--   A figure that is wrong, or that has moved, could only be corrected by
--   making another build and deploying it. It is a row now: change it with
--   `update public.traceability_figures set value = ... where key = ...` and the
--   next page load shows it. Nothing is redeployed.
--
-- Design references
--   A-SHELL-07.R1 (the page carries one build stamp and no second literal)
--
-- Dependencies
--   0081 / 0081b (public.profiles, public.is_owner()), 0097 and 0098b (the shape
--   this copies: table closed, public view, one writer)
--
-- Behaviour changes to check before deploy
--   1. Nothing existing is touched. Two new tables, two new views, two new
--      functions, no column and no policy of any other table changes.
--   2. The seed values are the c480b950 map's figures. cases_executed,
--      cases_passed and cases_failed are null because no full-suite run has been
--      published since build 0645, and the page prints "not measured" for a null
--      rather than a zero. The repo's e2e/traceability.json at 5df1a77 is one
--      regeneration behind this map (it still carries lld_ids 1331 and
--      requirements_with_hld 352 against the 1972 and 1943 here), so ship the
--      regenerated map with this migration or the page and the file disagree.
--   3. The tables are closed to the API. The views are readable without a
--      session, which is what the page needs; they carry counts, labels and
--      notes only, no lead, no name, no account.
--   4. Re-running this file never overwrites a value or a note: every insert is
--      `on conflict do nothing`.
--   5. RLS is enabled and not forced, on purpose. The owner's own
--      `update public.traceability_figures ...` from the SQL editor is the path
--      this file exists for, and a forced policy would turn that UPDATE into a
--      silent no-op. The API roles get no table grant and no policy, so the
--      tables are closed to them; the views are what the page reads.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- the figures: one row per number the page prints
-- ----------------------------------------------------------------------------

create table if not exists public.traceability_figures (
  key         text primary key,
  label       text not null,
  value       integer,
  note        text,
  sort_order  smallint not null,
  updated_at  timestamptz not null default now(),
  updated_by  uuid references public.profiles(id),
  constraint traceability_figures_value_nonneg check (value is null or value >= 0)
);

comment on table public.traceability_figures is
  'One row per figure the status page prints. A number changes with an UPDATE here, never with a build. A null value means not measured, and the page prints that, not a zero.';
comment on column public.traceability_figures.value is
  'The number itself. null = not measured yet, which is different from 0.';
comment on column public.traceability_figures.sort_order is
  'Page order. The page reads order by sort_order, so moving a card is an UPDATE too.';

-- ----------------------------------------------------------------------------
-- the layers: one row per layer of the chain the page draws
-- ----------------------------------------------------------------------------

create table if not exists public.traceability_layers (
  layer       text primary key,
  label       text not null,
  items       integer not null,
  linked      integer,
  note        text,
  sort_order  smallint not null,
  updated_at  timestamptz not null default now(),
  updated_by  uuid references public.profiles(id),
  constraint traceability_layers_layer_known
    check (layer in ('reqs', 'hld', 'lld', 'code', 'test')),
  constraint traceability_layers_items_nonneg check (items >= 0),
  constraint traceability_layers_linked_nonneg check (linked is null or linked >= 0),
  constraint traceability_layers_linked_le_items check (linked is null or linked <= items)
);

comment on table public.traceability_layers is
  'One row per layer of the chain: reqs, hld, lld, code, test. items is how many exist, linked is how many carry a pointer to the next layer (null on the last layer, where there is nothing forward).';

-- ----------------------------------------------------------------------------
-- the seed: the build 0727 figures, so the page is true the moment this applies
--
-- on conflict do nothing on purpose: applying this file a second time, or after
-- a number has been corrected by hand, must not put the old build figures back.
-- ----------------------------------------------------------------------------

insert into public.traceability_figures (key, label, value, note, sort_order) values
  ('requirements_live',      'Requirements live',        352,  'live requirements; superseded not counted',  1),
  ('requirements_with_case', 'Requirements with a case', 352,  'every live requirement is named by a case',  2),
  ('cases_written',          'Test cases written',       2244, 'case rows in the test map',                  3),
  ('cases_runnable',         'Cases that can run',       238,  'collected and runnable against this build',  4),
  ('cases_executed',         'Cases executed',           null, 'no published run since build 0645',            5),
  ('cases_passed',           'Cases passed',             null, 'no published run since build 0645',            6),
  ('cases_failed',           'Cases failed',             null, 'no published run since build 0645',            7)
on conflict (key) do nothing;

insert into public.traceability_layers (layer, label, items, linked, note, sort_order) values
  ('reqs', 'Requirements', 352,  352,  'live requirements; superseded not counted',  1),
  ('hld',  'HLD ids',      527,  527,  'every HLD id is implemented by an LLD id',   2),
  ('lld',  'LLD ids',      1972, 1943, '29 carry no code pointer',                   3),
  ('code', 'Code pointers',772,  null, 'distinct pointers; nothing points forward',  4),
  ('test', 'Test cases',   2244, 2239, 'case rows; 5 name no requirement',           5)
on conflict (layer) do nothing;

-- ----------------------------------------------------------------------------
-- closed to the API; the views are the only readers, the functions the only writers
-- ----------------------------------------------------------------------------

alter table public.traceability_figures enable row level security;

drop policy if exists traceability_figures_none on public.traceability_figures;
create policy traceability_figures_none on public.traceability_figures for all to authenticated
  using (false) with check (false);

alter table public.traceability_layers enable row level security;

drop policy if exists traceability_layers_none on public.traceability_layers;
create policy traceability_layers_none on public.traceability_layers for all to authenticated
  using (false) with check (false);

-- ----------------------------------------------------------------------------
-- the public views: the figures, readable without a session
-- ----------------------------------------------------------------------------

create or replace view public.traceability_figures_public as
  select key, label, value, note, sort_order, updated_at
    from public.traceability_figures;

grant select on public.traceability_figures_public to anon, authenticated;
revoke all on public.traceability_figures_public from public;

create or replace view public.traceability_layers_public as
  select layer, label, items, linked, note, sort_order, updated_at
    from public.traceability_layers;

grant select on public.traceability_layers_public to anon, authenticated;
revoke all on public.traceability_layers_public from public;

-- ----------------------------------------------------------------------------
-- the writers: owner only, and they refuse a row that contradicts itself
--
-- The owner can always do it with a plain UPDATE from the SQL editor, which is
-- the path this exists to make possible. These functions are the same change
-- with the ordering rules held in the database instead of in someone's head.
-- ----------------------------------------------------------------------------

create or replace function public.crm_traceability_figure_set(p_key text, p_value integer)
returns jsonb
language plpgsql
security definer
set search_path = public
as $fn$
declare
  v_me      uuid := auth.uid();
  v_row     public.traceability_figures;
  v_live    integer;
  v_case    integer;
  v_written integer;
  v_runnable integer;
  v_exec    integer;
  v_pass    integer;
  v_fail    integer;
begin
  if v_me is null then
    raise exception 'refused:%', 'not_authenticated' using errcode = 'P0001';
  end if;
  if not public.is_owner() then
    raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
  end if;
  if p_value is not null and p_value < 0 then
    raise exception 'refused:%', 'negative_is_not_a_measurement' using errcode = 'P0001';
  end if;

  update public.traceability_figures f
     set value = p_value, updated_at = now(), updated_by = v_me
   where f.key = p_key
  returning * into v_row;

  if v_row.key is null then
    raise exception 'refused:%', 'unknown_figure' using errcode = 'P0001';
  end if;

  /* the ordering rules, read back from the table so they hold whatever was set
     before this call: a figure cannot exceed the one it is counted inside. */
  select max(case when f.key = 'requirements_live'      then f.value end),
         max(case when f.key = 'requirements_with_case' then f.value end),
         max(case when f.key = 'cases_written'          then f.value end),
         max(case when f.key = 'cases_runnable'         then f.value end),
         max(case when f.key = 'cases_executed'         then f.value end),
         max(case when f.key = 'cases_passed'           then f.value end),
         max(case when f.key = 'cases_failed'           then f.value end)
    into v_live, v_case, v_written, v_runnable, v_exec, v_pass, v_fail
    from public.traceability_figures f;

  if v_case is not null and v_live is not null and v_case > v_live then
    raise exception 'refused:%', 'requirements_with_case_over_live' using errcode = 'P0001';
  end if;
  if v_runnable is not null and v_written is not null and v_runnable > v_written then
    raise exception 'refused:%', 'cases_runnable_over_written' using errcode = 'P0001';
  end if;
  if v_exec is not null and v_written is not null and v_exec > v_written then
    raise exception 'refused:%', 'cases_executed_over_written' using errcode = 'P0001';
  end if;
  if v_exec is not null and (coalesce(v_pass, 0) + coalesce(v_fail, 0)) > v_exec then
    raise exception 'refused:%', 'cases_passed_plus_failed_over_executed' using errcode = 'P0001';
  end if;

  return jsonb_build_object('key', v_row.key, 'label', v_row.label, 'value', v_row.value,
                            'note', v_row.note, 'sort_order', v_row.sort_order,
                            'updated_at', v_row.updated_at);
end $fn$;

revoke execute on function public.crm_traceability_figure_set(text, integer) from public, anon;
grant  execute on function public.crm_traceability_figure_set(text, integer) to authenticated;

create or replace function public.crm_traceability_layer_set(p_layer text, p_items integer, p_linked integer default null)
returns jsonb
language plpgsql
security definer
set search_path = public
as $fn$
declare
  v_me  uuid := auth.uid();
  v_row public.traceability_layers;
begin
  if v_me is null then
    raise exception 'refused:%', 'not_authenticated' using errcode = 'P0001';
  end if;
  if not public.is_owner() then
    raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
  end if;
  if p_items is null or p_items < 0 then
    raise exception 'refused:%', 'negative_is_not_a_measurement' using errcode = 'P0001';
  end if;
  if p_linked is not null and (p_linked < 0 or p_linked > p_items) then
    raise exception 'refused:%', 'linked_over_items' using errcode = 'P0001';
  end if;

  update public.traceability_layers l
     set items = p_items, linked = p_linked, updated_at = now(), updated_by = v_me
   where l.layer = p_layer
  returning * into v_row;

  if v_row.layer is null then
    raise exception 'refused:%', 'unknown_layer' using errcode = 'P0001';
  end if;

  return jsonb_build_object('layer', v_row.layer, 'label', v_row.label,
                            'items', v_row.items, 'linked', v_row.linked,
                            'note', v_row.note, 'sort_order', v_row.sort_order,
                            'updated_at', v_row.updated_at);
end $fn$;

revoke execute on function public.crm_traceability_layer_set(text, integer, integer) from public, anon;
grant  execute on function public.crm_traceability_layer_set(text, integer, integer) to authenticated;

-- ============================================================================
-- After applying:
--   select * from public.traceability_figures_public order by sort_order;  -- as anon
--   select * from public.traceability_layers_public  order by sort_order;  -- as anon
--
--   -- the change this whole file exists for: no build, no deploy
--   update public.traceability_figures
--      set value = 353, updated_at = now()
--    where key = 'requirements_live';
--
--   -- or through the writer, which refuses a row that contradicts itself
--   select public.crm_traceability_figure_set('cases_executed', 114);    -- as owner
--   select public.crm_traceability_figure_set('cases_passed', 200);      -- refused: over executed
--   select public.crm_traceability_figure_set('cases_written', -1);      -- refused: negative
--   select public.crm_traceability_layer_set('lld', 1972, 1943);         -- as owner
--   select public.crm_traceability_figure_set('requirements_live', 1);   -- as anyone else: refused
-- ============================================================================

-- ============================================================================
-- reverse
--
--   drop function if exists public.crm_traceability_layer_set(text, integer, integer);
--   drop function if exists public.crm_traceability_figure_set(text, integer);
--   drop view if exists public.traceability_layers_public;
--   drop view if exists public.traceability_figures_public;
--   drop table if exists public.traceability_layers;
--   drop table if exists public.traceability_figures;
-- ============================================================================
