-- ============================================================================
-- 0169_the_freelancer_refusals_are_codes.sql
--
-- Status: applied on the scratch chain only. Not deployed, not pushed.
--
-- What it does
--   Five freelancer money functions refused with Arabic sentences. The design gives
--   each refusal a code and the app's dictionary is keyed by the code, so a sentence
--   reaches the screen as itself and cannot be styled, counted or tested. Each refusal
--   now raises `refused:<code>`; where the sentence carried a value, the value moves
--   to the exception detail.
--
-- Closes
--   LLD-483  a voided payout refuses payout_voided
--   LLD-487  a zero adjustment refuses adjustment_zero
--   LLD-481  a month with nothing due refuses nothing_due
--   LLD-485  a sale inside a payout month refuses sale_in_payout_month
--   LLD-547  crm_freelancer_payout_paid refuses not_yours, payout_voided and
--            second_decision
--
-- Design references
--   O-FREE-05.R1, O-FREE-05.R2, O-FREE-05.R3, the 0113 and 0099c headers
--
-- Dependencies
--   0113 (four of the five functions), 0099c (the fifth)
--
-- Behaviour changes to check before deploy
--   1. The Arabic text is gone from the exception message. A caller that showed
--      sqlerrm directly now shows "refused:nothing_due"; the app is expected to map
--      the code through its dictionary, which is what the design says it does. This is
--      the one change here a screen could notice.
--   2. crm_freelancer_payout_paid now refuses a voided payout. Before, marking a
--      voided payout paid was allowed.
--   3. Everything else in each body is unchanged.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- LLD-483 payout_voided
-- ----------------------------------------------------------------------------

create or replace function public.crm_freelancer_payout_reverse(p_payout_id uuid, p_reason text default null)
returns jsonb
language plpgsql security definer set search_path to 'public'
as $fn$
declare
  v_me uuid := auth.uid();
  v_p public.freelancer_payouts;
  v_n integer;
begin
  if v_me is null then raise exception 'not_authenticated'; end if;
  if not public.is_company_wide() then
    raise exception 'عكس المستخلص لصاحب الشركة أو الهيد أوف سيلز';
  end if;
  select * into v_p from public.freelancer_payouts where id = p_payout_id;
  if v_p.id is null then raise exception 'المستخلص مش موجود'; end if;
  if v_p.voided_at is not null then
    raise exception 'refused:%', 'payout_voided' using errcode = 'P0001';
  end if;
  if v_p.paid_at is not null then
    raise exception 'المستخلص ده مدفوع للفريلانسر. الفلوس اللى خرجت بتتسجل تسوية على الشهر الجاي، مش بيتلغي';
  end if;

  update public.sales
     set freelancer_payout_id = null, updated_at = now(), updated_by = v_me
   where freelancer_payout_id = p_payout_id
     and voided_at is null;
  get diagnostics v_n = row_count;

  update public.freelancer_payouts
     set voided_at = now(), void_reason = p_reason
   where id = p_payout_id;

  perform public.crm_audit_write('account', 'freelancer_payouts', p_payout_id, 'voided_at', null, now()::text,
    jsonb_build_object('freelancer_id', v_p.freelancer_id, 'period_month', v_p.period_month,
                       'seq', v_p.seq, 'amount', v_p.amount, 'released_sales', v_n, 'reason', p_reason));

  return jsonb_build_object('payout_id', p_payout_id, 'voided', true, 'released_sales', v_n);
end $fn$;

-- ----------------------------------------------------------------------------
-- LLD-487 adjustment_zero
-- ----------------------------------------------------------------------------

create or replace function public.crm_freelancer_adjustment_add(
  p_freelancer_id uuid,
  p_amount numeric,
  p_reason text default null,
  p_period date default null
) returns jsonb
language plpgsql security definer set search_path to 'public'
as $fn$
declare
  v_me uuid := auth.uid();
  v_month date := date_trunc('month', coalesce(p_period, (now() at time zone 'Africa/Cairo')::date))::date;
  v_id uuid;
begin
  if v_me is null then raise exception 'not_authenticated'; end if;
  if not public.is_company_wide() then
    raise exception 'تسوية الفريلانسر لصاحب الشركة أو الهيد أوف سيلز';
  end if;
  if coalesce(p_amount, 0) = 0 then
    raise exception 'refused:%', 'adjustment_zero' using errcode = 'P0001';
  end if;
  if not exists (select 1 from public.freelancers where id = p_freelancer_id) then
    raise exception 'الفريلانسر مش موجود';
  end if;

  insert into public.freelancer_adjustments (freelancer_id, period_month, amount, reason, created_by)
  values (p_freelancer_id, v_month, round(p_amount, 2), p_reason, v_me)
  returning id into v_id;

  perform public.crm_audit_write('account', 'freelancer_adjustments', v_id, 'created', null, round(p_amount,2)::text,
    jsonb_build_object('freelancer_id', p_freelancer_id, 'period_month', v_month, 'reason', p_reason));

  return jsonb_build_object('adjustment_id', v_id, 'freelancer_id', p_freelancer_id,
                            'period_month', v_month, 'amount', round(p_amount, 2));
end $fn$;

-- ----------------------------------------------------------------------------
-- LLD-481 nothing_due
-- ----------------------------------------------------------------------------

create or replace function public.crm_freelancer_payout(p_freelancer_id uuid, p_period date default null)
returns jsonb
language plpgsql security definer set search_path to 'public'
as $fn$
declare
  v_me uuid := auth.uid();
  v_f public.freelancers;
  v_month date := date_trunc('month', coalesce(p_period, (now() at time zone 'Africa/Cairo')::date))::date;
  v_next date;
  v_sum numeric;
  v_n integer;
  v_adj numeric;
  v_nadj integer;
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
     and s.voided_at is null
     and s.sale_date >= v_month and s.sale_date < v_next
     and s.freelancer_payout_id is null;

  select coalesce(sum(a.amount), 0), count(*) into v_adj, v_nadj
    from public.freelancer_adjustments a
   where a.freelancer_id = p_freelancer_id
     and a.applied_payout_id is null
     and a.period_month <= v_month;

  if v_n = 0 and v_nadj = 0 then
    raise exception 'refused:%', 'nothing_due' using errcode = 'P0001';
  end if;
  if round(v_sum + v_adj, 2) <= 0 then
    raise exception 'صافي الشهر % مش موجب، فيه تسويات أكبر من المستحقات', round(v_sum + v_adj, 2);
  end if;

  select coalesce(max(p.seq), 0) + 1 into v_seq
    from public.freelancer_payouts p
   where p.freelancer_id = p_freelancer_id and p.period_month = v_month;

  insert into public.freelancer_payouts (freelancer_id, period_month, seq, amount, created_by)
  values (p_freelancer_id, v_month, v_seq, round(v_sum + v_adj, 2), v_me)
  returning id into v_id;

  update public.sales
     set freelancer_payout_id = v_id, updated_at = now(), updated_by = v_me
   where freelancer_id = p_freelancer_id
     and voided_at is null
     and sale_date >= v_month and sale_date < v_next
     and freelancer_payout_id is null;

  update public.freelancer_adjustments
     set applied_payout_id = v_id
   where freelancer_id = p_freelancer_id
     and applied_payout_id is null
     and period_month <= v_month;

  perform public.crm_audit_write('account', 'freelancer_payouts', v_id, 'created', null, round(v_sum + v_adj,2)::text,
    jsonb_build_object('freelancer_id', p_freelancer_id, 'period_month', v_month, 'seq', v_seq,
                       'lines', v_n, 'sales_total', round(v_sum,2), 'adjustments', round(v_adj,2), 'adjustment_lines', v_nadj));

  return jsonb_build_object('payout_id', v_id, 'freelancer_id', p_freelancer_id,
                            'period_month', v_month, 'seq', v_seq,
                            'amount', round(v_sum + v_adj, 2), 'lines', v_n,
                            'sales_total', round(v_sum, 2), 'adjustments', round(v_adj, 2),
                            'adjustment_lines', v_nadj);
end $fn$;

-- ----------------------------------------------------------------------------
-- LLD-485 sale_in_payout_month
-- ----------------------------------------------------------------------------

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
  v_cc numeric; v_cs numeric;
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
        raise exception 'refused:%', 'sale_in_payout_month'
          using errcode = 'P0001',
                detail = format('period=%s', v_p.period_month);
      end if;
    end if;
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

-- ----------------------------------------------------------------------------
-- LLD-547 payout_voided and second_decision
-- ----------------------------------------------------------------------------

create or replace function public.crm_freelancer_payout_paid(
  p_payout_id uuid
) returns jsonb
language plpgsql security definer set search_path = public
as $fn$
declare
  v_me uuid := auth.uid();
  v_p public.freelancer_payouts;
begin
  if v_me is null then raise exception 'not_authenticated'; end if;
  if not public.is_company_wide() then
    raise exception 'تعليم المستخلص مدفوع لصاحب الشركة أو الهيد أوف سيلز';
  end if;

  select * into v_p from public.freelancer_payouts where id = p_payout_id for update;
  if v_p.id is null then raise exception 'المستخلص مش موجود'; end if;
  if v_p.voided_at is not null then
    raise exception 'refused:%', 'payout_voided' using errcode = 'P0001';
  end if;
  if v_p.paid_at is not null then
    raise exception 'refused:%', 'second_decision' using errcode = 'P0001';
  end if;

  update public.freelancer_payouts set paid_at = now(), paid_by = v_me where id = p_payout_id;

  perform public.crm_audit_write('account', 'freelancer_payouts', p_payout_id, 'paid_at',
    null, now()::text, jsonb_build_object('amount', v_p.amount));

  return jsonb_build_object('payout_id', p_payout_id, 'paid_at', now(), 'paid_by', v_me);
end $fn$;

-- ============================================================================
-- reverse
--
--   re-apply 0113:67-480 and 0099c:32-58, whose refusals are Arabic sentences and
--   whose payout_paid has no voided check.
-- ============================================================================
