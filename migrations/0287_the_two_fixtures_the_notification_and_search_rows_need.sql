-- ============================================================================
-- 0287_the_two_fixtures_the_notification_and_search_rows_need.sql
-- Status: not applied.
-- What it does: two test-only fixtures for rows that went red for want of data rather than
--   for want of a control.
--
--   test.test_seed_notif_window()
--       a callback for the caller's own lead that falls inside the fifteen-minute window the
--       reminder rule reads, plus the lead it sits on. S-NOTIF-05.R1 needs a reminder that is
--       due now; no seed made one, so the row could only pass on luck.
--   test.test_reset_notif_window(uuid)
--       removes the callback and the lead it made, and refuses a lead whose name is not the
--       marker.
--
--   test.test_seed_search_lead()
--       a lead owned by the caller whose name, phone and project all contain '01', so the
--       search box has something to find. A-SHELL-01.R2 types '01' and expects a row; on a
--       clean account there was nothing to find and the case read as a product fault.
--   test.test_reset_search_lead(uuid)
--       removes it, and refuses a lead whose name is not the marker.
--
--   No product table, policy, trigger or grant changes.
-- Dependencies: 0082 (the guard, the schema and the grants), 0081 (leads, lead_state),
--   0089 (the profile columns)
-- Reverse: drop function test.test_seed_notif_window(), test.test_reset_notif_window(uuid),
--   test.test_seed_search_lead(), test.test_reset_search_lead(uuid);
-- ============================================================================

begin;

create or replace function test.test_seed_notif_window()
returns jsonb
language plpgsql
security definer
set search_path = public, test
as $fn$
declare
  v_uid uuid := test._guard();
  v_lead uuid := gen_random_uuid();
  v_due timestamptz := now() + interval '5 minutes';
begin
  insert into public.leads (id, full_name, phone_e164, phone_raw, owner_id, pool_flag, pull_count, entered_at)
  values (v_lead, 'QA reminder window', '+2019' || lpad((floor(random() * 100000000))::int::text, 8, '0'),
          'QA reminder window', v_uid, false, 1, now() - interval '1 day');

  insert into public.lead_state (lead_id, status_code, callback_at, updated_at)
  values (v_lead, 'interested', v_due, now())
  on conflict (lead_id) do update set status_code = 'interested', callback_at = v_due, updated_at = now();

  return jsonb_build_object('lead_id', v_lead, 'callback_at', v_due,
                            'minutes_away', 5);
end $fn$;

create or replace function test.test_reset_notif_window(p_lead uuid)
returns void
language plpgsql
security definer
set search_path = public, test
as $fn$
declare
  v_name text;
begin
  perform test._guard();
  select l.full_name into v_name from public.leads l where l.id = p_lead;
  if v_name is null then
    raise exception 'no such lead, refusing to touch it: %', p_lead;
  end if;
  if v_name <> 'QA reminder window' then
    raise exception 'not a lead this fixture made, refusing to delete: % (%)', p_lead, v_name;
  end if;
  delete from public.lead_state where lead_id = p_lead;
  delete from public.attempts where lead_id = p_lead;
  delete from public.lead_events where lead_id = p_lead;
  delete from public.leads where id = p_lead;
end $fn$;

create or replace function test.test_seed_search_lead()
returns jsonb
language plpgsql
security definer
set search_path = public, test
as $fn$
declare
  v_uid uuid := test._guard();
  v_lead uuid := gen_random_uuid();
  v_phone text := '+2010' || lpad((floor(random() * 1000000))::int::text, 6, '0') || '01';
begin
  insert into public.leads (id, full_name, phone_e164, phone_raw, project, owner_id, pool_flag, pull_count, entered_at)
  values (v_lead, 'QA search 01', v_phone, v_phone, 'QA project 01', v_uid, false, 1, now());
  return jsonb_build_object('lead_id', v_lead, 'phone', v_phone, 'name', 'QA search 01');
end $fn$;

create or replace function test.test_reset_search_lead(p_lead uuid)
returns void
language plpgsql
security definer
set search_path = public, test
as $fn$
declare
  v_name text;
begin
  perform test._guard();
  select l.full_name into v_name from public.leads l where l.id = p_lead;
  if v_name is null then
    raise exception 'no such lead, refusing to touch it: %', p_lead;
  end if;
  if v_name <> 'QA search 01' then
    raise exception 'not a lead this fixture made, refusing to delete: % (%)', p_lead, v_name;
  end if;
  delete from public.lead_state where lead_id = p_lead;
  delete from public.attempts where lead_id = p_lead;
  delete from public.lead_events where lead_id = p_lead;
  delete from public.leads where id = p_lead;
end $fn$;

revoke execute on function test.test_seed_notif_window() from public, anon;
revoke execute on function test.test_reset_notif_window(uuid) from public, anon;
revoke execute on function test.test_seed_search_lead() from public, anon;
revoke execute on function test.test_reset_search_lead(uuid) from public, anon;
grant execute on function test.test_seed_notif_window() to authenticated;
grant execute on function test.test_reset_notif_window(uuid) to authenticated;
grant execute on function test.test_seed_search_lead() to authenticated;
grant execute on function test.test_reset_search_lead(uuid) to authenticated;

commit;
