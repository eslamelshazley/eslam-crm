-- ============================================================================
-- 0084_test_seed_batch_open_fix.sql
-- Applied: 2026-12-30
-- Status: live
-- What it does: Fixes test_seed('batch_open') failing with duplicate key on batch_leads: the insert becomes on conflict do nothing and the batch size is counted after it.
-- Source file: 84_test_seed_batch_open_fix-54a7fffa.sql (md5 b6b4357d2c0a0d75c74e9368419b69fa)
-- Committed verbatim below this header; only this block was added.
-- ============================================================================

-- ============================================================================
-- 84_test_seed_batch_open_fix.sql
-- test_seed('batch_open') كان بيقع بـ duplicate key على batch_leads، لأن الليد
-- الجديد بيتحط في السحبة المفتوحة قبل السطر اللي بيدخّله بنفسه. بقى on conflict
-- do nothing، وحجم السحبة بيتحسب بعد الإدخال. باقي السيناريوهات زي ما هي.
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
        insert into public.leads (full_name, phone_e164, phone_raw, owner_id, project)
        values ('QA seed ' || v_batch || ' ' || i, '+20109' || lpad((random() * 9999999)::int::text, 7, '0'),
                '+20109', v_uid, 'QA seed')
        returning id into v_lead;
        /* a lead that a trigger or a release rule has already attached to this batch
           must not blow the seed up: the point is a batch with leads in it, not a count */
        insert into public.batch_leads (batch_id, lead_id, added_at) values (v_batch, v_lead, now())
        on conflict do nothing;
        insert into public.lead_state (lead_id, status_code, updated_by) values (v_lead, 'new', v_uid);
      end loop;
    end if;
    update public.batches b
       set size = (select count(*) from public.batch_leads bl where bl.batch_id = v_batch and bl.closed_at is null)
     where b.id = v_batch;
    return jsonb_build_object('batch_id', v_batch, 'seller_id', v_uid);

  elsif p_scenario = 'lead_private_pool' then
    insert into public.leads (full_name, phone_e164, phone_raw, owner_id, project)
    values ('QA seed private', '+20108' || lpad((random() * 9999999)::int::text, 7, '0'), '+20108', v_uid, 'QA seed')
    returning id into v_lead;
    insert into public.lead_state (lead_id, status_code, updated_by) values (v_lead, 'interested', v_uid);
    return jsonb_build_object('lead_id', v_lead, 'seller_id', v_uid);

  elsif p_scenario = 'lead_cooling' then
    insert into public.leads (full_name, phone_e164, phone_raw, owner_id, project)
    values ('QA seed cooling', '+20107' || lpad((random() * 9999999)::int::text, 7, '0'), '+20107', v_uid, 'QA seed')
    returning id into v_lead;
    insert into public.lead_state (lead_id, status_code, updated_by) values (v_lead, 'new', v_uid);
    return jsonb_build_object('lead_id', v_lead, 'seller_id', v_uid);

  elsif p_scenario = 'meeting_held' then
    insert into public.leads (full_name, phone_e164, phone_raw, owner_id, project)
    values ('QA seed meeting', '+20106' || lpad((random() * 9999999)::int::text, 7, '0'), '+20106', v_uid, 'QA seed')
    returning id into v_lead;
    insert into public.lead_state (lead_id, status_code, updated_by) values (v_lead, 'meeting_set', v_uid);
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
