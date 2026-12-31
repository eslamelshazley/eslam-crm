-- ============================================================================
-- 0285_the_oracle_reads_the_tables_the_read_backs_name.sql
-- Status: not applied.
-- What it does, two things:
--
--   1. test._tbl's allowlist is widened to every table a read-back names. The allowlist was
--      written when the oracle only read the pipeline's tables; the read-backs have since been
--      pointed at resale_units, sales, notifications, map_points, knowledge_pages, saved_filters,
--      lead_cil, routing, lead_status, lists, sale_split_history, resale_interests,
--      resale_unit_owner, broadcast_recipients and audit_log, and every one of them would have
--      answered "unknown table" at run - a case failing for the harness's reason, dressed as a
--      product bug. The list is checked against the catalogue as it is created, so a name that
--      is not a table raises here rather than at 3am.
--
--   2. test.test_seed_oracle_rows() / test_reset_oracle_rows(): one marked row in each table a
--      read-back names that nothing in the suite or the migrations otherwise fills -
--      map_points, knowledge_pages, saved_filters and lists. A table read-back on an empty
--      table asserts nothing, and the case cannot tell "the screen is empty" from "the table is
--      empty". The rows carry a 'QA oracle' marker and the reset refuses anything without it.
--      Not seeded here, because the flows their cases drive already write them: routing (the
--      label fixture), resale_units and resale_unit_owner (the request fixture), lead_cil (a CIL
--      action), resale_interests (an interest), sale_split_history (a split sale),
--      broadcast_recipients (a broadcast), lead_status (reference data, present in the build).
--
--   No product table, policy, trigger or grant changes: one test-only function replaced and two
--   added, in the test schema.
-- Dependencies: 0082 (the guard, the allowlist, the grants), 0081/0120 (the tables), 0280 (the
--   allowlist as it stood)
-- Reverse: re-run 0280's _tbl (it restores the shorter list); drop function
--   test.test_seed_oracle_rows(), test.test_reset_oracle_rows();
-- ============================================================================

begin;

create or replace function test._tbl(p_tbl text)
returns text
language plpgsql
immutable
as $fn$
begin
  if p_tbl not in ('leads','lead_state','attempts','batches','batch_leads','meetings',
                   'lead_labels','labels','lead_events','profiles','settings','attendance',
                   'office_points','suppression','notification_settings','roleplays',
                   'contact_requests',
                   /* 0285: the tables the read-backs were pointed at after the allowlist was
                      written. A read-back is only worth writing if the oracle can answer it. */
                   'sales','sale_split_history','resale_units','resale_unit_owner',
                   'resale_interests','map_points','knowledge_pages','saved_filters','lead_cil',
                   'routing','lead_status','lists','notifications','broadcast_recipients',
                   'audit_log') then
    raise exception 'unknown table %', p_tbl;
  end if;
  return p_tbl;
end $fn$;

/* the allowlist is only useful if every name in it is a table */
do $check$
declare
  v_missing text[];
begin
  select array_agg(t) into v_missing
    from unnest(array['leads','lead_state','attempts','batches','batch_leads','meetings',
                      'lead_labels','labels','lead_events','profiles','settings','attendance',
                      'office_points','suppression','notification_settings','roleplays',
                      'contact_requests','sales','sale_split_history','resale_units',
                      'resale_unit_owner','resale_interests','map_points','knowledge_pages',
                      'saved_filters','lead_cil','routing','lead_status','lists','notifications',
                      'broadcast_recipients','audit_log']) t
   where not exists (select 1 from pg_class c join pg_namespace n on n.oid = c.relnamespace
                      where n.nspname = 'public' and c.relname = t and c.relkind in ('r','v'));
  if v_missing is not null then
    raise exception 'the allowlist names things that are not tables: %', v_missing;
  end if;
end $check$;

create or replace function test.test_seed_oracle_rows()
returns jsonb
language plpgsql
security definer
set search_path = public, test
as $fn$
declare
  v_uid uuid := test._guard();
  v_map uuid := gen_random_uuid();
  v_page uuid := gen_random_uuid();
  v_filter uuid := gen_random_uuid();
  v_list uuid := gen_random_uuid();
begin
  insert into public.map_points (id, name_ar, name_en, area, lat, lng, kind, created_by)
  values (v_map, 'QA oracle نقطة', 'QA oracle point', 'QA', 30.0131, 31.2089, 'checkpoint', v_uid);

  insert into public.knowledge_pages (id, node_key, title, body, updated_by)
  values (v_page, 'qa.oracle.page', 'QA oracle page', 'A page the oracle can read.', v_uid);

  insert into public.saved_filters (id, user_id, name, payload)
  values (v_filter, v_uid, 'QA oracle filter', '{"status":"new"}'::jsonb);

  insert into public.lists (id, name, vendor, row_count, imported_by)
  values (v_list, 'QA oracle list', 'QA', 1, v_uid);

  return jsonb_build_object('map_point', v_map, 'knowledge_page', v_page,
                            'saved_filter', v_filter, 'list', v_list);
end $fn$;

create or replace function test.test_reset_oracle_rows()
returns void
language plpgsql
security definer
set search_path = public, test
as $fn$
begin
  perform test._guard();
  delete from public.map_points      where name_ar  = 'QA oracle نقطة';
  delete from public.knowledge_pages where node_key = 'qa.oracle.page';
  delete from public.saved_filters   where name     = 'QA oracle filter';
  delete from public.lists           where name     = 'QA oracle list';
end $fn$;

revoke execute on function test.test_seed_oracle_rows() from public, anon;
revoke execute on function test.test_reset_oracle_rows() from public, anon;
grant execute on function test.test_seed_oracle_rows() to authenticated;
grant execute on function test.test_reset_oracle_rows() to authenticated;

commit;
