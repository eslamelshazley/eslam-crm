-- ============================================================================
-- 0193_the_correction_needs_a_sale.sql
--
-- Status: applied on the scratch chain only. Not deployed, not pushed.
--
-- What it does
--   crm_update_sale refuses with sale_required when the sale it was handed does not
--   exist, which is the design's refusal for a correction opened on a lead with no
--   sale. 0124:146 recorded that the live function raised not_allowed on this path and
--   left it alone because the app matched the text; the app matches codes now.
--
-- Closes
--   LLD-480  a correction with no sale refuses sale_required
--
-- Design references
--   S-DEAL-02.R4, S-DEAL-02.R5, S-DEAL-02.R6
--
-- Dependencies
--   0113 (crm_update_sale), 0124 (the note this closes), 0187-0189 (codes)
--
-- Behaviour changes to check before deploy
--   1. The refusal code on this path changes from sale_not_found to sale_required. A
--      caller that matched sale_not_found here must read sale_required.
--   2. Nothing else in the body changed.
-- ============================================================================

CREATE OR REPLACE FUNCTION public.crm_update_sale(p_sale_id uuid, p_amount numeric DEFAULT NULL::numeric, p_unit_id uuid DEFAULT NULL::uuid, p_sale_date date DEFAULT NULL::date, p_closing_seller uuid DEFAULT NULL::uuid, p_client_name text DEFAULT NULL::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_me uuid := auth.uid();
  v_s public.sales;
  v_lead public.leads;
  v_p public.freelancer_payouts;
  v_amount numeric;
  v_cc numeric; v_cs numeric;
begin
  if v_me is null then raise exception 'refused:%', 'not_authenticated' using errcode = 'P0001'; end if;
  select * into v_s from public.sales where id = p_sale_id;
  -- LLD-480: the correction form is opened from a lead, so the refusal is "there is no
  -- sale on this lead", not "this sale id does not exist". 0124:146 recorded that the
  -- live function raised not_allowed here and left it because the app matched it; the
  -- app matches codes now, so the row's own code goes in.
  if v_s.id is null then
    raise exception 'refused:%', 'sale_required' using errcode = 'P0001';
  end if;
  select * into v_lead from public.leads where id = v_s.lead_id;

  if not (public.is_company_wide() or v_s.closing_seller_id = v_me or v_lead.owner_id = v_me) then
    raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
  end if;

  if p_sale_date is not null and p_sale_date <> v_s.sale_date and v_s.freelancer_payout_id is not null then
    select * into v_p from public.freelancer_payouts where id = v_s.freelancer_payout_id;
    if v_p.id is not null then
      if v_p.paid_at is not null then
        raise exception 'refused:%', 'sale_in_paid_payout' using errcode = 'P0001';
      end if;
      if date_trunc('month', p_sale_date)::date <> v_p.period_month then
        raise exception 'refused:%', 'sale_in_payout_month'
          using errcode = 'P0001',
                detail = format('period=%s', v_p.period_month);
      end if;
    end if;
  end if;

  v_amount := coalesce(p_amount, v_s.amount);
  if v_amount <= 0 then raise exception 'refused:%', 'amount_not_positive' using errcode = 'P0001'; end if;
  v_cc := public.crm_sale_commission(v_amount, v_s.split_pct_closing);
  v_cs := public.crm_sale_commission(v_amount, v_s.split_pct_source);

  if p_closing_seller is not null and p_closing_seller <> v_s.closing_seller_id then
    if not exists (select 1 from public.profiles p where p.id = p_closing_seller) then
      raise exception 'refused:%', 'seller_not_found' using errcode = 'P0001';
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
end $function$;

-- ============================================================================
-- reverse
--
--   re-apply 0187 for crm_update_sale, whose refusal on this path is sale_not_found.
-- ============================================================================
