-- ============================================================================
-- 0162_a_sale_amount_change_leaves_a_history_row.sql
-- Status: applied on live, 2026-12-31.
-- What it does: the sale's split history gains the two amounts, and a recompute writes
-- a row.
--   LLD-005  crm_update_sale recomputes both commissions from a new amount (0114:236-237)
--            but writes no history row
-- The design's 2.3.8 gives sale_split_history a percentage pair and a commission pair
-- and no amount, so a row written on an amount change could not say what changed. Two
-- columns fix that: old_amount and new_amount, numeric(14,2), the same type as
-- sales.amount. Both are nullable, because every row written before this file records a
-- split change and has no amount to give.
-- The row is written only when the amount actually moves, and it carries the unchanged
-- percentages so the pair still reads as a split row.
-- Checked against the merged branch: the table had no amount columns, crm_update_sale
-- inserted nothing into it, and two overloads of crm_update_sale existed side by side.
-- ============================================================================

begin;

alter table public.sale_split_history
  add column if not exists old_amount numeric(14,2),
  add column if not exists new_amount numeric(14,2);

comment on column public.sale_split_history.old_amount is
  'LLD-005: the sale amount before a recompute. Null on the rows that record a split change.';
comment on column public.sale_split_history.new_amount is
  'LLD-005: the sale amount after a recompute. Null on the rows that record a split change.';

-- 0114 rewrote crm_update_sale with a different argument list (it swapped p_freelancer_id
-- for p_client_name), so the 0094 version survived beside it and the name now resolves to
-- two functions. A call that names only p_sale_id and p_amount is ambiguous and the RPC
-- layer refuses it — found while testing this file, and fixed here because this is the
-- function the file changes. The 0094 signature is the superseded one.
drop function if exists public.crm_update_sale(uuid, numeric, uuid, uuid, date, uuid);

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

  /* LLD-005: an amount change recomputes both commissions, so it writes a history row
     the way a split change does (crm_set_sale_split). The two amounts are what makes
     the row readable: without them it would say the commissions moved and not why. */
  if p_amount is not null and p_amount <> v_s.amount then
    insert into public.sale_split_history (
      sale_id, changed_by, old_pct_closing, new_pct_closing,
      old_commission_closing, new_commission_closing,
      old_commission_source, new_commission_source,
      old_amount, new_amount)
    values (p_sale_id, v_me, v_s.split_pct_closing, v_s.split_pct_closing,
            v_s.commission_closing, v_cc,
            v_s.commission_source, v_s.commission_source,
            v_s.amount, v_amount);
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

commit;

-- reverse
-- begin;
--   -- re-apply 0114's crm_update_sale, which writes no history row
--   alter table public.sale_split_history drop column if exists old_amount,
--                                        drop column if exists new_amount;
-- commit;
