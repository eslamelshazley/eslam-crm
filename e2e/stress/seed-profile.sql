-- seed-profile.sql — the Q4 stress profile: 50 sellers, 25,000 leads.
--
-- Run it against the database the deployment under test talks to, as a role that may write
-- auth.users (a direct connection, not the anon key):
--   psql "$DATABASE_URL" -v sellers=50 -v leads=25000 -f e2e/stress/seed-profile.sql
--
-- It is idempotent: sellers are matched by username, leads by phone, so a second run adds
-- nothing. Everything it writes is named 'STRESS ', so a profile can be told apart from real
-- data and removed with the last statement in this file.
--
-- Why the numbers: O-PERF-01.R1 / Q4 fix the profile at 50 sellers and 25,000 leads. The case
-- in req/stress.spec.ts refuses to run unless it finds both, so a run on an empty database is a
-- skip, not a fast pass.

\if :{?sellers}
\else
  \set sellers 50
\endif
\if :{?leads}
\else
  \set leads 25000
\endif

begin;

/* pgcrypto lives in the extensions schema on Supabase and may live in public elsewhere;
   a search_path that names a schema the database does not have is ignored, not an error */
set search_path = public, extensions, auth, pg_temp;

create temporary table _stress_params on commit drop as
  select :sellers::int as sellers, :leads::int as leads;

-- 1. the sellers: a login each, and a profile the app can sign in with
do $$
declare
  v_sellers int;
  v_pw text := crypt('stresspass123', gen_salt('bf'));
  i int;
  v_id uuid;
begin
  select sellers into v_sellers from _stress_params;
  for i in 1..v_sellers loop
    select u.id into v_id from auth.users u where u.email = 'stress' || lpad(i::text, 2, '0') || '@crm.local';
    if v_id is null then
      v_id := gen_random_uuid();
      insert into auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
                              created_at, updated_at, raw_app_meta_data, raw_user_meta_data,
                              confirmation_token, recovery_token, email_change, email_change_token_new,
                              phone_change, phone_change_token)
      values ('00000000-0000-0000-0000-000000000000', v_id, 'authenticated', 'authenticated',
              'stress' || lpad(i::text, 2, '0') || '@crm.local', v_pw, now(), now(), now(),
              jsonb_build_object('provider','email','providers',jsonb_build_array('email')),
              jsonb_build_object('username','stress' || lpad(i::text, 2, '0')),
              '', '', '', '', '', '');
      insert into auth.identities (id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
      values (gen_random_uuid(), v_id, v_id::text,
              jsonb_build_object('sub', v_id::text, 'email', 'stress' || lpad(i::text, 2, '0') || '@crm.local'),
              'email', now(), now(), now());
    end if;
    insert into public.profiles (id, full_name, role_code, username, email, active)
    values (v_id, 'STRESS seller ' || i, 'seller', 'stress' || lpad(i::text, 2, '0'),
            'stress' || lpad(i::text, 2, '0') || '@crm.local', true)
    on conflict (id) do update set role_code = 'seller', active = true, deleted_at = null;
  end loop;
end $$;

-- 2. the leads, spread evenly over the sellers
insert into public.leads (full_name, phone_e164, phone_raw, owner_id, logged_by, project, source_text)
select 'STRESS lead ' || g,
       '+2012' || lpad(g::text, 8, '0'),
       '+2012',
       p.id,
       p.id,
       'STRESS project ' || (1 + (g % 7)),
       'STRESS'
  from generate_series(1, :leads) g
  join lateral (
    select id from public.profiles
     where username like 'stress%'
     order by username
     offset (g % :sellers) limit 1
  ) p on true
on conflict (phone_e164) do nothing;

insert into public.lead_state (lead_id, status_code, updated_by)
select l.id, 'new', l.owner_id
  from public.leads l
 where l.full_name like 'STRESS lead %'
on conflict (lead_id) do nothing;

commit;

select (select count(*) from public.profiles where username like 'stress%') as sellers,
       (select count(*) from public.leads where full_name like 'STRESS lead %') as leads;

-- To remove the profile again:
--   delete from public.lead_state where lead_id in (select id from public.leads where full_name like 'STRESS lead %');
--   delete from public.leads where full_name like 'STRESS lead %';
--   delete from public.profiles where username like 'stress%';
--   delete from auth.users where email like 'stress%@crm.local';
