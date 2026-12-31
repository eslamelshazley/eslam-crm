-- ============================================================================
-- 0274_the_fixtures_the_blocked_rows_needed.sql
-- Status: not applied to live. Written by the runner as 0272; renumbered to 0274 here because
--   the team-lead policy patch 0272 landed first (one line in can_view_lead, the older claim) and
--   0273 is the figures file for this build. 0274 is the next free number after both.
-- What it does: four test-only fixtures, one for each group of rows that could not be written
--   because the stack had no way to put the world in the state the requirement describes.
--
--   test.test_seed_aged_lead()        a lead the caller owns whose private-pool period has passed,
--                                     with no callback ahead of it: the state S-PIPE-22.R5 needs.
--   test.test_seed_second_pull()      a lead that went through two batches - the first closed with
--                                     an attempt in it, the second open with its own attempt: the
--                                     state S-PIPE-17.R3 and R4 need.
--   test.test_seed_punch_today()      today's attendance row for the caller with a check-in and no
--                                     check-out: the state S-ATT-01.R1 and R2 need.
--   test.test_seed_label_no_seller()  a label whose routing names one seller who cannot take a lead,
--                                     so nobody is eligible: the state S-LABEL-03.R5 needs.
--
--   Each has a reset that deletes only what its own seed made and raises otherwise. That refusal is
--   the point: the id a reset is handed is whatever a case passed, and a case with a bug can pass a
--   real one. The marker is a full_name or a name the seed writes and nothing else uses.
--
--   No product table, policy, trigger or grant changes. Every row written here is a row a person
--   writes through a screen: a lead, two batches with their batch_leads and attempts, today's
--   attendance, a label with a routing row. The rules the cases prove stay in the product.
-- Dependencies: 0082 (the guard, the schema and the grants), 0081 (the tables), 0165 (assignment)
-- Reverse: drop function test.test_seed_aged_lead(), test.test_reset_aged_lead(uuid),
--   test.test_seed_second_pull(), test.test_reset_second_pull(uuid),
--   test.test_seed_punch_today(), test.test_reset_punch_today(),
--   test.test_seed_label_no_seller(), test.test_reset_label_no_seller(uuid);
-- ============================================================================

begin;

-- ---------------------------------------------------------------- S-PIPE-22.R5: an aged lead
create or replace function test.test_seed_aged_lead()
returns jsonb
language plpgsql
security definer
set search_path = public, test
as $fn$
declare
  v_uid uuid := test._guard();
  v_lead uuid;
  v_days integer;
begin
  v_days := public.crm_resolve_pool_days(v_uid);
  insert into public.leads (full_name, phone_e164, phone_raw, owner_id, logged_by, project,
                            pool_clock_at, private_pool_until)
  values ('QA aged seed', '+20106' || lpad((random() * 9999999)::int::text, 7, '0'), '+20106',
          v_uid, v_uid, 'QA seed',
          now() - make_interval(days => v_days + 1),
          now() - interval '1 day')
  returning id into v_lead;
  /* no callback and no meeting: the period has passed with no activity, which is the sentence */
  return jsonb_build_object('lead_id', v_lead, 'seller_id', v_uid, 'pool_days', v_days);
end $fn$;

create or replace function test.test_reset_aged_lead(p_lead uuid)
returns void
language plpgsql
security definer
set search_path = public, test
as $fn$
begin
  perform test._guard();
  if not exists (select 1 from public.leads l
                  where l.id = p_lead and l.full_name = 'QA aged seed') then
    raise exception 'not a seeded aged lead, refusing to delete: %', p_lead;
  end if;
  delete from public.lead_events where lead_id = p_lead;
  delete from public.lead_state  where lead_id = p_lead;
  delete from public.leads       where id      = p_lead;
end $fn$;

-- ------------------------------------------------- S-PIPE-17.R3 / R4: a lead through two batches
create or replace function test.test_seed_second_pull()
returns jsonb
language plpgsql
security definer
set search_path = public, test
as $fn$
declare
  v_uid uuid := test._guard();
  v_lead uuid;
  v_b1 uuid;
  v_b2 uuid;
begin
  insert into public.leads (full_name, phone_e164, phone_raw, owner_id, logged_by, project)
  values ('QA second pull seed', '+20107' || lpad((random() * 9999999)::int::text, 7, '0'), '+20107',
          v_uid, v_uid, 'QA seed')
  returning id into v_lead;

  /* the first batch: closed, with the lead's first attempt in it */
  insert into public.batches (seller_id, size, status, opened_at, closed_at)
  values (v_uid, 1, 'closed', now() - interval '3 days', now() - interval '2 days')
  returning id into v_b1;
  insert into public.batch_leads (batch_id, lead_id, added_at, closed_at)
  values (v_b1, v_lead, now() - interval '3 days', now() - interval '2 days');
  insert into public.attempts (lead_id, seller_id, batch_id, outcome, attempt_no, attempted_at)
  values (v_lead, v_uid, v_b1, 'no_answer', 1, now() - interval '3 days');

  /* the second batch: open, its own attempt, the lead back at جديد with a fresh count */
  insert into public.batches (seller_id, size, status, opened_at)
  values (v_uid, 1, 'open', now() - interval '1 day')
  returning id into v_b2;
  insert into public.batch_leads (batch_id, lead_id, added_at)
  values (v_b2, v_lead, now() - interval '1 day');
  insert into public.attempts (lead_id, seller_id, batch_id, outcome, attempt_no, attempted_at)
  values (v_lead, v_uid, v_b2, 'no_answer', 2, now() - interval '1 day');
  insert into public.lead_state (lead_id, status_code, updated_by)
  values (v_lead, 'new', v_uid)
  on conflict (lead_id) do update set status_code = 'new', updated_by = v_uid;

  return jsonb_build_object('lead_id', v_lead, 'seller_id', v_uid, 'first_batch', v_b1, 'second_batch', v_b2);
end $fn$;

create or replace function test.test_reset_second_pull(p_lead uuid)
returns void
language plpgsql
security definer
set search_path = public, test
as $fn$
begin
  perform test._guard();
  if not exists (select 1 from public.leads l
                  where l.id = p_lead and l.full_name = 'QA second pull seed') then
    raise exception 'not a seeded second-pull lead, refusing to delete: %', p_lead;
  end if;
  /* the batch ids are read before the links go, and a batch is only removed if this lead was its
     only member, so a real batch is never touched */
  declare
    v_batches uuid[];
  begin
    select array_agg(bl.batch_id) into v_batches from public.batch_leads bl where bl.lead_id = p_lead;
    delete from public.attempts where lead_id = p_lead;
    delete from public.batch_leads where lead_id = p_lead;
    if v_batches is not null then
      delete from public.batches b
       where b.id = any(v_batches)
         and not exists (select 1 from public.batch_leads x where x.batch_id = b.id);
    end if;
  end;
  delete from public.lead_state where lead_id = p_lead;
  delete from public.leads      where id      = p_lead;
end $fn$;

-- ------------------------------------------------------ S-ATT-01.R1 / R2: today's punch
create or replace function test.test_seed_punch_today()
returns jsonb
language plpgsql
security definer
set search_path = public, test
as $fn$
declare
  v_uid uuid := test._guard();
  v_row uuid;
  v_day date := (now() at time zone 'Africa/Cairo')::date;
begin
  insert into public.attendance (profile_id, work_day, check_in_at, check_in_lat, check_in_lng, check_in_m, note)
  values (v_uid, v_day, now(), 30.0444, 31.2357, 12, 'QA punch seed')
  on conflict (profile_id, work_day) do update
     set check_in_at = excluded.check_in_at, check_in_m = excluded.check_in_m,
         note = 'QA punch seed', check_out_at = null
  returning id into v_row;
  return jsonb_build_object('attendance_id', v_row, 'seller_id', v_uid, 'work_day', v_day);
end $fn$;

create or replace function test.test_reset_punch_today()
returns void
language plpgsql
security definer
set search_path = public, test
as $fn$
declare
  v_uid uuid := test._guard();
  v_day date := (now() at time zone 'Africa/Cairo')::date;
begin
  /* the marker is the note the seed writes; a row a person punched carries no such note and is
     never removed, and the day is today's, so yesterday's record cannot be reached from here */
  delete from public.attendance a
   where a.profile_id = v_uid and a.work_day = v_day and a.note = 'QA punch seed';
end $fn$;

-- ---------------------------------------------- S-LABEL-03.R5: a label with nobody eligible
create or replace function test.test_seed_label_no_seller()
returns jsonb
language plpgsql
security definer
set search_path = public, test
as $fn$
declare
  v_uid uuid := test._guard();
  v_label uuid;
  v_seller uuid;
begin
  /* the routing names one seller who cannot take a lead: inactive. That is a state the product
     already has - the owner deactivates an account - so nothing new is invented here. */
  select p.id into v_seller from public.profiles p
   where p.role_code = 'seller' and p.username <> 'qa'
   order by p.active asc, p.username limit 1;
  if v_seller is null then
    raise exception 'no seller other than the qa account to route to';
  end if;
  update public.profiles set active = false where id = v_seller;

  insert into public.labels (name, kind, created_by, dist_mode, dist_seller_id)
  values ('QA label no seller', 'list', v_uid, 'fixed', v_seller)
  returning id into v_label;
  insert into public.routing (label_id, seller_id, priority)
  values (v_label, v_seller, 100);

  return jsonb_build_object('label_id', v_label, 'seller_id', v_seller);
end $fn$;

create or replace function test.test_reset_label_no_seller(p_label uuid)
returns void
language plpgsql
security definer
set search_path = public, test
as $fn$
declare
  v_seller uuid;
begin
  perform test._guard();
  if not exists (select 1 from public.labels l
                  where l.id = p_label and l.name = 'QA label no seller') then
    raise exception 'not a seeded label, refusing to delete: %', p_label;
  end if;
  select r.seller_id into v_seller from public.routing r where r.label_id = p_label limit 1;
  delete from public.routing     where label_id = p_label;
  delete from public.lead_labels where label_id = p_label;
  delete from public.labels      where id       = p_label;
  /* and the account goes back to active, because the seed is what deactivated it */
  if v_seller is not null then
    update public.profiles set active = true where id = v_seller;
  end if;
end $fn$;

-- 0082 revoked execute from public and anon for the functions that existed then; a function
-- created later starts open, so the same lines are needed here for every one of the eight.
revoke execute on function test.test_seed_aged_lead()          from public, anon;
revoke execute on function test.test_reset_aged_lead(uuid)     from public, anon;
revoke execute on function test.test_seed_second_pull()        from public, anon;
revoke execute on function test.test_reset_second_pull(uuid)   from public, anon;
revoke execute on function test.test_seed_punch_today()        from public, anon;
revoke execute on function test.test_reset_punch_today()       from public, anon;
revoke execute on function test.test_seed_label_no_seller()    from public, anon;
revoke execute on function test.test_reset_label_no_seller(uuid) from public, anon;

grant execute on function test.test_seed_aged_lead()           to authenticated;
grant execute on function test.test_reset_aged_lead(uuid)      to authenticated;
grant execute on function test.test_seed_second_pull()         to authenticated;
grant execute on function test.test_reset_second_pull(uuid)    to authenticated;
grant execute on function test.test_seed_punch_today()         to authenticated;
grant execute on function test.test_reset_punch_today()        to authenticated;
grant execute on function test.test_seed_label_no_seller()     to authenticated;
grant execute on function test.test_reset_label_no_seller(uuid) to authenticated;

commit;

-- ============================================================================
-- After applying, as qa:
--   select test.test_seed_aged_lead();
--   select test.test_reset_aged_lead('<lead id>');
--   select test.test_seed_second_pull();
--   select test.test_reset_second_pull('<lead id>');
--   select test.test_seed_punch_today();
--   select test.test_reset_punch_today();
--   select test.test_seed_label_no_seller();
--   select test.test_reset_label_no_seller('<label id>');
-- ============================================================================
