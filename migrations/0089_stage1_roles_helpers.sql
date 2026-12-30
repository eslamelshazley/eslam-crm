-- ============================================================================
-- 0089_stage1_roles_helpers.sql
-- Applied: 2026-12-30
-- Status: live
-- What it does: Stage 1 step 1: adds the profile columns stage 1 reads (deleted_at, load_cap, pool_days, cooling_hours) and the role helper predicates. Additive only.
-- Source file: 89_stage1_roles_helpers-f59b4dbe.sql (md5 3cb3d09e67fc9214566fce4bfbdfe794)
-- Committed verbatim below this header; only this block was added.
-- ============================================================================

-- ============================================================================
-- 89_stage1_roles_helpers.sql   (LLD section 8.1, migration 66 of the plan)
--
-- Stage 1, step 1: the fourth role's foundations. Additive only — nothing a
-- seller, team lead or owner can do today changes with this file.
--
-- What it adds:
--   * the profile columns stage 1 and stage 3 read: deleted_at, load_cap,
--     pool_days, cooling_hours
--   * the helper predicates of LLD 3.1 that do not exist yet:
--     is_company_wide(), my_team_lead_id(), same_team(uuid)
--
-- What it deliberately does NOT do here:
--   * is_staff() keeps its current definition. Today it returns true for
--     'seller' too, and several policies (labels, lists, resale_units,
--     resale_interests, routing, suppression, contact_requests) read it, so
--     narrowing it in the same breath as adding columns would change live
--     behaviour with nothing to catch it. The narrowing ships with the policy
--     rewrite, where each policy is rewritten to say what it means and the
--     seller flows are verified afterwards.
--
-- Reverse is at the bottom.
-- ============================================================================

begin;

-- ---- 1. the profile columns ------------------------------------------------
alter table public.profiles
  add column if not exists deleted_at     timestamptz,
  add column if not exists load_cap       integer,
  add column if not exists pool_days      integer,
  add column if not exists cooling_hours  integer;

comment on column public.profiles.deleted_at is
  'متى اتشال الحساب. الحساب المشال مش بيدخل ومش بياخد شغل.';
comment on column public.profiles.load_cap is
  'أقصى عدد ليدز مفتوحة مع البائع. فاضي = قيمة settings.load_cap.';
comment on column public.profiles.pool_days is
  'عدد أيام الليد في البول قبل ما يرجع لوحده. فاضي = settings.pool_days.';
comment on column public.profiles.cooling_hours is
  'ساعات التبريد بعد محاولة من غير رد. فاضي = settings.cooling_hours.';

-- ---- 2. the role check holds all four --------------------------------------
do $$
declare
  v_con text;
begin
  select con.conname into v_con
    from pg_constraint con
    join pg_class c on c.oid = con.conrelid
    join pg_namespace n on n.oid = c.relnamespace
   where n.nspname = 'public' and c.relname = 'profiles' and con.contype = 'c'
     and pg_get_constraintdef(con.oid) ilike '%role_code%'
   limit 1;

  if v_con is not null then
    execute format('alter table public.profiles drop constraint %I', v_con);
  end if;

  alter table public.profiles
    add constraint profiles_role_code_check
    check (role_code in ('owner','head_of_sales','team_lead','seller'));
end $$;

-- ---- 3. the helper predicates of 3.1 --------------------------------------
create or replace function public.is_company_wide()
returns boolean language sql stable security definer set search_path = public
as $$ select public.my_role() in ('head_of_sales','owner') $$;

create or replace function public.my_team_lead_id()
returns uuid language sql stable security definer set search_path = public
as $$ select coalesce(p.team_lead_id, p.id) from public.profiles p where p.id = auth.uid() $$;

create or replace function public.same_team(p_user uuid)
returns boolean language sql stable security definer set search_path = public
as $$
  select public.is_team_lead() and (
    p_user = auth.uid()
    or public.my_team_lead_id() = (select coalesce(p.team_lead_id, p.id) from public.profiles p where p.id = p_user)
  )
$$;

grant execute on function public.is_company_wide() to authenticated;
grant execute on function public.my_team_lead_id() to authenticated;
grant execute on function public.same_team(uuid) to authenticated;
revoke execute on function public.is_company_wide() from public, anon;
revoke execute on function public.my_team_lead_id() from public, anon;
revoke execute on function public.same_team(uuid) from public, anon;

commit;

-- ============================================================================
-- After applying, as qa:
--   select public.is_company_wide();   -- false for a seller
--   select public.my_team_lead_id();   -- the seller's own id when they lead nobody
--   select public.same_team(<a seller in my team>);
-- The gate for the next migration: no policy in public names a role code.
-- ============================================================================

-- reverse
-- begin;
--   drop function if exists public.same_team(uuid);
--   drop function if exists public.my_team_lead_id();
--   drop function if exists public.is_company_wide();
--   alter table public.profiles
--     drop column if exists cooling_hours,
--     drop column if exists pool_days,
--     drop column if exists load_cap,
--     drop column if exists deleted_at;
-- commit;
