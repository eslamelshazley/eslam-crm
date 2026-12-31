-- ============================================================================
-- 0271_a_freelancer_cannot_become_a_user.sql
-- Status: new, not applied
--
-- What it does
--   O-FREE-06.R1 refuses both directions: a user is not a freelancer, and a freelancer is
--   not a user. The register side has been enforced since 0093 and 0178 - crm_freelancer_save
--   refuses a phone that belongs to a live profile with refused:freelancer_is_user. This file
--   adds the other direction: a profile cannot be created with, or have its phone set to, a
--   number that is in the freelancer register. It raises the same code, so the app's dictionary
--   already carries the sentence (i18n.js:1114 English, :1405 Arabic).
--
-- Where the check sits, and why there
--   One BEFORE INSERT OR UPDATE OF phone_e164 trigger on public.profiles. That row is what an
--   account is, whichever path wrote it: handle_new_user at signup, the owner adding a user from
--   the Supabase dashboard, the app's own people screen (app.js:11053, crm-people.js:744 and
--   :775), or a test seed. A trigger on the row covers all of them without touching any of them.
--
--   handle_new_user is deliberately not replaced. 0207 made it unable to fail on the username
--   format, and a second rewrite of that function is a bigger risk than the guard is worth.
--   Nothing is dropped, no column changes, no screen changes: this file adds one function and
--   one trigger.
--
-- What it does not catch, said plainly
--   handle_new_user writes a profile with no phone, so a sign-up that carries a phone on the
--   auth row is not refused at that instant: the check reads profiles.phone_e164, and there is
--   nothing there yet. It refuses the moment the number is attached to the account, which is
--   when the overlap the requirement is about actually exists. Reading auth.users from the
--   trigger was considered and rejected: it needs a cross-schema grant on every profile write
--   and a missing grant would take the whole signup down with it.
--
-- What a person sees when it refuses
--   In the app's people screen: the sentence for the code, «الرقم ده لحساب مستخدم، مش فريلانسر»
--   (crm-people.js:284 errText maps refused:<code> through the dictionary). The older owner path
--   at app.js:11053 prints error.message as it comes, so there it reads refused:freelancer_is_user
--   - a pre-existing display difference in that screen, not something this file changes.
--   At signup the refusal never fires (no phone on the profile yet). In the Supabase dashboard
--   it arrives as a database error on the insert, in the dashboard's own error toast.
--
-- Behaviour changes to check before deploy
--   1. A profile row cannot carry a freelancer's number. Existing rows are not validated by a
--      trigger, and it only fires when phone_e164 is written, so no current row is touched.
--   2. An account whose phone already matches a freelancer keeps working; only a new write of
--      that same number would be refused.
--   3. The register-side refusal in crm_freelancer_save is untouched.
-- ============================================================================

begin;

create or replace function public.profiles_refuse_freelancer_phone()
returns trigger
language plpgsql
security definer
set search_path to 'public'
as $fn$
declare
  v_phone text;
begin
  v_phone := nullif(btrim(coalesce(new.phone_e164, '')), '');
  if v_phone is null then
    return new;
  end if;

  /* the register stores the number in one shape (crm_normalize_phone, 0093), so compare there */
  v_phone := public.crm_normalize_phone(v_phone);

  /* O-FREE-06.R1, the other direction: a number in the register is a person outside the
     company, and an account on that number would be the same person paid twice on one sale. */
  if exists (select 1 from public.freelancers f where f.phone_e164 = v_phone) then
    raise exception 'refused:%', 'freelancer_is_user' using errcode = 'P0001';
  end if;

  return new;
end $fn$;

drop trigger if exists profiles_refuse_freelancer_phone on public.profiles;
create trigger profiles_refuse_freelancer_phone
  before insert or update of phone_e164 on public.profiles
  for each row execute function public.profiles_refuse_freelancer_phone();

/* a trigger function is called by the system, never as an RPC: keep it off the API */
revoke all on function public.profiles_refuse_freelancer_phone() from public;
revoke all on function public.profiles_refuse_freelancer_phone() from anon;
revoke all on function public.profiles_refuse_freelancer_phone() from authenticated;

commit;

-- ============================================================================
-- Probes after applying, as the owner
--
--   -- 1. a number in the register cannot become an account's number
--   select public.crm_freelancer_save(null, 'QA فريلانسر للحظر', '01055550001', 'pct', 2, true);
--   --    (returns a freelancer_id; the phone is stored as +201055550001)
--   update public.profiles set phone_e164 = '+201055550001' where username = 'qa';
--   --    expected: ERROR refused:freelancer_is_user
--
--   -- 2. an ordinary number still saves
--   update public.profiles set phone_e164 = '+201055550002' where username = 'qa';
--   --    expected: UPDATE 1
--
--   -- 3. the register still refuses the other direction
--   select public.crm_freelancer_save(null, 'حساب', '01055550002', 'pct', 2, true);
--   --    expected: ERROR refused:freelancer_is_user (that number is now a user's)
--
--   -- 4. nothing existing was touched
--   select count(*) from public.profiles p
--     join public.freelancers f on f.phone_e164 = p.phone_e164;
--   --    expected: 0 before probe 1; a non-zero count is an overlap that already existed and
--   --    would only be refused on the next write of that number.
-- ============================================================================

-- ============================================================================
-- reverse
--
--   begin;
--     drop trigger if exists profiles_refuse_freelancer_phone on public.profiles;
--     drop function if exists public.profiles_refuse_freelancer_phone();
--   commit;
--   -- 0093 and 0178 stay as they are: the register-side refusal is not part of this file.
-- ============================================================================
