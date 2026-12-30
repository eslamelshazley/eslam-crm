-- ============================================================================
-- 0178_the_last_policy_and_check_rows.sql
--
-- Status: applied on the scratch chain only. Not deployed, not pushed.
--
-- What it does
--   Five small rows that are one line each: two tables readable by anyone including
--   an anonymous caller, one insert policy that lets a caller claim another person's
--   fault, two columns with no bounds, and a freelancer register that accepts a
--   user's own phone number.
--
-- Closes
--   LLD-337  lead_status select is auth.uid() is not null
--   LLD-404  office_points select is auth.uid() is not null
--   LLD-419  ops_faults insert is the caller's own failure only
--   LLD-218  profiles.pool_days is checked between 1 and 365
--   LLD-105  payment_type is one of three values or null
--   LLD-473  a freelancer whose phone is a user account is refused freelancer_is_user
--   LLD-1259 and a freelancer is never a user, nor a user a freelancer
--
-- Design references
--   S-LEAD-02.R1, S-ATT-01.R1, O-OPS-02.R1, S-PIPE-22.R1, S-LEAD-11.R1, O-FREE-06.R1
--
-- Dependencies
--   0081 (lead_status, office_points, ops_faults, lead_state, resale_units), 0157
--   (crm_freelancer_save)
--
-- Behaviour changes to check before deploy
--   1. lead_status and office_points stop being readable by an anonymous caller. Every
--      screen is behind a sign-in.
--   2. ops_faults can only be inserted with actor_id = auth.uid(). crm_fault is a
--      definer function and sets it from auth.uid(), so it is unaffected.
--   3. An existing profiles.pool_days or payment_type outside the bounds makes its
--      constraint fail to apply; the reverse block carries the selects.
--   4. The freelancer register refuses a phone that belongs to a user account, with
--      refused:freelancer_is_user.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- LLD-337, LLD-404 — two tables closed to anonymous callers
-- ----------------------------------------------------------------------------

drop policy if exists status_read on public.lead_status;
create policy status_read on public.lead_status for select to authenticated
  using (auth.uid() is not null);

drop policy if exists office_points_read on public.office_points;
create policy office_points_read on public.office_points for select to authenticated
  using (auth.uid() is not null);

-- ----------------------------------------------------------------------------
-- LLD-419 — a fault is the caller's own
-- ----------------------------------------------------------------------------

drop policy if exists ops_faults_insert on public.ops_faults;
create policy ops_faults_insert on public.ops_faults for insert to authenticated
  with check (actor_id = auth.uid());

-- ----------------------------------------------------------------------------
-- LLD-218 — the pool window has bounds
-- ----------------------------------------------------------------------------

alter table public.profiles drop constraint if exists profiles_pool_days_check;
alter table public.profiles
  add constraint profiles_pool_days_check check (pool_days is null or (pool_days between 1 and 365));

-- ----------------------------------------------------------------------------
-- LLD-105 — payment_type is one of three values or null
-- ----------------------------------------------------------------------------

alter table public.lead_state drop constraint if exists lead_state_payment_type_check;
alter table public.lead_state
  add constraint lead_state_payment_type_check
  check (payment_type is null or payment_type in ('cash', 'installment', 'unknown'));

alter table public.resale_units drop constraint if exists resale_units_payment_type_check;
alter table public.resale_units
  add constraint resale_units_payment_type_check
  check (payment_type is null or payment_type in ('cash', 'installment', 'unknown'));

-- ----------------------------------------------------------------------------
-- LLD-473, LLD-1259 — a freelancer is not a user
-- ----------------------------------------------------------------------------

create or replace function public.crm_freelancer_save(
  p_id uuid default null,
  p_name text default null,
  p_phone text default null,
  p_term_kind text default null,
  p_term_value numeric default null,
  p_active boolean default true
) returns jsonb
language plpgsql security definer set search_path = public
as $fn$
declare
  v_me uuid := auth.uid();
  v_phone text;
  v_id uuid;
begin
  if v_me is null then raise exception 'not_authenticated'; end if;
  if not public.is_company_wide() then
    raise exception 'تسجيل الفريلانسر لصاحب الشركة أو الهيد أوف سيلز';
  end if;

  if coalesce(btrim(p_name), '') = '' then raise exception 'اسم الفريلانسر مطلوب'; end if;
  v_phone := public.crm_normalize_phone(p_phone);
  if v_phone !~ '^\+[1-9][0-9]{7,14}$' then raise exception 'رقم تليفون الفريلانسر مش مظبوط'; end if;
  if p_term_kind not in ('pct','fixed') then raise exception 'نوع النسبة لازم يكون pct أو fixed'; end if;
  if coalesce(p_term_value, 0) <= 0 then raise exception 'قيمة النسبة لازم تكون أكبر من صفر'; end if;
  if p_term_kind = 'pct' and p_term_value > 100 then raise exception 'النسبة المئوية مش أكتر من 100'; end if;

  -- LLD-473, LLD-1259: a phone that belongs to a user account is not a freelancer.
  if exists (select 1 from public.profiles p
              where p.phone_e164 = v_phone
                and p.deleted_at is null) then
    raise exception 'refused:%', 'freelancer_is_user' using errcode = 'P0001';
  end if;

  if exists (select 1 from public.freelancers f
              where f.phone_e164 = v_phone and (p_id is null or f.id <> p_id)) then
    raise exception 'رقم التليفون ده مسجل لفريلانسر تاني';
  end if;

  if p_id is null then
    insert into public.freelancers (name, phone_e164, term_kind, term_value, active, created_by)
    values (btrim(p_name), v_phone, p_term_kind, p_term_value, coalesce(p_active, true), v_me)
    returning id into v_id;
  else
    update public.freelancers
       set name = btrim(p_name), phone_e164 = v_phone, term_kind = p_term_kind,
           term_value = p_term_value, active = coalesce(p_active, true),
           updated_by = v_me, updated_at = now()
     where id = p_id
     returning id into v_id;
    if v_id is null then raise exception 'الفريلانسر مش موجود'; end if;
  end if;

  /* LLD-1253: the money table and the rate table are both read by the reports, and a
     change to either is an account-log entry like every other one (0113 calls the same
     writer for the payouts). The row records which of the two writes happened. */
  perform public.crm_audit_write(
    'account', 'freelancers', v_id,
    case when coalesce(p_id, null) is null then 'created' else 'record' end,
    null, btrim(p_name),
    jsonb_build_object('phone_e164', v_phone, 'term_kind', p_term_kind,
                       'term_value', p_term_value, 'active', p_active));

  return jsonb_build_object('freelancer_id', v_id, 'phone_e164', v_phone);
end $fn$;

-- ============================================================================
-- reverse
--
--   drop policy if exists status_read on public.lead_status;
--   create policy status_read on public.lead_status for select using (true);
--   drop policy if exists office_points_read on public.office_points;
--   create policy office_points_read on public.office_points for select using (true);
--   drop policy if exists ops_faults_insert on public.ops_faults;
--   create policy ops_faults_insert on public.ops_faults for insert with check (true);
--   alter table public.profiles     drop constraint if exists profiles_pool_days_check;
--   alter table public.lead_state   drop constraint if exists lead_state_payment_type_check;
--   alter table public.resale_units drop constraint if exists resale_units_payment_type_check;
--   and re-apply 0157:100-190 for crm_freelancer_save.
--   -- before applying, check the data:
--   -- select id, pool_days from public.profiles where pool_days is not null and (pool_days < 1 or pool_days > 365);
--   -- select lead_id, payment_type from public.lead_state where payment_type not in ('cash','installment','unknown') and payment_type is not null;
--   -- select id, payment_type from public.resale_units where payment_type not in ('cash','installment','unknown') and payment_type is not null;
-- ============================================================================
