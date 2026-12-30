-- ============================================================================
-- 0093_freelancers.sql
-- Applied: 2026-12-30
-- Status: live
-- What it does: Stage 1 step 4: the freelancer register, the lead's link to it, the payouts table the statement reads, and the two functions the app calls. Additive.
-- Source file: 93_freelancers-6fe105db.sql (md5 37ebd0d08a71fac3e99d3378c0d7b77a)
-- Committed verbatim below this header; only this block was added.
-- ============================================================================

-- ============================================================================
-- 93_freelancers.sql   (LLD 8.1, migration 69 of the plan)
--
-- Stage 1, step 4: the freelancer register, the lead's link to it, the payouts
-- table the statement will read, and the two functions the app calls.
-- Additive: new tables and one nullable column, nothing rewritten.
-- ============================================================================

begin;

-- ---- 1. the register -------------------------------------------------------
create table if not exists public.freelancers (
  id           uuid primary key default gen_random_uuid(),
  name         text not null,
  phone_e164   text not null,
  term_kind    text not null,
  term_value   numeric(12,2) not null,
  active       boolean not null default true,
  created_by   uuid not null references public.profiles(id),
  updated_by   uuid references public.profiles(id),
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  constraint freelancers_name_len  check (length(btrim(name)) between 1 and 120),
  constraint freelancers_phone_ok  check (phone_e164 ~ '^\+[1-9][0-9]{7,14}$'),
  constraint freelancers_term_kind check (term_kind in ('pct','fixed')),
  constraint freelancers_term_pos  check (term_value > 0),
  constraint freelancers_term_pct  check (term_kind <> 'pct' or term_value <= 100)
);

create unique index if not exists freelancers_phone on public.freelancers (phone_e164);

-- ---- 2. the payouts --------------------------------------------------------
create table if not exists public.freelancer_payouts (
  id            uuid primary key default gen_random_uuid(),
  freelancer_id uuid not null references public.freelancers(id) on delete restrict,
  period_month  date not null,
  seq           integer not null default 1,
  amount        numeric(14,2) not null,
  paid_at       timestamptz,
  paid_by       uuid references public.profiles(id),
  created_by    uuid not null references public.profiles(id),
  created_at    timestamptz not null default now(),
  constraint fp_month_first check (date_trunc('month', period_month)::date = period_month),
  constraint fp_seq_pos     check (seq >= 1),
  constraint fp_amount_pos  check (amount >= 0),
  constraint fp_paid_pair   check ((paid_at is null) = (paid_by is null)),
  constraint fp_unique      unique (freelancer_id, period_month, seq)
);

-- ---- 3. the lead's link to it ---------------------------------------------
alter table public.leads
  add column if not exists freelancer_id uuid references public.freelancers(id) on delete restrict;

create index if not exists leads_freelancer on public.leads (freelancer_id) where freelancer_id is not null;

-- ---- 4. policies: the register is the managers' business -------------------
alter table public.freelancers        enable row level security;
alter table public.freelancer_payouts enable row level security;
alter table public.freelancers        force  row level security;
alter table public.freelancer_payouts force  row level security;

drop policy if exists freelancers_read on public.freelancers;
create policy freelancers_read on public.freelancers for select to authenticated
  using (auth.uid() is not null);

drop policy if exists freelancers_write on public.freelancers;
create policy freelancers_write on public.freelancers for all to authenticated
  using (public.is_company_wide()) with check (public.is_company_wide());

drop policy if exists fp_read on public.freelancer_payouts;
create policy fp_read on public.freelancer_payouts for select to authenticated
  using (public.is_company_wide());

drop policy if exists fp_write on public.freelancer_payouts;
create policy fp_write on public.freelancer_payouts for all to authenticated
  using (public.is_company_wide()) with check (public.is_company_wide());

-- ---- 5. the two functions the app calls -----------------------------------
create or replace function public.crm_normalize_phone(p_raw text)
returns text language plpgsql immutable
as $fn$
declare v text := regexp_replace(coalesce(p_raw, ''), '[^0-9+]', '', 'g');
begin
  if v like '+%' then return v; end if;
  if v like '00%' then return '+' || substr(v, 3); end if;
  if v like '0%' then return '+20' || substr(v, 2); end if;
  if length(v) = 10 and v like '1%' then return '+20' || v; end if;
  return '+' || v;
end $fn$;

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

  return jsonb_build_object('freelancer_id', v_id, 'phone_e164', v_phone);
end $fn$;

grant execute on function public.crm_normalize_phone(text) to authenticated;
grant execute on function public.crm_freelancer_save(uuid,text,text,text,numeric,boolean) to authenticated;
revoke execute on function public.crm_freelancer_save(uuid,text,text,text,numeric,boolean) from public, anon;

commit;

-- ============================================================================
-- After applying, as qa (a seller) — the first two must be refused:
--   select public.crm_freelancer_save(null,'x','01012345678','pct',5,true);   -- refused, not company-wide
-- As the owner:
--   select public.crm_freelancer_save(null,'سمير','01012345678','pct',5,true); -- created, phone +201012345678
--   select public.crm_freelancer_save(null,'سمير تاني','01012345678','pct',5,true); -- refused, phone taken
--   select public.crm_freelancer_save(null,'بدون','01099999999','pct',120,true);   -- refused, over 100
-- ============================================================================

-- reverse
-- begin;
--   drop function if exists public.crm_freelancer_save(uuid,text,text,text,numeric,boolean);
--   drop function if exists public.crm_normalize_phone(text);
--   drop index if exists public.leads_freelancer;
--   alter table public.leads drop column if exists freelancer_id;
--   drop table if exists public.freelancer_payouts;
--   drop table if exists public.freelancers;
-- commit;
