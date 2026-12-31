-- ============================================================================
-- 0250_the_sale_correction_speaks_codes.sql
-- Status: new, not applied
-- What it does: rewrites crm_update_sale - the deal-edit control's write side - so it is the
-- function 4.14 describes and the tree's own rules require.
--
-- The function exists in the repo (0094, then 0112, 0114, 0124, 0134, 0162, 0169, 0173, 0212),
-- but the lineage lost things on the way and never got the last sweep:
--   1. Its refusals are not codes. It raises 'not_authenticated', 'not_allowed' and three Arabic
--      sentences, so the app - which reads refused:<code> and paints i18n's err.<code> - cannot
--      say what went wrong, and LLD 16 forbids an Arabic string coming from the server at all.
--      That is why the deal-edit control shows a refusal line instead of saving.
--   2. 0162 recomputed commission_tl when the amount changed and wrote the sale_split_history
--      row; 0212's body, which is the newest, recomputes neither. On live's lineage an amount
--      correction moves the closing commission and leaves the team lead's commission on the old
--      amount - a wrong number in someone's pay.
--   3. 4.14 asks for "a lead_events row per changed field"; the body writes audit_log rows only,
--      so the correction never appears on the lead's own trail.
--   4. 4.14's return carries the five figures of 4.13, split_pct_tl and commission_tl included.
--      The newest body drops both.
--
-- What stays exactly as the design states: p_closing_seller is the only party column it can
-- change. source_seller_id and freelancer_id are not parameters, so no correction can move who
-- made the sale or who is owed on it.
--
-- Closes: LLD-005 (the amount change leaves a history row, which 0212 had lost), LLD-484 and
--   LLD-485 (the payout refusals, kept), and 4.14's return shape.
-- Design references: LLD 4.13, 4.14, LLD 16 (refusal codes), S-DEAL-02.R4/R5/R6, O-FREE-04.R1,
--   O-AUDIT-01.R1
-- Dependencies: 0162 (the body this restores), 0212 (the flag around the client-name rename),
--   0169/0173 (the payout refusals), 0119 (crm_sale_commission), 0196/0197 (the lead guard)
-- Behaviour changes to check before deploy
--   1. An amount correction now recomputes commission_tl as well as commission_closing, and
--      recomputes a freelancer's percentage commission; a fixed freelancer term is left alone.
--   2. Every refusal is refused:<code>: not_authenticated, sale_required, not_yours,
--      amount_not_positive, seller_not_found, sale_in_paid_payout, sale_in_payout_month.
--   3. The caller must own the lead or be company-wide. The previous body also let the sale's
--      closing seller through even after the lead left them; that is gone, which is a
--      tightening, and it is the one behaviour here that could refuse a caller who was allowed
--      yesterday.
--   4. A voided sale is refused: it is history, and a correction to it would rewrite a period
--      that has been reported.
-- Reverse: 0212's definition of the same function, applied again.
-- Selects that would block it: none - a function body is replaced.
--   select count(*) from public.sales where commission_tl is distinct from
--          public.crm_sale_commission(amount, split_pct_tl);   -- rows a past amount change left behind
-- ============================================================================

begin;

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
  v_fl public.freelancers;
  v_amount numeric;
  v_cc numeric;
  v_ct numeric;
  v_flc numeric;
  v_name text := btrim(coalesce(p_client_name, ''));
begin
  if v_me is null then
    raise exception 'refused:%', 'not_authenticated' using errcode = 'P0001';
  end if;

  select * into v_s from public.sales where id = p_sale_id;
  if v_s.id is null or v_s.voided_at is not null then
    raise exception 'refused:%', 'sale_required' using errcode = 'P0001';
  end if;

  select * into v_lead from public.leads where id = v_s.lead_id;

  /* 4.14: a seller who does not own the lead may not correct its sale. The body this replaces
     also let the closing seller through after the lead had left them; that exception is gone. */
  if not (public.is_company_wide() or v_lead.owner_id = v_me) then
    raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
  end if;

  /* LLD-484, LLD-485: a sale inside a payout that has been paid, or inside another month's
     payout, may not have its date moved. */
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
  if v_amount <= 0 then
    raise exception 'refused:%', 'amount_not_positive' using errcode = 'P0001';
  end if;

  /* both commissions follow the amount - LLD-005, and the reason 0212's body was wrong: it
     recomputed the closing line and left the team lead's on the old amount */
  v_cc := public.crm_sale_commission(v_amount, v_s.split_pct_closing);
  v_ct := public.crm_sale_commission(v_amount, v_s.split_pct_tl);

  /* a percentage freelancer term follows the amount; a fixed one does not */
  v_flc := v_s.freelancer_commission;
  if v_s.freelancer_id is not null then
    select * into v_fl from public.freelancers where id = v_s.freelancer_id;
    if v_fl.id is not null and v_fl.term_kind = 'pct' then
      v_flc := public.crm_sale_commission(v_amount, v_fl.term_value);
    end if;
  end if;

  if p_closing_seller is not null and p_closing_seller <> v_s.closing_seller_id then
    if not exists (select 1 from public.profiles p
                    where p.id = p_closing_seller and coalesce(p.active, true) and p.deleted_at is null) then
      raise exception 'refused:%', 'seller_not_found' using errcode = 'P0001';
    end if;
  end if;

  /* LLD-005: an amount change recomputes the commissions, so it leaves the row a split change
     leaves. The two amounts are what make it readable - without them it says the commissions
     moved and not why. */
  if v_amount <> v_s.amount then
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
         freelancer_commission = v_flc,
         updated_at = now(), updated_by = v_me
   where id = p_sale_id;

  /* 4.14: a lead_events row per changed field, on the lead's own trail. The four logs keep their
     account row beside it; the trail is what the lead's screen reads. */
  if v_amount <> v_s.amount then
    insert into public.lead_events (lead_id, event_type, actor_id, field, old_value, new_value, from_value, to_value)
    values (v_s.lead_id, 'field', v_me, 'sale_amount', v_s.amount::text, v_amount::text,
            v_s.amount::text, v_amount::text);
    perform public.crm_audit_write('account', 'sales', p_sale_id, 'amount',
      v_s.amount::text, v_amount::text, '{}'::jsonb);
  end if;
  if p_unit_id is not null and p_unit_id is distinct from v_s.unit_id then
    insert into public.lead_events (lead_id, event_type, actor_id, field, old_value, new_value, from_value, to_value)
    values (v_s.lead_id, 'field', v_me, 'sale_unit', v_s.unit_id::text, p_unit_id::text,
            v_s.unit_id::text, p_unit_id::text);
    perform public.crm_audit_write('account', 'sales', p_sale_id, 'unit_id',
      v_s.unit_id::text, p_unit_id::text, '{}'::jsonb);
  end if;
  if p_sale_date is not null and p_sale_date <> v_s.sale_date then
    insert into public.lead_events (lead_id, event_type, actor_id, field, old_value, new_value, from_value, to_value)
    values (v_s.lead_id, 'field', v_me, 'sale_date', v_s.sale_date::text, p_sale_date::text,
            v_s.sale_date::text, p_sale_date::text);
    perform public.crm_audit_write('account', 'sales', p_sale_id, 'sale_date',
      v_s.sale_date::text, p_sale_date::text, '{}'::jsonb);
  end if;
  if p_closing_seller is not null and p_closing_seller <> v_s.closing_seller_id then
    insert into public.lead_events (lead_id, event_type, actor_id, field, old_value, new_value, from_value, to_value)
    values (v_s.lead_id, 'field', v_me, 'sale_closing_seller',
            v_s.closing_seller_id::text, p_closing_seller::text,
            v_s.closing_seller_id::text, p_closing_seller::text);
    perform public.crm_audit_write('account', 'sales', p_sale_id, 'closing_seller_id',
      v_s.closing_seller_id::text, p_closing_seller::text, '{}'::jsonb);
  end if;
  if v_name <> '' and v_name <> coalesce(v_lead.full_name, '') then
    /* LLD-857: the guard refuses a name or phone change unless the write is internal, and this
       correction is the one staff path that renames a client. */
    perform set_config('crm.internal', 'on', true);
    update public.leads set full_name = v_name, updated_at = now() where id = v_s.lead_id;
    perform set_config('crm.internal', 'off', true);
    insert into public.lead_events (lead_id, event_type, actor_id, field, old_value, new_value, from_value, to_value)
    values (v_s.lead_id, 'field', v_me, 'full_name', v_lead.full_name, v_name,
            v_lead.full_name, v_name);
    perform public.crm_audit_write('account', 'leads', v_s.lead_id, 'full_name',
      v_lead.full_name, v_name, jsonb_build_object('via', 'sale_correction'));
  end if;

  return jsonb_build_object('ok', true,
                            'sale_id', p_sale_id, 'amount', v_amount,
                            'split_pct_closing', v_s.split_pct_closing, 'commission_closing', v_cc,
                            'split_pct_tl', v_s.split_pct_tl, 'commission_tl', v_ct,
                            'split_pct_source', v_s.split_pct_source, 'commission_source', v_s.commission_source,
                            'freelancer_id', v_s.freelancer_id,
                            'freelancer_commission', v_flc,
                            'net_to_company', round(v_amount - v_cc - v_ct - coalesce(v_flc, 0), 2));
end $fn$;

grant execute on function public.crm_update_sale(uuid, numeric, uuid, date, uuid, text) to authenticated;
revoke execute on function public.crm_update_sale(uuid, numeric, uuid, date, uuid, text) from public, anon;

commit;
