-- ============================================================================
-- 0288_the_five_tables_and_the_rows_that_make_them_answer.sql
-- Status: not applied.
-- What it does, two things:
--
--   1. test._tbl's allowlist gains the five tables seven rows still read through the oracle:
--      freelancers, freelancer_payouts, backup_jobs, ops_faults, profile_phone_history. Same
--      catalogue assertion as 0285: a name that is not a table fails at deploy, not at run.
--
--   2. test.test_seed_oracle_rows() now fills every table a read-back names that no flow in
--      the suite writes, including those five. A table read-back asserts the table has rows,
--      so an empty table makes a case red for the harness's reason - which is the worst kind
--      of red, because it looks like a product fault.
--
--      The seed is idempotent: it removes its own marked rows first, then writes them. That is
--      what makes it safe as a global setup, which runs on every pass and may run twice if a
--      previous pass died.
--
--   The markers are the names and notes the reset matches on, and the reset refuses anything
--   that does not carry one.
-- Dependencies: 0082 (the guard, the allowlist, the grants), 0085 (the tables), 0081
--   (freelancers, freelancer_payouts, backup_jobs, ops_faults, profile_phone_history)
-- Reverse: re-run 0285's _tbl and create-or-replace of test_seed_oracle_rows;
--   drop function test.test_reset_oracle_rows();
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
                   'sales','sale_split_history','resale_units','resale_unit_owner',
                   'resale_interests','map_points','knowledge_pages','saved_filters','lead_cil',
                   'routing','lead_status','lists','notifications','broadcast_recipients',
                   'audit_log',
                   /* 0288: the last five, named by rows that read them through the oracle */
                   'freelancers','freelancer_payouts','backup_jobs','ops_faults',
                   'profile_phone_history') then
    raise exception 'unknown table %', p_tbl;
  end if;
  return p_tbl;
end $fn$;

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
                      'broadcast_recipients','audit_log','freelancers','freelancer_payouts',
                      'backup_jobs','ops_faults','profile_phone_history']) t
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
  v_free uuid := gen_random_uuid();
  v_payout uuid := gen_random_uuid();
  v_backup uuid := gen_random_uuid();
  v_fault uuid := gen_random_uuid();
  v_hist uuid := gen_random_uuid();
begin
  /* idempotent: a pass that died left its rows behind, and the next pass must not double them */
  perform test.test_reset_oracle_rows();

  insert into public.map_points (id, name_ar, name_en, area, lat, lng, kind, created_by)
  values (v_map, 'QA oracle نقطة', 'QA oracle point', 'QA', 30.0131, 31.2089, 'checkpoint', v_uid);

  insert into public.knowledge_pages (id, node_key, title, body, updated_by)
  values (v_page, 'qa.oracle.page', 'QA oracle page', 'A page the oracle can read.', v_uid);

  insert into public.saved_filters (id, user_id, name, payload)
  values (v_filter, v_uid, 'QA oracle filter', '{"status":"new"}'::jsonb);

  insert into public.lists (id, name, vendor, row_count, imported_by)
  values (v_list, 'QA oracle list', 'QA', 1, v_uid);

  /* the five the last seven rows read: a freelancer on a percentage, a paid payout, a backup
     job, a fault and one phone change on the caller's own account */
  insert into public.freelancers (id, name, phone_e164, term_kind, term_value, active, created_by)
  values (v_free, 'QA oracle freelancer', '+2021' || lpad((floor(random() * 100000000))::int::text, 8, '0'),
          'percent', 10, true, v_uid);

  insert into public.freelancer_payouts (id, freelancer_id, period_month, seq, amount, paid_at, paid_by, created_by)
  values (v_payout, v_free, date_trunc('month', (now() at time zone 'Africa/Cairo')::date)::date,
          1, 100, now(), v_uid, v_uid);

  insert into public.backup_jobs (id, created_by, kind, tables, total_rows, file_name, status, note)
  values (v_backup, v_uid, 'QA oracle backup', '[]'::jsonb, 1, 'qa-oracle-backup.json', 'ok', 'QA oracle backup');

  insert into public.ops_faults (id, kind, message, context, actor_id)
  values (v_fault, 'QA oracle fault', 'a fault the oracle can read', '{}'::jsonb, v_uid);

  insert into public.profile_phone_history (id, profile_id, phone_e164, phone_raw, replaced_by)
  values (v_hist, v_uid, '+2022' || lpad((floor(random() * 100000000))::int::text, 8, '0'), 'QA oracle phone', v_uid);

  return jsonb_build_object('map_point', v_map, 'knowledge_page', v_page, 'saved_filter', v_filter,
                            'list', v_list, 'freelancer', v_free, 'payout', v_payout,
                            'backup_job', v_backup, 'fault', v_fault, 'phone_history', v_hist);
end $fn$;

create or replace function test.test_reset_oracle_rows()
returns void
language plpgsql
security definer
set search_path = public, test
as $fn$
declare
  v_uid uuid := auth.uid();
begin
  perform test._guard();
  delete from public.map_points      where name_ar  = 'QA oracle نقطة';
  delete from public.knowledge_pages where node_key = 'qa.oracle.page';
  delete from public.saved_filters   where name     = 'QA oracle filter';
  delete from public.lists           where name     = 'QA oracle list';
  delete from public.freelancer_payouts where freelancer_id in
    (select f.id from public.freelancers f where f.name = 'QA oracle freelancer');
  delete from public.freelancers     where name = 'QA oracle freelancer';
  delete from public.backup_jobs     where kind = 'QA oracle backup';
  delete from public.ops_faults      where kind = 'QA oracle fault';
  delete from public.profile_phone_history where phone_raw = 'QA oracle phone' and profile_id = v_uid;
end $fn$;

revoke execute on function test.test_seed_oracle_rows() from public, anon;
revoke execute on function test.test_reset_oracle_rows() from public, anon;
grant execute on function test.test_seed_oracle_rows() to authenticated;
grant execute on function test.test_reset_oracle_rows() to authenticated;

commit;
