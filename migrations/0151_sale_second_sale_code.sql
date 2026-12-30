-- ============================================================================
-- 0151_sale_second_sale_code.sql
-- Status: applied on live, 2026-12-31.
-- What it does: the sale path refuses a second sale with a code instead of a
-- sentence, the way 0149 made the save path raise its four.
--   LLD-469  `second_sale` — «فيه بيعة متسجلة على الليد ده» (S-DEAL-01.R1)
-- The words already exist: crm-intake.js:326 carries second_sale in its REFUSE map,
-- so the moment the server raises the code the screen renders the design's own
-- Arabic and a case can assert the code. Until now the mapping was never reached,
-- because 0114:84-88 raised two Arabic sentences instead.
-- Two raises become the one code, because they are the one fact: a lead that carries
-- a sale is closed by that sale (0100), so the closed check and the sale check fire
-- on the same attempt and both mean "a sale is already recorded on this lead".
-- Everything else in the body is 0114:56-157 verbatim, including the other refusals
-- this row does not name. The function's signature and grants are unchanged.
-- ============================================================================

begin;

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
  if v_lead.closed_at is not null then
    raise exception 'refused:%', 'second_sale' using errcode = 'P0001';
  end if;
  if coalesce(p_amount,0) <= 0 then raise exception 'قيمة البيع لازم تكون أكبر من صفر'; end if;
  if exists (select 1 from public.sales where lead_id = p_lead_id and voided_at is null) then
    raise exception 'refused:%', 'second_sale' using errcode = 'P0001';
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

commit;

-- reverse
-- begin;
--   -- re-apply 0114:56-157, which raises the two Arabic sentences again
-- commit;
