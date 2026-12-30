-- ============================================================================
-- 0099_freelancer_and_closed_deals.superseded.sql
-- Applied: 2026-12-30
-- Status: superseded by 0099b_freelancer_and_closed_deals.sql (it created audit_log in the LLD shape, which collides with the live table's action/entity/entity_id/detail shape)
-- What it does: The freelancer module and closed-deals tab as requirements, with its own audit_log.
-- Source file: 99_freelancer_and_closed_deals-463d7892.sql (md5 6680c9471569fa9f0a8138899122b49d)
-- Committed verbatim below this header; only this block was added.
-- ============================================================================

-- ============================================================================
-- 99_freelancer_and_closed_deals.sql
--
-- The freelancer module and the closed-deals tab, as requirements:
--   O-FREE-01.R1  register, one term per freelancer, owner or head of sales
--                 only, every change recorded with who and when
--   O-FREE-02.R1  a freelancer on a lead, chosen from the register, locked
--                 once a sale exists on that lead
--   O-FREE-03.R1  the freelancer's commission recorded on the sale, its own
--                 amount, computed in the same transaction as the seller's
--   O-FREE-04.R1  a changed term never rewrites a recorded sale
--   O-FREE-05.R1  statement per freelancer per month, payout, paid mark
--   O-FREE-06.R1  a freelancer is never a user account
--   S-DEAL-01.R1  one sale per lead, only crm_create_sale creates one
--   S-DEAL-01.R2  the split is the owner's or the head of sales', recorded
--   S-DEAL-02.R1  corrections to a sale; source seller and freelancer fixed
--   S-DEAL-02.R2  a team lead sees the split and cannot change it
--
-- Builds on 93 (freelancers, freelancer_payouts, leads.freelancer_id,
-- crm_freelancer_save) and 94 (sales, sale_split_history, crm_create_sale,
-- crm_set_sale_split, crm_update_sale), both live.
--
-- Additive. Nothing is dropped except crm_update_sale's old parameter list,
-- which is replaced in the same transaction so no window exists without it.
-- Every function is security definer and checks the caller itself.
-- ============================================================================

begin;

-- ---- 1. the audit row the requirements ask for ----------------------------
-- O-AUDIT-01/02 want one log with who, when, and the old and new value. The
-- LLD's audit migration (78) has not been applied yet, so this creates the
-- table in the LLD's own shape; the audit area's migration will find it and
-- add to it rather than collide.
create table if not exists public.audit_log (
  id           bigint generated always as identity primary key,
  kind         text not null check (kind in ('account','export','distribution','settings')),
  actor_id     uuid not null references public.profiles(id) on delete restrict,
  at           timestamptz not null default now(),
  target_table text,
  target_id    uuid,
  field        text,
  old_value    text,
  new_value    text,
  meta         jsonb not null default '{}'::jsonb
);

create index if not exists audit_log_at     on public.audit_log (at desc);
create index if not exists audit_log_target on public.audit_log (target_table, target_id);

alter table public.audit_log enable row level security;
alter table public.audit_log force  row level security;

drop policy if exists audit_read on public.audit_log;
create policy audit_read on public.audit_log for select to authenticated
  using (public.is_company_wide());

drop policy if exists audit_write on public.audit_log;
create policy audit_write on public.audit_log for all to authenticated
  using (false) with check (false);

grant select on public.audit_log to authenticated;

-- ---- 2. one writer for it -------------------------------------------------
create or replace function public.crm_audit_write(
  p_kind text,
  p_target_table text,
  p_target_id uuid,
  p_field text default null,
  p_old text default null,
  p_new text default null,
  p_meta jsonb default '{}'::jsonb
) returns bigint
language plpgsql security definer set search_path = public
as $fn$
declare v_id bigint; v_me uuid := auth.uid();
begin
  if v_me is null then raise exception 'not_authenticated'; end if;
  insert into public.audit_log (kind, actor_id, target_table, target_id, field, old_value, new_value, meta)
  values (p_kind, v_me, p_target_table, p_target_id, p_field, p_old, p_new, coalesce(p_meta, '{}'::jsonb))
  returning id into v_id;
  return v_id;
end $fn$;

-- ---- 3. the register: O-FREE-01, O-FREE-06 --------------------------------
-- Same signature as 93 so the live app keeps working. Adds two refusals and
-- the audit row: a phone that belongs to a user account, and the record of
-- what changed.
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
  v_old public.freelancers;
  v_active boolean := coalesce(p_active, true);
  v_term text;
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

  -- O-FREE-06.R1: a freelancer is never a user. One person must never be paid
  -- twice for the same sale, so the phone of an account is refused outright.
  if exists (
    select 1 from public.profiles pr
     where pr.phone_e164 = v_phone
        or (pr.phone_raw is not null and public.crm_normalize_phone(pr.phone_raw) = v_phone)
  ) then
    raise exception 'الرقم ده لحساب مستخدم، مش فريلانسر';
  end if;

  if exists (select 1 from public.freelancers f
              where f.phone_e164 = v_phone and (p_id is null or f.id <> p_id)) then
    raise exception 'رقم التليفون ده مسجل لفريلانسر تاني';
  end if;

  if p_id is null then
    insert into public.freelancers (name, phone_e164, term_kind, term_value, active, created_by)
    values (btrim(p_name), v_phone, p_term_kind, p_term_value, v_active, v_me)
    returning id into v_id;

    perform public.crm_audit_write('account', 'freelancers', v_id, 'created', null, btrim(p_name),
      jsonb_build_object('phone', v_phone, 'term_kind', p_term_kind, 'term_value', p_term_value, 'active', v_active));
  else
    select * into v_old from public.freelancers where id = p_id for update;
    if v_old.id is null then raise exception 'الفريلانسر مش موجود'; end if;

    update public.freelancers
       set name = btrim(p_name), phone_e164 = v_phone, term_kind = p_term_kind,
           term_value = p_term_value, active = v_active,
           updated_by = v_me, updated_at = now()
     where id = p_id
     returning id into v_id;

    -- O-FREE-01.R1: each change, with who and when and the old and new value.
    -- O-FREE-04.R1 is held by the sale carrying its own copy of the term: this
    -- row can change and no recorded sale moves.
    if v_old.term_kind <> p_term_kind or v_old.term_value <> p_term_value then
      v_term := p_term_kind || ':' || p_term_value::text;
      perform public.crm_audit_write('account', 'freelancers', v_id, 'term',
        v_old.term_kind || ':' || v_old.term_value::text, v_term, '{}'::jsonb);
    end if;
    if v_old.name <> btrim(p_name) or v_old.phone_e164 <> v_phone or v_old.active <> v_active then
      perform public.crm_audit_write('account', 'freelancers', v_id, 'record',
        v_old.name || ' · ' || v_old.phone_e164 || ' · ' || v_old.active::text,
        btrim(p_name) || ' · ' || v_phone || ' · ' || v_active::text, '{}'::jsonb);
    end if;
  end if;

  return jsonb_build_object('freelancer_id', v_id, 'phone_e164', v_phone,
                            'term_kind', p_term_kind, 'term_value', p_term_value);
end $fn$;

-- ---- 4. the freelancer on a lead: O-FREE-02 -------------------------------
create or replace function public.crm_lead_set_freelancer(
  p_lead_id uuid,
  p_freelancer_id uuid
) returns jsonb
language plpgsql security definer set search_path = public
as $fn$
declare
  v_me uuid := auth.uid();
  v_lead public.leads;
  v_fl public.freelancers;
  v_old uuid;
begin
  if v_me is null then raise exception 'not_authenticated'; end if;
  select * into v_lead from public.leads where id = p_lead_id;
  if v_lead.id is null then raise exception 'الليد مش موجود'; end if;
  if not public.can_view_lead(p_lead_id) then raise exception 'not_allowed'; end if;

  -- O-FREE-02.R1: nobody edits the freelancer on a lead after a sale exists.
  if exists (select 1 from public.sales s where s.lead_id = p_lead_id) then
    raise exception 'الليد عليه بيعة مسجلة، الفريلانسر مش بيتغير بعدها';
  end if;

  if p_freelancer_id is not null then
    select * into v_fl from public.freelancers where id = p_freelancer_id and active;
    if v_fl.id is null then raise exception 'الفريلانسر مش موجود أو مش نشط'; end if;
  end if;

  v_old := v_lead.freelancer_id;
  update public.leads set freelancer_id = p_freelancer_id where id = p_lead_id;

  if v_old is distinct from p_freelancer_id then
    perform public.crm_audit_write('account', 'leads', p_lead_id, 'freelancer_id',
      v_old::text, p_freelancer_id::text, jsonb_build_object('freelancer_name', v_fl.name));
  end if;

  return jsonb_build_object('lead_id', p_lead_id, 'freelancer_id', p_freelancer_id,
                            'freelancer_name', v_fl.name);
end $fn$;

-- ---- 5. the sale: O-FREE-03, S-DEAL-01 ------------------------------------
-- Same signature as 94, so the sale form live in 0620 keeps calling it.
-- What changes: the freelancer is the lead's, not a free pick at sale time;
-- the split is refused to anyone who is not the owner or the head of sales;
-- the freelancer's amount is computed in this transaction beside the seller's.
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
  v_fl_id uuid;
begin
  if v_me is null then raise exception 'not_authenticated'; end if;
  select * into v_lead from public.leads where id = p_lead_id;
  if v_lead.id is null then raise exception 'الليد مش موجود'; end if;
  if not public.can_view_lead(p_lead_id) then raise exception 'not_allowed'; end if;
  if coalesce(p_amount, 0) <= 0 then raise exception 'قيمة البيع لازم تكون أكبر من صفر'; end if;

  -- S-DEAL-01.R2: the split belongs to the owner and the head of sales alone.
  if v_close <> 100 and not public.is_company_wide() then
    raise exception 'تقسيم البيعة لصاحب الشركة أو مدير المبيعات';
  end if;
  if v_close < 0 or v_close > 100 then raise exception 'نسبة البائع لازم تكون بين 0 و 100'; end if;

  -- S-DEAL-01.R1: exactly one sale per lead.
  if exists (select 1 from public.sales where lead_id = p_lead_id) then
    raise exception 'الليد ده عليه بيعة مسجلة بالفعل';
  end if;

  -- O-FREE-03.R1: the sale's freelancer is the lead's freelancer.
  v_fl_id := v_lead.freelancer_id;
  if v_fl_id is not null and p_freelancer_id is not null and p_freelancer_id <> v_fl_id then
    raise exception 'الفريلانسر متسجل على الليد، مش بيتغير وقت البيعة';
  end if;
  if v_fl_id is null then v_fl_id := p_freelancer_id; end if;

  if v_fl_id is not null then
    select * into v_fl from public.freelancers where id = v_fl_id and active;
    if v_fl.id is null then raise exception 'الفريلانسر مش موجود أو مش نشط'; end if;
    v_flc := case when v_fl.term_kind = 'pct'
                  then public.crm_sale_commission(p_amount, v_fl.term_value)
                  else round(v_fl.term_value, 2) end;

    -- chosen at sale time on a lead that carried none: the lead keeps the
    -- truth, so the statement and the panel agree with the sale.
    if v_lead.freelancer_id is null then
      update public.leads set freelancer_id = v_fl_id where id = p_lead_id;
      perform public.crm_audit_write('account', 'leads', p_lead_id, 'freelancer_id',
        null, v_fl_id::text, jsonb_build_object('freelancer_name', v_fl.name, 'via', 'sale'));
    end if;
  end if;

  v_source_pct := 100 - v_close;
  v_cc := public.crm_sale_commission(p_amount, v_close);
  v_cs := public.crm_sale_commission(p_amount, v_source_pct);

  insert into public.sales (
    lead_id, unit_id, amount, sale_date, closing_seller_id, source_seller_id,
    split_pct_closing, split_pct_source, commission_closing, commission_source,
    freelancer_id, freelancer_term_kind, freelancer_term_value, freelancer_commission, created_by)
  values (p_lead_id, p_unit_id, p_amount, coalesce(p_sale_date, (now() at time zone 'Africa/Cairo')::date),
          coalesce(v_lead.owner_id, v_me), v_lead.source_seller_id,
          v_close, v_source_pct, v_cc, v_cs,
          v_fl_id, v_fl.term_kind, v_fl.term_value, v_flc, v_me)
  returning id into v_id;

  perform public.crm_audit_write('account', 'sales', v_id, 'created', null, p_amount::text,
    jsonb_build_object('lead_id', p_lead_id, 'split_pct_closing', v_close,
                       'freelancer_id', v_fl_id, 'freelancer_commission', v_flc));

  return jsonb_build_object('sale_id', v_id, 'amount', p_amount,
                            'split_pct_closing', v_close, 'split_pct_source', v_source_pct,
                            'commission_closing', v_cc, 'commission_source', v_cs,
                            'freelancer_id', v_fl_id, 'freelancer_commission', v_flc,
                            'net_to_company', round(p_amount - v_cc - v_cs - v_flc, 2));
end $fn$;

-- ---- 6. corrections: S-DEAL-02, O-FREE-04 ---------------------------------
-- The old parameter list (p_freelancer_id) is replaced here, so no correction
-- can move the freelancer or rewrite a recorded freelancer amount.
drop function if exists public.crm_update_sale(uuid, numeric, uuid, uuid, date);

create or replace function public.crm_update_sale(
  p_sale_id uuid,
  p_amount numeric default null,
  p_unit_id uuid default null,
  p_sale_date date default null,
  p_closing_seller uuid default null,
  p_client_name text default null
) returns jsonb
language plpgsql security definer set search_path = public
as $fn$
declare
  v_me uuid := auth.uid();
  v_s public.sales;
  v_lead public.leads;
  v_amount numeric;
  v_cc numeric; v_cs numeric;
begin
  if v_me is null then raise exception 'not_authenticated'; end if;
  select * into v_s from public.sales where id = p_sale_id;
  if v_s.id is null then raise exception 'البيعة مش موجودة'; end if;
  select * into v_lead from public.leads where id = v_s.lead_id;

  if not (public.is_company_wide() or v_s.closing_seller_id = v_me or v_lead.owner_id = v_me) then
    raise exception 'not_allowed';
  end if;

  v_amount := coalesce(p_amount, v_s.amount);
  if v_amount <= 0 then raise exception 'قيمة البيع لازم تكون أكبر من صفر'; end if;
  v_cc := public.crm_sale_commission(v_amount, v_s.split_pct_closing);
  v_cs := public.crm_sale_commission(v_amount, v_s.split_pct_source);

  if p_closing_seller is not null and p_closing_seller <> v_s.closing_seller_id then
    if not exists (select 1 from public.profiles p where p.id = p_closing_seller) then
      raise exception 'البائع مش موجود';
    end if;
  end if;

  -- the freelancer's recorded amount is never rewritten (O-FREE-04.R1), so it
  -- is not in this update at all.
  update public.sales
     set amount = v_amount,
         unit_id = coalesce(p_unit_id, unit_id),
         sale_date = coalesce(p_sale_date, sale_date),
         closing_seller_id = coalesce(p_closing_seller, closing_seller_id),
         commission_closing = v_cc,
         commission_source = v_cs,
         updated_at = now(), updated_by = v_me
   where id = p_sale_id;

  if v_amount <> v_s.amount then
    perform public.crm_audit_write('account', 'sales', p_sale_id, 'amount',
      v_s.amount::text, v_amount::text, '{}'::jsonb);
  end if;
  if p_unit_id is not null and p_unit_id is distinct from v_s.unit_id then
    perform public.crm_audit_write('account', 'sales', p_sale_id, 'unit_id',
      v_s.unit_id::text, p_unit_id::text, '{}'::jsonb);
  end if;
  if p_sale_date is not null and p_sale_date <> v_s.sale_date then
    perform public.crm_audit_write('account', 'sales', p_sale_id, 'sale_date',
      v_s.sale_date::text, p_sale_date::text, '{}'::jsonb);
  end if;
  if p_closing_seller is not null and p_closing_seller <> v_s.closing_seller_id then
    perform public.crm_audit_write('account', 'sales', p_sale_id, 'closing_seller_id',
      v_s.closing_seller_id::text, p_closing_seller::text, '{}'::jsonb);
  end if;
  if coalesce(btrim(p_client_name), '') <> '' and btrim(p_client_name) <> coalesce(v_lead.full_name, '') then
    update public.leads set full_name = btrim(p_client_name) where id = v_s.lead_id;
    perform public.crm_audit_write('account', 'leads', v_s.lead_id, 'full_name',
      v_lead.full_name, btrim(p_client_name), jsonb_build_object('via', 'sale_correction'));
  end if;

  return jsonb_build_object('sale_id', p_sale_id, 'amount', v_amount,
                            'split_pct_closing', v_s.split_pct_closing,
                            'split_pct_source', v_s.split_pct_source,
                            'commission_closing', v_cc, 'commission_source', v_cs,
                            'freelancer_id', v_s.freelancer_id,
                            'freelancer_commission', v_s.freelancer_commission,
                            'net_to_company', round(v_amount - v_cc - v_cs - coalesce(v_s.freelancer_commission, 0), 2));
end $fn$;

-- ---- 7. the statement: O-FREE-05 ------------------------------------------
create or replace function public.crm_freelancer_statement(
  p_freelancer_id uuid,
  p_period date default null
) returns jsonb
language plpgsql security definer set search_path = public
as $fn$
declare
  v_me uuid := auth.uid();
  v_f public.freelancers;
  v_month date := date_trunc('month', coalesce(p_period, (now() at time zone 'Africa/Cairo')::date))::date;
  v_next date;
  v_lines jsonb;
  v_owed numeric;
  v_paid numeric;
  v_payouts jsonb;
begin
  if v_me is null then raise exception 'not_authenticated'; end if;
  if not public.is_company_wide() then
    raise exception 'مستخلص الفريلانسر لصاحب الشركة أو الهيد أوف سيلز';
  end if;
  select * into v_f from public.freelancers where id = p_freelancer_id;
  if v_f.id is null then raise exception 'الفريلانسر مش موجود'; end if;

  v_next := (v_month + interval '1 month')::date;

  select coalesce(jsonb_agg(x order by x->>'sale_date' desc), '[]'::jsonb) into v_lines
    from (
      select jsonb_build_object(
               'sale_id', s.id,
               'lead_id', s.lead_id,
               'lead_name', l.full_name,
               'sale_date', s.sale_date,
               'amount', s.amount,
               'freelancer_commission', s.freelancer_commission,
               'payout_id', s.freelancer_payout_id) as x
        from public.sales s
        join public.leads l on l.id = s.lead_id
       where s.freelancer_id = p_freelancer_id
         and s.sale_date >= v_month and s.sale_date < v_next
    ) t;

  select coalesce(sum(s.freelancer_commission), 0) into v_owed
    from public.sales s
   where s.freelancer_id = p_freelancer_id
     and s.sale_date >= v_month and s.sale_date < v_next;

  select coalesce(sum(p.amount), 0), coalesce(jsonb_agg(jsonb_build_object(
           'payout_id', p.id, 'seq', p.seq, 'amount', p.amount,
           'paid_at', p.paid_at, 'paid_by', p.paid_by) order by p.seq), '[]'::jsonb)
    into v_paid, v_payouts
    from public.freelancer_payouts p
   where p.freelancer_id = p_freelancer_id and p.period_month = v_month;

  return jsonb_build_object(
    'freelancer_id', v_f.id, 'name', v_f.name, 'phone_e164', v_f.phone_e164,
    'term_kind', v_f.term_kind, 'term_value', v_f.term_value, 'active', v_f.active,
    'period_month', v_month,
    'leads_brought', (select count(*) from public.leads l where l.freelancer_id = p_freelancer_id),
    'leads_brought_period', (select count(*) from public.leads l
                              where l.freelancer_id = p_freelancer_id
                                and l.entered_at >= v_month and l.entered_at < v_next),
    'sales', v_lines,
    'payouts', v_payouts,
    'owed', v_owed, 'paid', v_paid, 'remaining', round(v_owed - v_paid, 2));
end $fn$;

-- ---- 8. the payout: O-FREE-05 --------------------------------------------
create or replace function public.crm_freelancer_payout(
  p_freelancer_id uuid,
  p_period date default null
) returns jsonb
language plpgsql security definer set search_path = public
as $fn$
declare
  v_me uuid := auth.uid();
  v_f public.freelancers;
  v_month date := date_trunc('month', coalesce(p_period, (now() at time zone 'Africa/Cairo')::date))::date;
  v_next date;
  v_sum numeric;
  v_n integer;
  v_seq integer;
  v_id uuid;
begin
  if v_me is null then raise exception 'not_authenticated'; end if;
  if not public.is_company_wide() then
    raise exception 'مستخلص الفريلانسر لصاحب الشركة أو الهيد أوف سيلز';
  end if;
  select * into v_f from public.freelancers where id = p_freelancer_id;
  if v_f.id is null then raise exception 'الفريلانسر مش موجود'; end if;
  v_next := (v_month + interval '1 month')::date;

  select coalesce(sum(s.freelancer_commission), 0), count(*) into v_sum, v_n
    from public.sales s
   where s.freelancer_id = p_freelancer_id
     and s.sale_date >= v_month and s.sale_date < v_next
     and s.freelancer_payout_id is null;

  if v_n = 0 then raise exception 'مفيش مستحقات جديدة في الشهر ده'; end if;

  select coalesce(max(p.seq), 0) + 1 into v_seq
    from public.freelancer_payouts p
   where p.freelancer_id = p_freelancer_id and p.period_month = v_month;

  insert into public.freelancer_payouts (freelancer_id, period_month, seq, amount, created_by)
  values (p_freelancer_id, v_month, v_seq, round(v_sum, 2), v_me)
  returning id into v_id;

  update public.sales
     set freelancer_payout_id = v_id, updated_at = now(), updated_by = v_me
   where freelancer_id = p_freelancer_id
     and sale_date >= v_month and sale_date < v_next
     and freelancer_payout_id is null;

  perform public.crm_audit_write('account', 'freelancer_payouts', v_id, 'created', null, round(v_sum,2)::text,
    jsonb_build_object('freelancer_id', p_freelancer_id, 'period_month', v_month, 'seq', v_seq, 'lines', v_n));

  return jsonb_build_object('payout_id', v_id, 'freelancer_id', p_freelancer_id,
                            'period_month', v_month, 'seq', v_seq,
                            'amount', round(v_sum, 2), 'lines', v_n);
end $fn$;

create or replace function public.crm_freelancer_payout_paid(
  p_payout_id uuid
) returns jsonb
language plpgsql security definer set search_path = public
as $fn$
declare
  v_me uuid := auth.uid();
  v_role text;
  v_p public.freelancer_payouts;
begin
  if v_me is null then raise exception 'not_authenticated'; end if;
  select role_code into v_role from public.profiles where id = v_me;
  if v_role is distinct from 'owner' then
    raise exception 'تعليم المستخلص مدفوع لصاحب الشركة بس';
  end if;

  select * into v_p from public.freelancer_payouts where id = p_payout_id for update;
  if v_p.id is null then raise exception 'المستخلص مش موجود'; end if;
  if v_p.paid_at is not null then raise exception 'المستخلص ده متعلم مدفوع قبل كده'; end if;

  update public.freelancer_payouts
     set paid_at = now(), paid_by = v_me
   where id = p_payout_id;

  perform public.crm_audit_write('account', 'freelancer_payouts', p_payout_id, 'paid_at',
    null, now()::text, jsonb_build_object('amount', v_p.amount));

  return jsonb_build_object('payout_id', p_payout_id, 'paid_at', now(), 'paid_by', v_me);
end $fn$;

-- ---- 9. the reads the module needs ---------------------------------------
create index if not exists sales_fl_period on public.sales (freelancer_id, sale_date)
  where freelancer_id is not null;

-- ---- 10. grants ----------------------------------------------------------
grant execute on function public.crm_audit_write(text,text,uuid,text,text,text,jsonb) to authenticated;
grant execute on function public.crm_lead_set_freelancer(uuid,uuid) to authenticated;
grant execute on function public.crm_freelancer_statement(uuid,date) to authenticated;
grant execute on function public.crm_freelancer_payout(uuid,date) to authenticated;
grant execute on function public.crm_freelancer_payout_paid(uuid) to authenticated;
grant execute on function public.crm_update_sale(uuid,numeric,uuid,date,uuid,text) to authenticated;

revoke execute on function public.crm_audit_write(text,text,uuid,text,text,text,jsonb) from public, anon;
revoke execute on function public.crm_lead_set_freelancer(uuid,uuid) from public, anon;
revoke execute on function public.crm_freelancer_statement(uuid,date) from public, anon;
revoke execute on function public.crm_freelancer_payout(uuid,date) from public, anon;
revoke execute on function public.crm_freelancer_payout_paid(uuid) from public, anon;
revoke execute on function public.crm_update_sale(uuid,numeric,uuid,date,uuid,text) from public, anon;

commit;

-- ============================================================================
-- Probes after applying. As the owner:
--   select public.crm_freelancer_save(null,'سمير','01012345678','pct',2,true);      -- created, one audit row
--   select public.crm_freelancer_save(null,'حساب','<a seller phone>','pct',2,true);  -- refused, freelancer_is_user
--   select public.crm_lead_set_freelancer(<lead>, <freelancer>);                     -- lead carries it
--   select public.crm_create_sale(<lead>, 1000000, 100);                             -- freelancer_commission = 20000
--   select public.crm_lead_set_freelancer(<same lead>, <other>);                     -- refused, sale exists
--   select public.crm_update_sale(<sale>, 1200000);                                  -- freelancer_commission stays 20000
--   select public.crm_freelancer_statement(<freelancer>, current_date);              -- owed 20000, paid 0, remaining 20000
--   select public.crm_freelancer_payout(<freelancer>, current_date);                 -- one payout, claims the line
--   select public.crm_freelancer_payout_paid(<payout>);                              -- owner only
-- As a seller:
--   select public.crm_create_sale(<own lead>, 1000000, 60);                          -- refused, split_not_yours
--   select public.crm_freelancer_statement(<freelancer>, current_date);              -- refused
-- ============================================================================

-- reverse
-- begin;
--   drop function if exists public.crm_freelancer_payout_paid(uuid);
--   drop function if exists public.crm_freelancer_payout(uuid,date);
--   drop function if exists public.crm_freelancer_statement(uuid,date);
--   drop function if exists public.crm_update_sale(uuid,numeric,uuid,date,uuid,text);
--   drop function if exists public.crm_lead_set_freelancer(uuid,uuid);
--   drop function if exists public.crm_audit_write(text,text,uuid,text,text,text,jsonb);
--   drop index if exists public.sales_fl_period;
--   -- 93 and 94 versions of crm_freelancer_save and crm_create_sale are
--   -- restored by re-running those two files.
-- commit;
