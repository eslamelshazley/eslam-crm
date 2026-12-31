-- ============================================================================
-- 0279_the_team_scope_the_manager_rows_need.sql
-- Status: not applied.
-- What it does: one test-only fixture that puts a team on the stack - a team lead with a
--   seller under them, and leads with work on them - so the manager screens have rows to
--   match. Without it a clean account's manager lists are empty, and a row selector on an
--   empty list reads as a missing control when nothing is missing.
--
--   test.test_seed_team_scope()      a team lead ('QA team scope lead'), one seller under
--                                    them ('QA team scope seller'), three leads the seller
--                                    owns with attempts, a result and a meeting, and a
--                                    callback in the next two days.
--   test.test_reset_team_scope(uuid) removes only what that seed made, and refuses any
--                                    account whose name is not one of the two markers.
--
--   The case signs in as the team lead with the credentials the seed returns: the runner
--   needs a real team lead session, because a team lead's rows are not the owner's rows and
--   the database refuses the owner's reading of them anyway.
--
--   No product table, policy, trigger or grant changes. Every row written here is a row a
--   person writes through a screen: two accounts, three leads a seller pulled, their
--   attempts, a result and a meeting.
-- Dependencies: 0082 (the guard, the schema and the grants), 0081 (the tables), 0092 (source
--   attribution and the pool columns), 0264 (the same auth-user insert, proven by the
--   team-lead fixture)
-- Reverse: drop function test.test_seed_team_scope(), test.test_reset_team_scope(uuid);
-- ============================================================================

begin;

create or replace function test.test_seed_team_scope()
returns jsonb
language plpgsql
security definer
set search_path = public, test, extensions
as $fn$
declare
  v_tl uuid := gen_random_uuid();
  v_sl uuid := gen_random_uuid();
  v_stamp text := substr(replace(gen_random_uuid()::text, '-', ''), 1, 8);
  v_tl_user text := 'qatl' || v_stamp;
  v_sl_user text := 'qats' || v_stamp;
  v_tl_pass text := 'tlpass123';
  v_sl_pass text := 'slpass123';
  v_lead uuid[] := array[gen_random_uuid(), gen_random_uuid(), gen_random_uuid()];
  v_batch uuid := gen_random_uuid();
  v_meeting uuid := gen_random_uuid();
begin
  perform test._guard();

  /* the two accounts */
  insert into auth.users (id, instance_id, aud, role, email, encrypted_password,
                          email_confirmed_at, created_at, updated_at,
                          raw_app_meta_data, raw_user_meta_data)
  values
    (v_tl, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
     v_tl_user || '@crm.local', crypt(v_tl_pass, gen_salt('bf')), now(), now(), now(),
     '{"provider":"email","providers":["email"]}'::jsonb, '{}'::jsonb),
    (v_sl, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
     v_sl_user || '@crm.local', crypt(v_sl_pass, gen_salt('bf')), now(), now(), now(),
     '{"provider":"email","providers":["email"]}'::jsonb, '{}'::jsonb);

  begin
    insert into auth.identities (id, provider_id, user_id, identity_data, provider,
                                 last_sign_in_at, created_at, updated_at)
    values
      (gen_random_uuid(), v_tl::text, v_tl, jsonb_build_object('sub', v_tl::text, 'email', v_tl_user || '@crm.local'), 'email', now(), now(), now()),
      (gen_random_uuid(), v_sl::text, v_sl, jsonb_build_object('sub', v_sl::text, 'email', v_sl_user || '@crm.local'), 'email', now(), now(), now());
  exception when others then
    raise warning 'auth.identities rows not written (%); the password grant does not need them', sqlerrm;
  end;

  insert into public.profiles (id, full_name, role_code, username, email, active)
  values (v_tl, 'QA team scope lead', 'team_lead', v_tl_user, v_tl_user || '@crm.local', true);

  insert into public.profiles (id, full_name, role_code, username, email, active, team_lead_id)
  values (v_sl, 'QA team scope seller', 'seller', v_sl_user, v_sl_user || '@crm.local', true, v_tl);

  /* three leads the seller owns, so the manager's lists have rows to carry */
  insert into public.leads (id, full_name, phone_e164, phone_raw, owner_id, source_seller_id, logged_by,
                            pool_flag, pull_count, entered_at)
  values
    (v_lead[1], 'QA team lead one',   '+2016' || lpad((floor(random() * 100000000))::int::text, 8, '0'), 'QA team lead one',   v_sl, v_sl, v_sl, false, 1, now() - interval '3 days'),
    (v_lead[2], 'QA team lead two',   '+2016' || lpad((floor(random() * 100000000))::int::text, 8, '0'), 'QA team lead two',   v_sl, v_sl, v_sl, false, 1, now() - interval '2 days'),
    (v_lead[3], 'QA team lead three', '+2016' || lpad((floor(random() * 100000000))::int::text, 8, '0'), 'QA team lead three', v_sl, v_sl, v_sl, false, 1, now() - interval '1 day');

  insert into public.batches (id, seller_id, size, status, opened_at)
  values (v_batch, v_sl, 3, 'open', now() - interval '1 day');
  insert into public.batch_leads (batch_id, lead_id)
  values (v_batch, v_lead[1]), (v_batch, v_lead[2]), (v_batch, v_lead[3]);

  insert into public.attempts (lead_id, seller_id, batch_id, channel, outcome, attempt_no, attempted_at, note)
  values (v_lead[1], v_sl, v_batch, 'call', 'interested', 1, now() - interval '1 day', 'QA team scope note');

  insert into public.meetings (id, lead_id, seller_id, scheduled_at, kind, held)
  values (v_meeting, v_lead[2], v_sl, now() + interval '1 day', 'visit', false);

  /* the results the manager's follow-up and future-interest lists read */
  insert into public.lead_state (lead_id, status_code, callback_at, updated_at)
  values (v_lead[1], 'interested', now() + interval '2 days', now()),
         (v_lead[2], 'meeting_set', null, now())
  on conflict (lead_id) do update
    set status_code = excluded.status_code, callback_at = excluded.callback_at, updated_at = now();

  return jsonb_build_object(
    'team_lead_id', v_tl, 'username', v_tl_user, 'password', v_tl_pass,
    'seller_id', v_sl, 'seller_username', v_sl_user, 'seller_password', v_sl_pass,
    'lead_ids', to_jsonb(v_lead), 'batch_id', v_batch, 'meeting_id', v_meeting);
end $fn$;

create or replace function test.test_reset_team_scope(p_team_lead uuid)
returns void
language plpgsql
security definer
set search_path = public, test
as $fn$
declare
  v_mark text;
  v_seller uuid;
begin
  perform test._guard();
  select p.full_name into v_mark from public.profiles p where p.id = p_team_lead;
  if v_mark is null then
    raise exception 'no such account, refusing to touch it: %', p_team_lead;
  end if;
  if v_mark <> 'QA team scope lead' then
    raise exception 'not an account this fixture made, refusing to delete: % (%)', p_team_lead, v_mark;
  end if;

  select p.id into v_seller from public.profiles p
   where p.team_lead_id = p_team_lead and p.full_name = 'QA team scope seller' limit 1;

  if v_seller is not null then
    delete from public.meetings where seller_id = v_seller;
    delete from public.attempts where seller_id = v_seller;
    delete from public.batch_leads where batch_id in (select b.id from public.batches b where b.seller_id = v_seller);
    delete from public.batches where seller_id = v_seller;
    delete from public.lead_events where lead_id in (select l.id from public.leads l where l.owner_id = v_seller);
    delete from public.lead_labels where lead_id in (select l.id from public.leads l where l.owner_id = v_seller);
    delete from public.lead_state where lead_id in (select l.id from public.leads l where l.owner_id = v_seller);
    delete from public.leads where owner_id = v_seller;
    delete from public.profiles where id = v_seller;
    begin
      delete from auth.identities where user_id = v_seller;
    exception when others then null;
    end;
    delete from auth.users where id = v_seller;
  end if;

  delete from public.profiles where id = p_team_lead;
  begin
    delete from auth.identities where user_id = p_team_lead;
  exception when others then null;
  end;
  delete from auth.users where id = p_team_lead;
end $fn$;

revoke execute on function test.test_seed_team_scope() from public, anon;
revoke execute on function test.test_reset_team_scope(uuid) from public, anon;
grant execute on function test.test_seed_team_scope() to authenticated;
grant execute on function test.test_reset_team_scope(uuid) to authenticated;

commit;
