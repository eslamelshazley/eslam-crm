-- ============================================================================
-- 0207_the_signup_username_never_fails.sql
--
-- Status: applied to the live project on 2026-12-31.
--
-- What it does: makes public.handle_new_user unable to fail on the username format. The
-- trigger copied the email's local part straight into profiles.username, and 0156 added
-- profiles_username_format, which requires ^[a-z0-9._-]{3,32}$. A new user whose local part
-- was longer than 32 characters, or had an uppercase letter, a plus sign or anything else
-- outside that set, made the profile insert raise and took the signup down with it.
-- Now the local part is lowercased, characters outside the set are removed, the result is
-- cut to 32, and if what is left still does not satisfy the check the username falls back to
-- 'user-' plus the first twelve hex characters of the account id, which always satisfies it.
-- full_name, role_code, the on-conflict clause and the search_path are unchanged.
--
-- A new user failing to sign up is worse than an ugly username.
-- ============================================================================

begin;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path to 'public'
as $function$
declare
  v_name text;
begin
  v_name := coalesce(new.raw_user_meta_data->>'username', split_part(new.email, '@', 1));
  v_name := regexp_replace(lower(coalesce(v_name, '')), '[^a-z0-9._-]', '', 'g');
  if length(v_name) > 32 then
    v_name := left(v_name, 32);
  end if;
  if v_name !~ '^[a-z0-9._-]{3,32}$' then
    v_name := 'user-' || substr(replace(new.id::text, '-', ''), 1, 12);
  end if;

  insert into public.profiles (id, full_name, username, role_code)
  values (new.id,
          coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
          v_name,
          'seller')
  on conflict (id) do nothing;
  return new;
end;
$function$;

commit;
