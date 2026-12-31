-- ============================================================================
-- 0276_the_fixture_the_delete_rows_needed.sql
-- Status: not applied. Written for O-USERS-03.R2 and O-USERS-03.R5, the two delete rows whose
--   state is "an account that holds leads, a batch, an attempt and a meeting". Nothing in the
--   stack can put the world there without this: the suite may not borrow a real account to
--   delete, and deleting one it made through the screen leaves it holding nothing.
-- What it does: one test-only fixture, a throwaway seller with work to its name.
--
--   test.test_seed_delete_target()   an active seller called 'QA delete target', a password the
--                                    case can try to sign in with, two leads it owns with a
--                                    source attribution, one open batch holding both, an attempt
--                                    in that batch and a meeting on one lead.
--   test.test_reset_delete_target(uuid)  removes only what that seed made, and refuses any id
--                                    whose profile does not carry the marker name.
--
--   No product table, policy, trigger or grant changes. Every row written here is a row a person
--   writes through a screen: an account, two leads a seller pulled, a batch with its rows, an
--   attempt and a meeting. The rules the cases prove stay in the product.
-- Dependencies: 0082 (the guard, the schema and the grants), 0081 (the tables), 0092 (source
--   attribution and the pool columns), 0264 (the same auth-user insert, proven by the team-lead
--   fixture)
-- Reverse: drop function test.test_seed_delete_target(), test.test_reset_delete_target(uuid);
-- ============================================================================

begin;

create or replace function test.test_seed_delete_target()
returns jsonb
language plpgsql
security definer
set search_path = public, test, extensions
as $fn$
declare
  v_uid uuid := gen_random_uuid();
  v_user text := 'qadel' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 8);
  v_email text;
  v_pass text := 'deleteme1';
  v_lead_a uuid := gen_random_uuid();
  v_lead_b uuid := gen_random_uuid();
  v_batch uuid := gen_random_uuid();
  v_attempt bigint;
  v_meeting uuid := gen_random_uuid();
begin
  perform test._guard();
  v_email := v_user || '@crm.local';

  insert into auth.users (id, instance_id, aud, role, email, encrypted_password,
                          email_confirmed_at, created_at, updated_at,
                          raw_app_meta_data, raw_user_meta_data)
  values (v_uid, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
          v_email, crypt(v_pass, gen_salt('bf')), now(), now(), now(),
          '{"provider":"email","providers":["email"]}'::jsonb, '{}'::jsonb);

  /* the identity row is what GoTrue's own sign-up writes; a version whose identities table has
     a different shape must not stop the account from signing in by password */
  begin
    insert into auth.identities (id, provider_id, user_id, identity_data, provider,
                                 last_sign_in_at, created_at, updated_at)
    values (gen_random_uuid(), v_uid::text, v_uid,
            jsonb_build_object('sub', v_uid::text, 'email', v_email), 'email', now(), now(), now());
  exception when others then
    raise warning 'auth.identities row not written (%); the password grant does not need it', sqlerrm;
  end;

  insert into public.profiles (id, full_name, role_code, username, email, active)
  values (v_uid, 'QA delete target', 'seller', v_user, v_email, true);

  /* two leads the account owns, with the source attribution the delete has to leave alone */
  insert into public.leads (id, full_name, phone_e164, phone_raw, owner_id, source_seller_id, logged_by,
                            pool_flag, pull_count, entered_at)
  values
    (v_lead_a, 'QA delete lead A', '+2015' || lpad((floor(random() * 100000000))::int::text, 8, '0'),
     'QA delete lead A', v_uid, v_uid, v_uid, false, 1, now() - interval '2 days'),
    (v_lead_b, 'QA delete lead B', '+2015' || lpad((floor(random() * 100000000))::int::text, 8, '0'),
     'QA delete lead B', v_uid, v_uid, v_uid, false, 1, now() - interval '2 days');

  insert into public.batches (id, seller_id, size, status, opened_at)
  values (v_batch, v_uid, 2, 'open', now() - interval '1 day');
  insert into public.batch_leads (batch_id, lead_id) values (v_batch, v_lead_a), (v_batch, v_lead_b);

  insert into public.attempts (lead_id, seller_id, batch_id, channel, outcome, attempt_no, attempted_at)
  values (v_lead_a, v_uid, v_batch, 'call', 'interested', 1, now() - interval '1 day')
  returning id into v_attempt;

  insert into public.meetings (id, lead_id, seller_id, scheduled_at, kind, held)
  values (v_meeting, v_lead_b, v_uid, now() - interval '3 days', 'visit', true);

  return jsonb_build_object(
    'user_id', v_uid, 'username', v_user, 'password', v_pass, 'email', v_email,
    'lead_ids', jsonb_build_array(v_lead_a, v_lead_b), 'batch_id', v_batch,
    'attempt_id', v_attempt, 'meeting_id', v_meeting);
end $fn$;

create or replace function test.test_reset_delete_target(p_user uuid)
returns void
language plpgsql
security definer
set search_path = public, test
as $fn$
declare
  v_mark text;
begin
  perform test._guard();
  select p.full_name into v_mark from public.profiles p where p.id = p_user;
  if v_mark is null then
    raise exception 'no such account, refusing to touch it: %', p_user;
  end if;
  if v_mark <> 'QA delete target' then
    raise exception 'not an account this fixture made, refusing to delete: % (%)', p_user, v_mark;
  end if;

  delete from public.meetings  where seller_id = p_user;
  delete from public.attempts  where seller_id = p_user;
  delete from public.batch_leads where batch_id in (select b.id from public.batches b where b.seller_id = p_user);
  delete from public.batches   where seller_id = p_user;
  delete from public.lead_labels where lead_id in (select l.id from public.leads l where l.owner_id = p_user);
  delete from public.lead_state  where lead_id in (select l.id from public.leads l where l.owner_id = p_user);
  delete from public.leads     where owner_id = p_user;
  delete from public.profiles  where id = p_user;
  begin
    delete from auth.identities where user_id = p_user;
  exception when others then
    null;
  end;
  delete from auth.users where id = p_user;
end $fn$;

-- 0082 revoked execute from public and anon for the functions that existed then; a function
-- created later starts open, so the same lines are needed here.
revoke execute on function test.test_seed_delete_target() from public, anon;
revoke execute on function test.test_reset_delete_target(uuid) from public, anon;
grant execute on function test.test_seed_delete_target() to authenticated;
grant execute on function test.test_reset_delete_target(uuid) to authenticated;

commit;
