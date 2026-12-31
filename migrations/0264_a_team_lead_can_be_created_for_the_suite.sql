-- ============================================================================
-- 0264_a_team_lead_can_be_created_for_the_suite.sql
-- Status: not applied to live by this branch. Numbered 0264 by the writer on 31 December 2026
--   (the ledger's highest is 0263).
-- What it does: adds one test-only function, test.test_create_team_lead(username, password), so
--   the suite can have a team-lead identity at all. A team lead is the one role in the product
--   with no test account, and rows keep stopping there (S-LABEL-03.R6, and the shares-only
--   dialog several other rows need).
--   It creates an auth user the app's own sign-in accepts (email is username + '@crm.local',
--   which is what app.js builds) and the profile row behind it, with role_code 'team_lead'.
--   It writes rows only: no product table, column, policy, trigger or grant changes. The
--   auth.users row is unavoidable, because a profile without a login cannot be signed in as,
--   and that is exactly what a test identity needs.
--   The password is a parameter and never appears in this file or in any other: whoever
--   provisions the account runs the function once with a password they choose, and puts the
--   same two values in the suite's .env as E2E_TL_USERNAME and E2E_TL_PASSWORD.
--   The function refuses to run twice on the same username, so a second run cannot quietly
--   change the password of an account a case depends on.
-- Dependencies: 0082 (the guard, the schema and the grants), 0081 (the profiles table)
-- Reverse: delete the profile and the auth user the function made, then drop the function.
-- ============================================================================

begin;

-- crypt() and gen_salt() are pgcrypto's, which Supabase keeps in the extensions schema; the
-- function's search_path names it, and this only creates the extension if the database has not
do $do$
begin
  if not exists (select 1 from pg_extension where extname = 'pgcrypto') then
    create extension pgcrypto with schema extensions;
  end if;
end $do$;

create or replace function test.test_create_team_lead(
  p_username text,
  p_password text,
  p_full_name text default 'QA team lead'
)
returns jsonb
language plpgsql
security definer
set search_path = public, test, extensions
as $fn$
declare
  v_uid uuid := gen_random_uuid();
  v_user text := lower(trim(coalesce(p_username, '')));
  v_email text;
begin
  perform test._guard();
  if v_user = '' then raise exception 'username required'; end if;
  if coalesce(p_password, '') = '' then raise exception 'password required'; end if;
  v_email := v_user || '@crm.local';
  if exists (select 1 from auth.users u where u.email = v_email) then
    raise exception 'an account for % already exists', v_email;
  end if;

  insert into auth.users (id, instance_id, aud, role, email, encrypted_password,
                          email_confirmed_at, created_at, updated_at,
                          raw_app_meta_data, raw_user_meta_data)
  values (v_uid, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
          v_email, crypt(p_password, gen_salt('bf')), now(), now(), now(),
          '{"provider":"email","providers":["email"]}'::jsonb, '{}'::jsonb);

  /* the identity row is what GoTrue's own sign-up writes; the password grant reads auth.users
     alone, so a version whose identities table has a different shape must not stop the account
     from working */
  begin
    insert into auth.identities (id, provider_id, user_id, identity_data, provider,
                                 last_sign_in_at, created_at, updated_at)
    values (gen_random_uuid(), v_uid::text, v_uid,
            jsonb_build_object('sub', v_uid::text, 'email', v_email), 'email', now(), now(), now());
  exception when others then
    raise warning 'auth.identities row not written (%); the password grant does not need it', sqlerrm;
  end;

  insert into public.profiles (id, full_name, role_code, username, email, active)
  values (v_uid, coalesce(nullif(trim(coalesce(p_full_name, '')), ''), 'QA team lead'),
          'team_lead', v_user, v_email, true);

  return jsonb_build_object('user_id', v_uid, 'username', v_user, 'email', v_email,
                            'role_code', 'team_lead');
end $fn$;

-- 0082 revoked execute from public and anon for the functions that existed then; a function
-- created later starts open, so the same lines are needed here.
revoke execute on function test.test_create_team_lead(text, text, text) from public, anon;
grant execute on function test.test_create_team_lead(text, text, text) to authenticated;

commit;
