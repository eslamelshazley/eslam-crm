-- ============================================================================
-- 0114_sale_commission_lines.sql
-- Applied: 2026-12-30
-- Status: live
-- What it does: commission becomes a rate off the sale price in three lines — seller 0.5%, TL 0.2%, freelancer 1% — with the rates held in settings and only the owner or head of sales able to change them. The «مصدر الليد» line is cancelled: the source pair stays on the row for history and is written as zero from now on, and the TL takes its place.
-- Schema change: yes. Two columns on public.sales (split_pct_tl, commission_tl), three rate columns on public.settings, the old sales_pct_sum constraint dropped (it forced closing + source to 100, which is what made the default 100 percent pay the closer the whole sale) and two new constraints added: a total-under-100 rule and a TL commission check. The single QA sale was recomputed from 100 percent to the real rule so no report reads a nonsense figure.
-- Verified on live: a 2,000,000 sale with no rates passed returns closing 10,000, TL 4,000, net 1,986,000; the QA sale now reads 500 / 200 / 500.
-- Source file: 0114_sale_commission_lines-be1d3aab.sql (md5 4a549ae78cbca8f75ac008e097addf11)
-- Committed verbatim below this header; only this block was added.
-- ============================================================================

-- 0114_sale_commission_lines.sql
-- Applied 2026-12-30. Live.
-- Eslam's commission rule, stated 19:41–19:43: the money is a RATE off the sale
-- price, in three lines — the seller who closed 0.5%, the TL 0.2%, the freelancer
-- 1% — and the rates are set by the owner or the head only. The «مصدر الليد» line
-- is cancelled on his word ("الغيه اه"); the TL takes its place, so a sale has
-- three lines and no fourth.
--   1. sales gains split_pct_tl / commission_tl; the source pair stays on the row
--      for history and is written as zero from now on.
--   2. settings gains the three default rates (0.5 / 0.2 / 1), owner/head only.
--   3. crm_create_sale and crm_set_sale_split read those defaults and write the TL
--      line; the closing rate is a rate, not a share, so it defaults to 0.5 and not
--      to 100.
-- The old 6-argument crm_create_sale and 2-argument crm_set_sale_split are dropped
-- rather than left beside the new ones, so PostgREST has one candidate per name.

begin;

alter table public.sales
  add column if not exists split_pct_tl numeric not null default 0.2,
  add column if not exists commission_tl numeric not null default 0;

-- the old model forced closing + source to sum to 100, because the percentage was
-- a share of the commission. It is now a rate off the sale price, so that rule has
-- to go; the replacement (added after the data fix below) allows three rates that
-- together stay under 100.
alter table public.sales drop constraint if exists sales_pct_sum;

alter table public.settings
  add column if not exists sale_rate_closing numeric not null default 0.5,
  add column if not exists sale_rate_tl numeric not null default 0.2,
  add column if not exists sale_rate_freelancer numeric not null default 1;

alter table public.settings
  drop constraint if exists settings_sale_rates_check;
alter table public.settings
  add constraint settings_sale_rates_check check (
    sale_rate_closing >= 0 and sale_rate_closing <= 100 and
    sale_rate_tl      >= 0 and sale_rate_tl      <= 100 and
    sale_rate_freelancer >= 0 and sale_rate_freelancer <= 100);

-- 3 ─────────────────────────────────────────────────────────────────────────
drop function if exists public.crm_create_sale(uuid, numeric, numeric, uuid, uuid, date);

create or replace function public.crm_create_sale(
  p_lead_id uuid,
  p_amount numeric,
  p_split_pct_closing numeric default null,
  p_unit_id uuid default null,
  p_freelancer_id uuid default null,
  p_sale_date date default null,
  p_split_pct_tl numeric default null
) returns jsonb
language plpgsql security definer set search_path to 'public'
as $fn$
declare
  v_me uuid := auth.uid();
  v_lead public.leads;
  v_fl public.freelancers;
  v_fl_id uuid;
  v_id uuid;
  v_set public.settings;
  v_close numeric;
  v_tl numeric;
  v_cc numeric; v_ct numeric; v_flc numeric := 0;
begin
  if v_me is null then raise exception 'not_authenticated'; end if;
  select * into v_lead from public.leads where id = p_lead_id;
  if v_lead.id is null then raise exception 'الليد مش موجود'; end if;
  if not public.can_view_lead(p_lead_id) then raise exception 'not_allowed'; end if;
  if v_lead.closed_at is not null then raise exception 'الليد ده مقفول ببيعة مسجلة'; end if;
  if coalesce(p_amount,0) <= 0 then raise exception 'قيمة البيع لازم تكون أكبر من صفر'; end if;
  if exists (select 1 from public.sales where lead_id = p_lead_id and voided_at is null) then
    raise exception 'الليد ده عليه بيعة مسجلة بالفعل';
  end if;

  select * into v_set from public.settings where id = 1;
  v_close := coalesce(p_split_pct_closing, v_set.sale_rate_closing, 0.5);
  v_tl    := coalesce(p_split_pct_tl,      v_set.sale_rate_tl, 0.2);
  if v_close < 0 or v_close > 100 then raise exception 'نسبة البائع لازم تكون بين 0 و 100'; end if;
  if v_tl    < 0 or v_tl    > 100 then raise exception 'نسبة التيم ليدر لازم تكون بين 0 و 100'; end if;

  v_fl_id := p_freelancer_id;
  if v_fl_id is null then v_fl_id := v_lead.freelancer_id; end if;

  v_cc := public.crm_sale_commission(p_amount, v_close);
  v_ct := public.crm_sale_commission(p_amount, v_tl);

  if v_fl_id is not null then
    select * into v_fl from public.freelancers where id = v_fl_id and active;
    if v_fl.id is null then raise exception 'الفريلانسر مش موجود أو مش نشط'; end if;
    v_flc := case when v_fl.term_kind = 'pct'
                  then public.crm_sale_commission(p_amount, v_fl.term_value)
                  else round(v_fl.term_value, 2) end;
  end if;

  insert into public.sales (
    lead_id, unit_id, amount, sale_date, closing_seller_id, source_seller_id,
    split_pct_closing, split_pct_source, commission_closing, commission_source,
    split_pct_tl, commission_tl,
    freelancer_id, freelancer_term_kind, freelancer_term_value, freelancer_commission, created_by)
  values (p_lead_id, p_unit_id, p_amount, coalesce(p_sale_date, (now() at time zone 'Africa/Cairo')::date),
          coalesce(v_lead.owner_id, v_me), v_lead.source_seller_id,
          v_close, 0, v_cc, 0,
          v_tl, v_ct,
          v_fl_id, v_fl.term_kind, v_fl.term_value, v_flc, v_me)
  returning id into v_id;

  update public.leads
     set closed_at = now(),
         closed_by = v_me,
         closed_sale_id = v_id,
         freelancer_id = coalesce(freelancer_id, v_fl_id),
         pool_flag = false,
         private_pool_until = null,
         locked_until = null,
         updated_at = now()
   where id = p_lead_id;

  insert into public.lead_events (lead_id, event_type, actor_id, note, meta, at)
  values (p_lead_id, 'sale_recorded', v_me, null,
          jsonb_build_object('sale_id', v_id, 'amount', p_amount, 'closed', true,
                             'freelancer_id', v_fl_id, 'pct_closing', v_close, 'pct_tl', v_tl), now());

  return jsonb_build_object('sale_id', v_id, 'amount', p_amount,
                            'split_pct_closing', v_close, 'commission_closing', v_cc,
                            'split_pct_tl', v_tl, 'commission_tl', v_ct,
                            'split_pct_source', 0, 'commission_source', 0,
                            'freelancer_id', v_fl_id, 'freelancer_commission', v_flc,
                            'net_to_company', round(p_amount - v_cc - v_ct - v_flc, 2),
                            'lead_closed', true);
end $fn$;

-- 4 ─────────────────────────────────────────────────────────────────────────
drop function if exists public.crm_set_sale_split(uuid, numeric);

create or replace function public.crm_set_sale_split(
  p_sale_id uuid,
  p_split_pct_closing numeric default null,
  p_split_pct_tl numeric default null
) returns jsonb
language plpgsql security definer set search_path to 'public'
as $fn$
declare
  v_me uuid := auth.uid();
  v_s public.sales;
  v_close numeric;
  v_tl numeric;
  v_cc numeric; v_ct numeric;
begin
  if v_me is null then raise exception 'not_authenticated'; end if;
  if not public.is_company_wide() then raise exception 'تغيير النسبة لصاحب الشركة أو الهيد أوف سيلز'; end if;
  select * into v_s from public.sales where id = p_sale_id;
  if v_s.id is null then raise exception 'البيعة مش موجودة'; end if;

  v_close := coalesce(p_split_pct_closing, v_s.split_pct_closing);
  v_tl    := coalesce(p_split_pct_tl,      v_s.split_pct_tl);
  if v_close < 0 or v_close > 100 then raise exception 'نسبة البائع لازم تكون بين 0 و 100'; end if;
  if v_tl    < 0 or v_tl    > 100 then raise exception 'نسبة التيم ليدر لازم تكون بين 0 و 100'; end if;

  v_cc := public.crm_sale_commission(v_s.amount, v_close);
  v_ct := public.crm_sale_commission(v_s.amount, v_tl);

  insert into public.sale_split_history (sale_id, changed_by,
      old_pct_closing, new_pct_closing, old_commission_closing, new_commission_closing,
      old_commission_source, new_commission_source)
  values (p_sale_id, v_me, v_s.split_pct_closing, v_close,
          v_s.commission_closing, v_cc, v_s.commission_source, v_ct);

  update public.sales
     set split_pct_closing = v_close, commission_closing = v_cc,
         split_pct_tl = v_tl, commission_tl = v_ct,
         split_pct_source = 0, commission_source = 0,
         updated_at = now(), updated_by = v_me
   where id = p_sale_id;

  return jsonb_build_object('sale_id', p_sale_id,
                            'split_pct_closing', v_close, 'commission_closing', v_cc,
                            'split_pct_tl', v_tl, 'commission_tl', v_ct,
                            'split_pct_source', 0, 'commission_source', 0);
end $fn$;

-- 5 ─────────────────────────────────────────────────────────────────────────
create or replace function public.crm_update_sale(
  p_sale_id uuid,
  p_amount numeric default null,
  p_unit_id uuid default null,
  p_sale_date date default null,
  p_closing_seller uuid default null,
  p_client_name text default null
) returns jsonb
language plpgsql security definer set search_path to 'public'
as $fn$
declare
  v_me uuid := auth.uid();
  v_s public.sales;
  v_lead public.leads;
  v_p public.freelancer_payouts;
  v_amount numeric;
  v_cc numeric; v_ct numeric;
begin
  if v_me is null then raise exception 'not_authenticated'; end if;
  select * into v_s from public.sales where id = p_sale_id;
  if v_s.id is null then raise exception 'البيعة مش موجودة'; end if;
  select * into v_lead from public.leads where id = v_s.lead_id;

  if not (public.is_company_wide() or v_s.closing_seller_id = v_me or v_lead.owner_id = v_me) then
    raise exception 'not_allowed';
  end if;

  if p_sale_date is not null and p_sale_date <> v_s.sale_date and v_s.freelancer_payout_id is not null then
    select * into v_p from public.freelancer_payouts where id = v_s.freelancer_payout_id;
    if v_p.id is not null then
      if v_p.paid_at is not null then
        raise exception 'البيعة دي في مستخلص مدفوع. سجل تسوية على الشهر الجاي بدل ما تغير تاريخها';
      end if;
      if date_trunc('month', p_sale_date)::date <> v_p.period_month then
        raise exception 'البيعة دي متضمنة في مستخلص شهر %. اعكس المستخلص الأول وبعدين انقلها', v_p.period_month;
      end if;
    end if;
  end if;

  v_amount := coalesce(p_amount, v_s.amount);
  if v_amount <= 0 then raise exception 'قيمة البيع لازم تكون أكبر من صفر'; end if;
  v_cc := public.crm_sale_commission(v_amount, v_s.split_pct_closing);
  v_ct := public.crm_sale_commission(v_amount, v_s.split_pct_tl);

  if p_closing_seller is not null and p_closing_seller <> v_s.closing_seller_id then
    if not exists (select 1 from public.profiles p where p.id = p_closing_seller) then
      raise exception 'البائع مش موجود';
    end if;
  end if;

  update public.sales
     set amount = v_amount,
         unit_id = coalesce(p_unit_id, unit_id),
         sale_date = coalesce(p_sale_date, sale_date),
         closing_seller_id = coalesce(p_closing_seller, closing_seller_id),
         commission_closing = v_cc,
         commission_tl = v_ct,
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
                            'split_pct_closing', v_s.split_pct_closing, 'commission_closing', v_cc,
                            'split_pct_tl', v_s.split_pct_tl, 'commission_tl', v_ct,
                            'split_pct_source', v_s.split_pct_source, 'commission_source', v_s.commission_source,
                            'freelancer_id', v_s.freelancer_id,
                            'freelancer_commission', v_s.freelancer_commission,
                            'net_to_company', round(v_amount - v_cc - v_ct - coalesce(v_s.freelancer_commission, 0), 2));
end $fn$;

-- 6 the one QA sale still carries the old 100% closing rate; recompute it to the
--   real rule so no report reads a nonsense figure. Test data only.
update public.sales s
   set split_pct_closing = 0.5,
       commission_closing = public.crm_sale_commission(s.amount, 0.5),
       split_pct_tl = 0.2,
       commission_tl = public.crm_sale_commission(s.amount, 0.2),
       split_pct_source = 0,
       commission_source = 0
 where s.voided_at is null
   and s.split_pct_closing = 100
   and exists (select 1 from public.leads l where l.id = s.lead_id and coalesce(l.is_test, false));

alter table public.sales
  add constraint sales_pct_total check (split_pct_closing + split_pct_tl + split_pct_source <= 100);
alter table public.sales
  add constraint sales_comm_tl check (
    commission_tl >= 0 and commission_tl = round((amount * split_pct_tl) / 100, 2));

commit;
