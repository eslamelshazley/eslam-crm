-- ============================================================================
-- 0284_the_fixtures_the_last_seven_need.sql
-- Status: not applied.
-- What it does: two test-only fixtures for the rows the last build unblocked.
--
--   test.test_seed_old_lead(p_sale boolean default false)
--       a lead whose last activity is older than the retention window (40 months, past the
--       36 the purge reads), in the pool, with no sale - or with one when p_sale is true, so
--       the purge's refusal can be asserted as well as its purge. Returns the lead id.
--   test.test_reset_old_lead(uuid)
--       removes only what that seed made, and refuses any lead whose name is not the marker.
--
--   test.test_seed_request_number()
--       a resale unit listed by one seller with the unit owner's phone on the account, and a
--       pending request for it from the qa account, so S-REQ-02.R5 can assert the number is
--       absent while the request is pending and present once it is approved. Returns the unit
--       and the request ids.
--   test.test_reset_request_number(uuid)
--       removes the request, the unit and its owner row, and refuses a unit whose code is not
--       the marker.
--
--   No product table, policy, trigger or grant changes. Every row written here is a row a
--   person writes through a screen: a lead, a sale, a resale unit with an owner, a request.
-- Dependencies: 0082 (the guard, the schema and the grants), 0081 (leads, sales, profiles),
--   0120 (resale_units, resale_unit_owner, contact_requests), 0212/0283 (the erase and the
--   purge this feeds)
-- Reverse: drop function test.test_seed_old_lead(boolean), test.test_reset_old_lead(uuid),
--   test.test_seed_request_number(), test.test_reset_request_number(uuid);
-- ============================================================================

begin;

-- ---------------------------------------------------------------- O-AUDIT-01.R4 / O-OPS-04
create or replace function test.test_seed_old_lead(p_sale boolean default false)
returns jsonb
language plpgsql
security definer
set search_path = public, test
as $fn$
declare
  v_uid uuid := test._guard();
  v_lead uuid := gen_random_uuid();
  v_name text := case when coalesce(p_sale, false) then 'QA old lead with sale' else 'QA old lead' end;
  v_when timestamptz := now() - interval '40 months';
begin
  insert into public.leads (id, full_name, phone_e164, phone_raw, owner_id, pool_flag, pull_count,
                            entered_at, last_attempt_at, created_at, updated_at)
  values (v_lead, v_name, '+2017' || lpad((floor(random() * 100000000))::int::text, 8, '0'),
          v_name, null, true, 1, v_when, v_when, v_when, v_when);

  insert into public.attempts (lead_id, seller_id, channel, outcome, attempt_no, attempted_at)
  values (v_lead, v_uid, 'call', 'no_answer', 1, v_when);

  if coalesce(p_sale, false) then
    insert into public.sales (lead_id, amount, sale_date, closing_seller_id, commission_closing,
                              commission_source, created_by)
    values (v_lead, 1000, (v_when at time zone 'Africa/Cairo')::date, v_uid, 10, 0, v_uid);
  end if;

  return jsonb_build_object('lead_id', v_lead, 'name', v_name, 'last_activity', v_when,
                            'with_sale', coalesce(p_sale, false));
end $fn$;

create or replace function test.test_reset_old_lead(p_lead uuid)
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
  if v_name not in ('QA old lead', 'QA old lead with sale') then
    raise exception 'not a lead this fixture made, refusing to delete: % (%)', p_lead, v_name;
  end if;
  delete from public.sales where lead_id = p_lead;
  delete from public.attempts where lead_id = p_lead;
  delete from public.lead_events where lead_id = p_lead;
  delete from public.lead_state where lead_id = p_lead;
  delete from public.leads where id = p_lead;
end $fn$;

-- ---------------------------------------------------------------- S-REQ-02.R5
create or replace function test.test_seed_request_number()
returns jsonb
language plpgsql
security definer
set search_path = public, test
as $fn$
declare
  v_me uuid := test._guard();
  v_lister uuid;
  v_unit uuid := gen_random_uuid();
  v_req uuid := gen_random_uuid();
  v_code text := 'QA-NUMBER-' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 8);
  v_phone text := '+2018' || lpad((floor(random() * 100000000))::int::text, 8, '0');
begin
  /* the lister is a seller other than the caller: a request is what a seller raises about
     somebody else's unit, and the caller must not be able to see the number on their own */
  select p.id into v_lister from public.profiles p
   where p.role_code = 'seller' and p.id <> v_me and p.active
   order by p.username limit 1;
  if v_lister is null then
    raise exception 'no seller other than the qa account to list the unit';
  end if;

  update public.profiles set phone_e164 = v_phone, phone_raw = v_phone where id = v_lister;

  insert into public.resale_units (id, code, title, developer, project, price, status, created_by)
  values (v_unit, v_code, 'QA number unit', 'QA', 'QA', 1000000, 'available', v_lister);
  insert into public.resale_unit_owner (unit_id, owner_id) values (v_unit, v_lister);

  insert into public.contact_requests (id, unit_id, requester_id, requester_name, lister_id, status)
  values (v_req, v_unit, v_me, 'QA Seller', v_lister, 'pending');

  return jsonb_build_object('unit_id', v_unit, 'request_id', v_req, 'code', v_code,
                            'lister_id', v_lister, 'owner_phone', v_phone);
end $fn$;

create or replace function test.test_reset_request_number(p_unit uuid)
returns void
language plpgsql
security definer
set search_path = public, test
as $fn$
declare
  v_code text;
begin
  perform test._guard();
  select u.code into v_code from public.resale_units u where u.id = p_unit;
  if v_code is null then
    raise exception 'no such unit, refusing to touch it: %', p_unit;
  end if;
  if v_code not like 'QA-NUMBER-%' then
    raise exception 'not a unit this fixture made, refusing to delete: % (%)', p_unit, v_code;
  end if;
  delete from public.contact_requests where unit_id = p_unit;
  delete from public.resale_unit_owner where unit_id = p_unit;
  delete from public.resale_units where id = p_unit;
end $fn$;

revoke execute on function test.test_seed_old_lead(boolean) from public, anon;
revoke execute on function test.test_reset_old_lead(uuid) from public, anon;
revoke execute on function test.test_seed_request_number() from public, anon;
revoke execute on function test.test_reset_request_number(uuid) from public, anon;
grant execute on function test.test_seed_old_lead(boolean) to authenticated;
grant execute on function test.test_reset_old_lead(uuid) to authenticated;
grant execute on function test.test_seed_request_number() to authenticated;
grant execute on function test.test_reset_request_number(uuid) to authenticated;

commit;
