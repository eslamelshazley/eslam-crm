-- ============================================================================
-- 0096_test_seed_logged_by.sql
-- Applied: 2026-12-30
-- Status: live
-- What it does: The seeder now sets leads.logged_by to the test account, which 92 made not null, so every scenario stops failing with 23502.
-- Source file: 96_test_seed_logged_by-476d4c79.sql (md5 ff18640755d4a48dff87e22e45520be5)
-- Committed verbatim below this header; only this block was added.
-- ============================================================================

-- ============================================================================
-- 96_test_seed_logged_by.sql
-- 92 made leads.logged_by not null, and the seeder still inserted leads without
-- it, so every scenario that creates a lead stopped with 23502. Every seed lead
-- is now logged by the test account itself, which is the honest logger for it.
-- Nothing else in the function changes.
-- ============================================================================

begin;

create or replace function test.test_seed(p_scenario text, p_args jsonb default '{}'::jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public, test
as $fn$
declare
  v_uid uuid;
  v_lead uuid;
  v_state uuid;
  v_batch uuid;
  v_meet uuid;
  v_n int;
begin
  v_uid := test._guard();

  if p_scenario = 'batch_open' then
    select id into v_batch from public.batches where seller_id = v_uid and status = 'open' limit 1;
    if v_batch is null then
      insert into public.batches (seller_id, status, size, opened_at)
      values (v_uid, 'open', 0, now()) returning id into v_batch;
    end if;
    select count(*) into v_n from public.batch_leads where batch_id = v_batch;
    if v_n < 2 then
      for i in 1..2 loop
        insert into public.leads (full_name, phone_e164, phone_raw, owner_id, logged_by, project)
        values ('QA seed ' || v_batch || ' ' || i, '+20109' || lpad((random() * 9999999)::int::text, 7, '0'),
                '+20109', v_uid, v_uid, 'QA seed')
        returning id into v_lead;
        /* a lead that a trigger or a release rule has already attached to this batch
           must not blow the seed up: the point is a batch with leads in it, not a count */
        insert into public.batch_leads (batch_id, lead_id, added_at) values (v_batch, v_lead, now())
        on conflict do nothing;
        insert into public.lead_state (lead_id, status_code, updated_by) values (v_lead, 'new', v_uid)
    on conflict (lead_id) do update set status_code = excluded.status_code, updated_by = excluded.updated_by;
      end loop;
    end if;
    update public.batches b
       set size = (select count(*) from public.batch_leads bl where bl.batch_id = v_batch and bl.closed_at is null)
     where b.id = v_batch;
    return jsonb_build_object('batch_id', v_batch, 'seller_id', v_uid);

  elsif p_scenario = 'lead_private_pool' then
    insert into public.leads (full_name, phone_e164, phone_raw, owner_id, logged_by, project)
    values ('QA seed private', '+20108' || lpad((random() * 9999999)::int::text, 7, '0'), '+20108', v_uid, v_uid, 'QA seed')
    returning id into v_lead;
    insert into public.lead_state (lead_id, status_code, updated_by) values (v_lead, 'interested', v_uid)
    on conflict (lead_id) do update set status_code = excluded.status_code, updated_by = excluded.updated_by;
    return jsonb_build_object('lead_id', v_lead, 'seller_id', v_uid);

  elsif p_scenario = 'lead_cooling' then
    insert into public.leads (full_name, phone_e164, phone_raw, owner_id, logged_by, project)
    values ('QA seed cooling', '+20107' || lpad((random() * 9999999)::int::text, 7, '0'), '+20107', v_uid, v_uid, 'QA seed')
    returning id into v_lead;
    insert into public.lead_state (lead_id, status_code, updated_by) values (v_lead, 'new', v_uid)
    on conflict (lead_id) do update set status_code = excluded.status_code, updated_by = excluded.updated_by;
    return jsonb_build_object('lead_id', v_lead, 'seller_id', v_uid);

  elsif p_scenario = 'meeting_held' then
    insert into public.leads (full_name, phone_e164, phone_raw, owner_id, logged_by, project)
    values ('QA seed meeting', '+20106' || lpad((random() * 9999999)::int::text, 7, '0'), '+20106', v_uid, v_uid, 'QA seed')
    returning id into v_lead;
    insert into public.lead_state (lead_id, status_code, updated_by) values (v_lead, 'meeting_set', v_uid)
    on conflict (lead_id) do update set status_code = excluded.status_code, updated_by = excluded.updated_by;
    insert into public.meetings (lead_id, seller_id, scheduled_at, kind, held)
    values (v_lead, v_uid, now() - interval '1 day', 'visit', true) returning id into v_meet;
    return jsonb_build_object('lead_id', v_lead, 'meeting_id', v_meet, 'seller_id', v_uid);

  elsif p_scenario = 'attendance_day' then
    return jsonb_build_object('seller_id', v_uid, 'day', (now() at time zone 'Africa/Cairo')::date);

  elsif p_scenario in ('sale_with_freelancer', 'import_file') then
    raise exception 'not built yet: % needs a table that does not exist', p_scenario;

  else
    raise exception 'unknown scenario %', p_scenario;
  end if;
end $fn$;

commit;
