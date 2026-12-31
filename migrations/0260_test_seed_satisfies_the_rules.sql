-- ============================================================================
-- 0260_test_seed_satisfies_the_rules.sql
-- Status: not applied to live by this branch. Numbered 0260 by the deploy agent on 31 December
--   2026: it was written as 0226, which collides with a number already in the ledger. The rule
--   now in the runbook is that a new migration takes the next free number above the ledger's
--   highest, not the next number in the branch it was written on.
-- What it does: makes two seed scenarios legal again, so the cases that depend on them can run
-- at all. Both are the test layer failing a rule the product itself enforces, not the product
-- being wrong.
--   1. test_seed('batch_open') inserted a batch with size 0, and public.batches carries
--      check (size >= 1 and size <= 50): the insert was refused with 23514, so every case that
--      seeds a batch died before its first assertion. The seed now opens it at size 1 and
--      corrects the row to the real count a few lines later, as it already did.
--   2. test_seed('lead_private_pool') wrote lead_state «interested» with no callback_at, and
--      0156's lead_state_callback_required refuses that row. The seed now writes the next-call
--      time the rule asks for, one day out.
-- Neither branch ran on live long enough to be seen: the batch insert only fires when the QA
-- account has no open batch, and the lead_private_pool insert has been failing at commit since
-- 0156 landed, which is why the panel cases that seed it were red or skipped.
-- Nothing else in the function changed: it is 0096's body apart from those two statements.
-- Dependencies: 0096 (the body this replaces), 0156 (the constraint), 0081 (the size check)
-- Reverse: re-apply 0096_test_seed_logged_by.sql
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
      values (v_uid, 'open', 1, now()) returning id into v_batch;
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
    /* LLD-103: a lead in «interested» must carry its next-call time, or the table refuses the
       row. The seed wrote the status alone, so it stopped at 0156's constraint. */
    insert into public.lead_state (lead_id, status_code, updated_by, callback_at)
    values (v_lead, 'interested', v_uid, now() + interval '1 day')
    on conflict (lead_id) do update set status_code = excluded.status_code, updated_by = excluded.updated_by,
      callback_at = coalesce(public.lead_state.callback_at, excluded.callback_at);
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

commit;
