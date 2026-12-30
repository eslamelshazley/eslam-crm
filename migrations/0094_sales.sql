-- ============================================================================
-- 0094_sales.sql
-- Applied: 2026-12-30
-- Status: live
-- What it does: Stage 1 step 5: the sale, its split, the history of every split change, and the three functions that are the only writers; the arithmetic is held by constraints.
-- Source file: 94_sales-d9a2a246.sql (md5 7761f58181e1280251c22f230628a6bb)
-- Committed verbatim below this header; only this block was added.
-- ============================================================================

-- ============================================================================
-- 94_sales.sql   (LLD 8.1, migration 70 of the plan)
--
-- Stage 1, step 5: the sale, its split, the history of every split change, and
-- the three functions that are the only writers. Additive.
--
-- The arithmetic is held by constraints, not by hope: the two percentages add
-- to 100 and each commission equals its share of the amount, so a hand edit
-- cannot break the figures a report will later read.
-- ============================================================================

begin;

-- ---- 1. the sale -----------------------------------------------------------
create table if not exists public.sales (
  id                    uuid primary key default gen_random_uuid(),
  lead_id               uuid not null references public.leads(id) on delete cascade,
  unit_id               uuid references public.resale_units(id) on delete set null,
  amount                numeric(14,2) not null,
  sale_date             date not null default (now() at time zone 'Africa/Cairo')::date,
  closing_seller_id     uuid not null references public.profiles(id) on delete restrict,
  source_seller_id      uuid references public.profiles(id) on delete set null,
  split_pct_closing     numeric(5,2)  not null default 100,
  split_pct_source      numeric(5,2)  not null default 0,
  commission_closing    numeric(14,2) not null,
  commission_source     numeric(14,2) not null,
  freelancer_id         uuid references public.freelancers(id) on delete restrict,
  freelancer_term_kind  text,
  freelancer_term_value numeric(12,2),
  freelancer_commission numeric(14,2) not null default 0,
  freelancer_payout_id  uuid references public.freelancer_payouts(id) on delete set null,
  created_by            uuid not null references public.profiles(id),
  created_at            timestamptz not null default now(),
  updated_at            timestamptz not null default now(),
  updated_by            uuid references public.profiles(id),
  constraint sales_lead_unique   unique (lead_id),
  constraint sales_amount_pos    check (amount > 0),
  constraint sales_pct_range     check (split_pct_closing between 0 and 100 and split_pct_source between 0 and 100),
  constraint sales_pct_sum       check (split_pct_closing + split_pct_source = 100),
  constraint sales_comm_closing  check (commission_closing >= 0 and commission_closing = round(amount * split_pct_closing / 100, 2)),
  constraint sales_comm_source   check (commission_source >= 0 and commission_source = round(amount * split_pct_source / 100, 2)),
  constraint sales_fl_kind       check (freelancer_term_kind is null or freelancer_term_kind in ('pct','fixed')),
  constraint sales_fl_value      check (freelancer_term_value is null or freelancer_term_value >= 0),
  constraint sales_fl_comm       check (freelancer_commission >= 0)
);

create index if not exists sales_lead      on public.sales (lead_id);
create index if not exists sales_closing   on public.sales (closing_seller_id);
create index if not exists sales_date_idx  on public.sales (sale_date);
create index if not exists sales_fl        on public.sales (freelancer_id) where freelancer_id is not null;

-- ---- 2. every split change leaves a row ------------------------------------
create table if not exists public.sale_split_history (
  id                     bigint generated always as identity primary key,
  sale_id                uuid not null references public.sales(id) on delete cascade,
  changed_by             uuid not null references public.profiles(id),
  changed_at             timestamptz not null default now(),
  old_pct_closing        numeric(5,2)  not null,
  new_pct_closing        numeric(5,2)  not null,
  old_commission_closing numeric(14,2) not null,
  new_commission_closing numeric(14,2) not null,
  old_commission_source  numeric(14,2) not null,
  new_commission_source  numeric(14,2) not null
);

create index if not exists ssh_sale on public.sale_split_history (sale_id, changed_at desc);

-- ---- 3. policies: a sale is written only by its functions ------------------
alter table public.sales               enable row level security;
alter table public.sale_split_history  enable row level security;
alter table public.sales               force  row level security;
alter table public.sale_split_history  force  row level security;

drop policy if exists sales_read on public.sales;
create policy sales_read on public.sales for select to authenticated
  using (public.can_view_lead(lead_id));

drop policy if exists sales_write on public.sales;
create policy sales_write on public.sales for all to authenticated
  using (false) with check (false);

drop policy if exists ssh_read on public.sale_split_history;
create policy ssh_read on public.sale_split_history for select to authenticated
  using (exists (select 1 from public.sales s where s.id = sale_split_history.sale_id and public.can_view_lead(s.lead_id)));

drop policy if exists ssh_write on public.sale_split_history;
create policy ssh_write on public.sale_split_history for all to authenticated
  using (false) with check (false);

-- ---- 4. the arithmetic in one place ---------------------------------------
create or replace function public.crm_sale_commission(p_amount numeric, p_pct numeric)
returns numeric language sql immutable
as $$ select round(coalesce(p_amount,0) * coalesce(p_pct,0) / 100, 2) $$;

-- ---- 5. create a sale ------------------------------------------------------
create or replace function public.crm_create_sale(
  p_lead_id uuid,
  p_amount numeric,
  p_split_pct_closing numeric default 100,
  p_unit_id uuid default null,
  p_freelancer_id uuid default null,
  p_sale_date date default null
) returns jsonb
language plpgsql security definer set search_path = public
as $fn$
declare
  v_me uuid := auth.uid();
  v_lead public.leads;
  v_fl public.freelancers;
  v_id uuid;
  v_close numeric := coalesce(p_split_pct_closing, 100);
  v_source_pct numeric;
  v_cc numeric; v_cs numeric; v_flc numeric := 0;
begin
  if v_me is null then raise exception 'not_authenticated'; end if;
  select * into v_lead from public.leads where id = p_lead_id;
  if v_lead.id is null then raise exception 'الليد مش موجود'; end if;
  if not public.can_view_lead(p_lead_id) then raise exception 'not_allowed'; end if;
  if coalesce(p_amount,0) <= 0 then raise exception 'قيمة البيع لازم تكون أكبر من صفر'; end if;
  if v_close < 0 or v_close > 100 then raise exception 'نسبة البائع لازم تكون بين 0 و 100'; end if;
  if exists (select 1 from public.sales where lead_id = p_lead_id) then
    raise exception 'الليد ده عليه بيعة مسجلة بالفعل';
  end if;

  v_source_pct := 100 - v_close;
  v_cc := public.crm_sale_commission(p_amount, v_close);
  v_cs := public.crm_sale_commission(p_amount, v_source_pct);

  if p_freelancer_id is not null then
    select * into v_fl from public.freelancers where id = p_freelancer_id and active;
    if v_fl.id is null then raise exception 'الفريلانسر مش موجود أو مش نشط'; end if;
    v_flc := case when v_fl.term_kind = 'pct'
                  then public.crm_sale_commission(p_amount, v_fl.term_value)
                  else round(v_fl.term_value, 2) end;
  end if;

  insert into public.sales (
    lead_id, unit_id, amount, sale_date, closing_seller_id, source_seller_id,
    split_pct_closing, split_pct_source, commission_closing, commission_source,
    freelancer_id, freelancer_term_kind, freelancer_term_value, freelancer_commission, created_by)
  values (p_lead_id, p_unit_id, p_amount, coalesce(p_sale_date, (now() at time zone 'Africa/Cairo')::date),
          coalesce(v_lead.owner_id, v_me), v_lead.source_seller_id,
          v_close, v_source_pct, v_cc, v_cs,
          p_freelancer_id, v_fl.term_kind, v_fl.term_value, v_flc, v_me)
  returning id into v_id;

  return jsonb_build_object('sale_id', v_id, 'commission_closing', v_cc,
                            'commission_source', v_cs, 'freelancer_commission', v_flc,
                            'net_to_company', round(p_amount - v_cc - v_cs - v_flc, 2));
end $fn$;

-- ---- 6. change the split, and record it -----------------------------------
create or replace function public.crm_set_sale_split(
  p_sale_id uuid,
  p_split_pct_closing numeric
) returns jsonb
language plpgsql security definer set search_path = public
as $fn$
declare
  v_me uuid := auth.uid();
  v_s public.sales;
  v_pct numeric := coalesce(p_split_pct_closing, 100);
  v_source numeric;
  v_cc numeric; v_cs numeric;
begin
  if v_me is null then raise exception 'not_authenticated'; end if;
  if not public.is_company_wide() then raise exception 'تغيير النسبة لصاحب الشركة أو الهيد أوف سيلز'; end if;
  select * into v_s from public.sales where id = p_sale_id;
  if v_s.id is null then raise exception 'البيعة مش موجودة'; end if;
  if v_pct < 0 or v_pct > 100 then raise exception 'نسبة البائع لازم تكون بين 0 و 100'; end if;

  v_source := 100 - v_pct;
  v_cc := public.crm_sale_commission(v_s.amount, v_pct);
  v_cs := public.crm_sale_commission(v_s.amount, v_source);

  insert into public.sale_split_history (sale_id, changed_by,
      old_pct_closing, new_pct_closing, old_commission_closing, new_commission_closing,
      old_commission_source, new_commission_source)
  values (p_sale_id, v_me, v_s.split_pct_closing, v_pct,
          v_s.commission_closing, v_cc, v_s.commission_source, v_cs);

  update public.sales
     set split_pct_closing = v_pct, split_pct_source = v_source,
         commission_closing = v_cc, commission_source = v_cs,
         updated_at = now(), updated_by = v_me
   where id = p_sale_id;

  return jsonb_build_object('sale_id', p_sale_id, 'split_pct_closing', v_pct,
                            'commission_closing', v_cc, 'commission_source', v_cs);
end $fn$;

-- ---- 7. correct a sale ----------------------------------------------------
create or replace function public.crm_update_sale(
  p_sale_id uuid,
  p_amount numeric default null,
  p_unit_id uuid default null,
  p_freelancer_id uuid default null,
  p_sale_date date default null
) returns jsonb
language plpgsql security definer set search_path = public
as $fn$
declare
  v_me uuid := auth.uid();
  v_s public.sales;
  v_amount numeric;
  v_fl public.freelancers;
  v_flc numeric;
begin
  if v_me is null then raise exception 'not_authenticated'; end if;
  select * into v_s from public.sales where id = p_sale_id;
  if v_s.id is null then raise exception 'البيعة مش موجودة'; end if;
  if not (public.is_company_wide() or v_s.closing_seller_id = v_me) then raise exception 'not_allowed'; end if;

  v_amount := coalesce(p_amount, v_s.amount);
  if v_amount <= 0 then raise exception 'قيمة البيع لازم تكون أكبر من صفر'; end if;

  v_flc := v_s.freelancer_commission;
  if p_freelancer_id is not null then
    select * into v_fl from public.freelancers where id = p_freelancer_id and active;
    if v_fl.id is null then raise exception 'الفريلانسر مش موجود أو مش نشط'; end if;
    v_flc := case when v_fl.term_kind = 'pct'
                  then public.crm_sale_commission(v_amount, v_fl.term_value)
                  else round(v_fl.term_value, 2) end;
  end if;

  update public.sales
     set amount = v_amount,
         unit_id = coalesce(p_unit_id, unit_id),
         freelancer_id = coalesce(p_freelancer_id, freelancer_id),
         freelancer_term_kind = coalesce(v_fl.term_kind, freelancer_term_kind),
         freelancer_term_value = coalesce(v_fl.term_value, freelancer_term_value),
         freelancer_commission = v_flc,
         sale_date = coalesce(p_sale_date, sale_date),
         commission_closing = public.crm_sale_commission(v_amount, split_pct_closing),
         commission_source = public.crm_sale_commission(v_amount, split_pct_source),
         updated_at = now(), updated_by = v_me
   where id = p_sale_id;

  return jsonb_build_object('sale_id', p_sale_id, 'amount', v_amount,
                            'commission_closing', public.crm_sale_commission(v_amount, v_s.split_pct_closing),
                            'freelancer_commission', v_flc);
end $fn$;

grant execute on function public.crm_sale_commission(numeric, numeric) to authenticated;
grant execute on function public.crm_create_sale(uuid,numeric,numeric,uuid,uuid,date) to authenticated;
grant execute on function public.crm_set_sale_split(uuid,numeric) to authenticated;
grant execute on function public.crm_update_sale(uuid,numeric,uuid,uuid,date) to authenticated;
revoke execute on function public.crm_create_sale(uuid,numeric,numeric,uuid,uuid,date) from public, anon;
revoke execute on function public.crm_set_sale_split(uuid,numeric) from public, anon;
revoke execute on function public.crm_update_sale(uuid,numeric,uuid,uuid,date) from public, anon;

commit;

-- ============================================================================
-- After applying, as a seller on their own lead:
--   select public.crm_create_sale(<lead>, 100000, 100);          -- 100000 closing, 0 source, net 0
--   select public.crm_create_sale(<same lead>, 50000, 100);      -- refused, sale already recorded
--   select public.crm_set_sale_split(<sale>, 60);                -- refused for a seller
-- As the owner: the same call succeeds, writes one sale_split_history row, and
-- the commissions become 60000 / 40000.
-- ============================================================================

-- reverse
-- begin;
--   drop function if exists public.crm_update_sale(uuid,numeric,uuid,uuid,date);
--   drop function if exists public.crm_set_sale_split(uuid,numeric);
--   drop function if exists public.crm_create_sale(uuid,numeric,numeric,uuid,uuid,date);
--   drop function if exists public.crm_sale_commission(numeric,numeric);
--   drop table if exists public.sale_split_history;
--   drop table if exists public.sales;
-- commit;
