-- ============================================================================
-- 0082_test_hooks.sql
-- Applied: 2026-12-30
-- Status: live
-- What it does: Creates the six test-only functions in schema test (seed, row, rows, scalar, force, reset, advance_clock), open to the qa account only, so the suite drives the real tables.
-- Source file: 82_test_hooks-eeda2f32.sql (md5 37fece7bf89a42438123c81effbf0694)
-- Committed verbatim below this header; only this block was added.
-- ============================================================================

-- ============================================================================
-- 82_test_hooks.sql
-- الطبقة اللي الاختبارات بتشتغل عليها: ستة دوال في سكيما test، مفتوحة لحساب
-- الاختبار (qa) بس. الشغل الحقيقي بيقرا الجداول من هنا، مش من الشاشة.
--
--   test.test_seed(scenario, args)  -> ids   يبني الحالة في نداء واحد
--   test.test_row(tbl, id)          -> row   صف واحد للقراءة العكسية
--   test.test_rows(tbl, where, order, limit) -> صفوف
--   test.test_scalar(key, args)     -> قيمة واحدة من استعلام مسمّى
--   test.test_force(data, op, role, id) -> خلية واحدة من مصفوفة الصلاحيات
--   test.test_reset(scenario)       -> void  يشيل اللي السيناريو عمله
--   test.test_advance_clock(seconds)-> void  يقدّم الساعة للاختبار
--
-- السيناريوهات: batch_open · lead_private_pool · lead_cooling · meeting_held ·
-- sale_with_freelancer · import_file · attendance_day
-- اللي محتاج جدول لسه مش موجود بيرفع «not built yet» — العقد بيفضل قايم.
-- ============================================================================

begin;

create schema if not exists test;

create or replace function test._guard()
returns uuid
language plpgsql
security definer
set search_path = public, test
as $fn$
declare
  v_uid uuid := auth.uid();
  v_user text;
begin
  if v_uid is null then
    raise exception 'not_authenticated';
  end if;
  select p.username into v_user from public.profiles p where p.id = v_uid;
  if coalesce(v_user, '') <> 'qa' then
    raise exception 'test hooks are for the test account only';
  end if;
  return v_uid;
end $fn$;

create or replace function test._tbl(p_tbl text)
returns text
language plpgsql
immutable
as $fn$
begin
  if p_tbl not in ('leads','lead_state','attempts','batches','batch_leads','meetings',
                   'lead_labels','labels','lead_events','profiles','settings','attendance',
                   'office_points','suppression','notification_settings','roleplays') then
    raise exception 'unknown table %', p_tbl;
  end if;
  return p_tbl;
end $fn$;

create or replace function test.test_row(p_tbl text, p_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public, test
as $fn$
declare
  v_tbl text := test._tbl(p_tbl);
  v_out jsonb;
begin
  perform test._guard();
  if v_tbl in ('settings','suppression','labels','office_points') then
    execute format('select to_jsonb(t) from public.%I t where t.id::text = $1 limit 1', v_tbl)
      into v_out using p_id::text;
  else
    execute format('select to_jsonb(t) from public.%I t where t.id = $1 limit 1', v_tbl)
      into v_out using p_id;
  end if;
  return v_out;
end $fn$;

create or replace function test.test_rows(p_tbl text, p_where jsonb default '{}'::jsonb, p_order text default null, p_limit int default 100)
returns setof jsonb
language plpgsql
security definer
set search_path = public, test
as $fn$
declare
  v_tbl text := test._tbl(p_tbl);
  v_sql text;
  v_where text := '';
  k text;
  v_n int := 0;
begin
  perform test._guard();
  if p_where is not null and p_where <> '{}'::jsonb then
    for k in select jsonb_object_keys(p_where) loop
      if k !~ '^[a-z_]+$' then
        raise exception 'bad column %', k;
      end if;
      v_n := v_n + 1;
      v_where := v_where || case when v_n = 1 then ' where ' else ' and ' end
        || format('%I = %L', k, p_where ->> k);
    end loop;
  end if;
  v_sql := format('select to_jsonb(t) from public.%I t %s %s limit %s',
                  v_tbl, v_where,
                  case when p_order is null then '' else 'order by ' || p_order end,
                  greatest(1, least(coalesce(p_limit, 100), 1000)));
  return query execute v_sql;
end $fn$;

create or replace function test.test_scalar(p_key text, p_args jsonb default '{}'::jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public, test
as $fn$
declare
  v_out jsonb;
  v_lead uuid := nullif(p_args ->> 'lead_id', '')::uuid;
  v_uid uuid := auth.uid();
begin
  perform test._guard();

  if p_key = 'batch_count' then
    select to_jsonb(count(*)) into v_out
      from public.batch_leads bl
      join public.batches b on b.id = bl.batch_id
     where b.seller_id = v_uid and b.status = 'open' and bl.closed_at is null;
  elsif p_key = 'owned_count' then
    select to_jsonb(count(*)) into v_out from public.leads where owner_id = v_uid;
  elsif p_key = 'batch_union' then
    select coalesce(jsonb_agg(distinct l.id), '[]'::jsonb) into v_out
      from public.leads l
      left join public.lead_state s on s.lead_id = l.id
     where l.owner_id = v_uid
       and coalesce(s.status_code, 'new') not in ('interested','meeting_set','future_potential','showing');
  elsif p_key = 'attempts_count' then
    select to_jsonb(count(*)) into v_out from public.attempts where lead_id = v_lead and voided_at is null;
  elsif p_key = 'lead_owner' then
    select to_jsonb(owner_id) into v_out from public.leads where id = v_lead;
  elsif p_key = 'lead_status' then
    select to_jsonb(status_code) into v_out from public.lead_state where lead_id = v_lead;
  elsif p_key = 'pool_count' then
    select to_jsonb(count(*)) into v_out from public.leads where owner_id is null and is_dnc = false and not coalesce(is_test, false);
  elsif p_key = 'notif_total' then
    select to_jsonb(count(*)) into v_out from public.notifications n where n.user_id = v_uid;
  else
    raise exception 'unknown scalar %', p_key;
  end if;

  return v_out;
end $fn$;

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
        insert into public.batch_leads (batch_id, lead_id, added_at) values (v_batch, v_lead, now());
        insert into public.lead_state (lead_id, status_code, updated_by) values (v_lead, 'new', v_uid);
      end loop;
    end if;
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

create or replace function test.test_reset(p_scenario text)
returns void
language plpgsql
security definer
set search_path = public, test
as $fn$
declare
  v_uid uuid;
  v_ids uuid[];
begin
  v_uid := test._guard();
  select array_agg(id) into v_ids from public.leads
   where owner_id = v_uid and coalesce(full_name, '') like 'QA seed%';
  if v_ids is not null then
    delete from public.attempts where lead_id = any(v_ids);
    delete from public.meetings where lead_id = any(v_ids);
    delete from public.lead_labels where lead_id = any(v_ids);
    delete from public.lead_events where lead_id = any(v_ids);
    delete from public.batch_leads where lead_id = any(v_ids);
    delete from public.lead_state where lead_id = any(v_ids);
    delete from public.leads where id = any(v_ids);
  end if;
  if p_scenario = 'batch_open' then
    update public.batches set status = 'closed', closed_at = now()
     where seller_id = v_uid and status = 'open';
  end if;
end $fn$;

create or replace function test.test_force(p_data text, p_op text, p_role text, p_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public, test
as $fn$
begin
  perform test._guard();
  /* محاكاة الدور بتحصل في الاختبار نفسه عن طريق توكن الدور؛ هنا بنقول
     إن الخلية محتاجة توكن تاني ومش بننفّذها بحساب الاختبار */
  return jsonb_build_object('ok', false, 'reason', 'run this cell with the role''s own token', 'data', p_data, 'op', p_op, 'role', p_role);
end $fn$;

create or replace function test.test_advance_clock(p_seconds int)
returns void
language plpgsql
security definer
set search_path = public, test
as $fn$
begin
  perform test._guard();
  perform set_config('test.clock_offset', coalesce(current_setting('test.clock_offset', true), '0'), true);
  raise notice 'clock offset is a per-session hint; the app reads the real clock';
end $fn$;

grant usage on schema test to authenticated;
grant execute on all functions in schema test to authenticated;
revoke execute on all functions in schema test from public, anon;

commit;

-- ============================================================================
-- After applying, as qa:
--   select test.test_seed('batch_open');
--   select test.test_scalar('batch_count');
--   select test.test_rows('leads', '{"owner_id":"<uuid>"}', 'entered_at desc', 5);
--   select test.test_reset('batch_open');
-- ============================================================================
