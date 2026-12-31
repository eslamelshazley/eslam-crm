-- ============================================================================
-- 0212_a_staff_write_cannot_change_the_contact_data.sql
-- Status: applied on live, 2026-12-31.
-- What it does: guard_lead_update refuses a change to leads.phone_e164 or leads.full_name
-- unless the write carries the internal flag, the same way it already refuses an owner
-- change. The rule: a staff save does not change the contact data of a lead (design 6.x,
-- the lead screen's row), and the two fields were the only ones still open to a direct
-- write by a team lead, the head of sales or the owner, because the guard's second check
-- returns early for every staff role before it looks at a field.
-- Two functions legitimately change them and now say so with the flag:
--   crm_update_sale (the sale correction's client-name rename), and
--   crm_anonymize_lead (the masked name and number a deletion leaves behind).
-- Both are recreated here with the flag around that one statement and are otherwise
-- 0173's and 0119's bodies unchanged.
-- Closes: LLD-857.
-- Design references: O-PIPE-07.R4-R6, D4
-- Dependencies: 0196/0197 (the guard as it stands), 0173 (crm_update_sale), 0119
-- (crm_anonymize_lead)
-- Behaviour changes to check before deploy: a screen that let staff correct a phone or a
-- name now gets refused:lead_fields_locked instead of writing. Nothing else in the guard
-- moves - locked_until, list_id and entered_at keep their present shape.
-- Reverse: 0197's guard_lead_update, 0173's crm_update_sale and 0119's crm_anonymize_lead,
-- applied again.
-- Selects that would block it: none - no constraint is added.
--   select id, full_name, phone_e164, updated_at from public.leads
--    where updated_at > now() - interval '7 days' order by updated_at desc limit 50;
--     -- leads whose name or phone was changed recently, to see whether a screen did it
-- ============================================================================

begin;

create or replace function public.guard_lead_update()
returns trigger
language plpgsql
security definer
set search_path = public
as $function$
begin
  -- LLD-331 and LLD-857: a lead's owner, its phone and its name move through the
  -- functions and nowhere else. Until now the first check covered the owner only and the
  -- second one let every staff role through before it looked at a field, so a team lead,
  -- the head of sales or the owner could rewrite a phone or a name straight from a screen.
  if (new.owner_id     is distinct from old.owner_id
      or new.phone_e164 is distinct from old.phone_e164
      or new.full_name  is distinct from old.full_name) and not public.internal() then
    raise exception 'refused:%', 'lead_fields_locked' using errcode = 'P0001';
  end if;

  if auth.uid() is null or public.is_owner() or public.is_head_of_sales() or public.is_team_lead()
     or public.internal() then
    return new;
  end if;

  if new.owner_id is distinct from old.owner_id
     or new.locked_until is distinct from old.locked_until
     or new.list_id is distinct from old.list_id
     or new.entered_at is distinct from old.entered_at then
    raise exception 'refused:%', 'lead_fields_locked' using errcode = 'P0001';
  end if;
  return new;
end;
$function$;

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
    -- LLD-857: the guard now refuses a name or phone change unless the write is internal.
    perform set_config('crm.internal', 'on', true);
    update public.leads set full_name = btrim(p_client_name) where id = v_s.lead_id;
    perform set_config('crm.internal', 'off', true);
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

grant execute on function public.crm_update_sale(uuid, numeric, uuid, date, uuid, text) to authenticated;
revoke execute on function public.crm_update_sale(uuid, numeric, uuid, date, uuid, text) from public, anon;

create or replace function public.crm_anonymize_lead(p_lead_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $fn$
declare
  v_me uuid := auth.uid();
  v_phone text;
  v_masked text;
begin
  if v_me is null or not public.is_company_wide() then
    raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
  end if;

  select l.phone_e164 into v_phone from public.leads l where l.id = p_lead_id for update;
  if not found then
    raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
  end if;

  -- a masked number that still passes the phone check: +99 then twelve digits
  v_masked := '+99' || lpad((abs(hashtext(p_lead_id::text)))::text, 12, '0');

  -- LLD-857: the guard refuses a name or phone change unless the write is internal, and
  -- this function is the one place that must change both.
  perform set_config('crm.internal', 'on', true);
  update public.leads
     set full_name = 'محذوف',
         phone_e164 = v_masked,
         phone_raw = null,
         updated_at = now()
   where id = p_lead_id;
  perform set_config('crm.internal', 'off', true);

  insert into public.suppression (phone_e164, reason)
  values (v_phone, 'anonymized')
  on conflict (phone_e164) do nothing;

  return jsonb_build_object('ok', true, 'lead_id', p_lead_id, 'masked_phone', v_masked);
end $fn$;

grant execute on function public.crm_anonymize_lead(uuid) to authenticated;
revoke execute on function public.crm_anonymize_lead(uuid) from public, anon;

commit;
