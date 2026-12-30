-- ============================================================================
-- 0124_sale_closing_seller_and_label_delete.sql
-- Applied: not applied — written 2026-12-30, waiting on the owner.
-- Status: applied on live, 2026-12-31.
-- What it does: two server gaps that stopped a screen from doing its rule.
--   1. crm_update_sale gains p_closing_seller, the one party column S-DEAL-02.R1 lets a
--      correction move. 0094 wrote the function without it, so the closed-deals form
--      could not correct the closing seller at all.
--   2. A before-delete trigger on labels removes the lead links and the routing rows in
--      the same statement as the label, so a failure between the client's three deletes
--      cannot leave a label half gone (S-LABEL-01.R3, LLD-1150).
-- Schema change: one function replaced with a wider signature, one trigger function,
-- one trigger. No table, no column, no data.
-- Design link: LLD-051 (4.14), S-DEAL-02.R1; S-LABEL-01.R3, LLD-1150.
-- ============================================================================

begin;

-- ---- 1. crm_update_sale: the closing seller becomes correctable ----------------
-- LLD-051 gives the function six parameters and says `p_closing_seller` is the only
-- party column a correction may move: `source_seller_id` and `freelancer_id` are not
-- parameters there, so no correction can move them (S-DEAL-02.R1, D3, O-FREE-04.R1).
-- 0094 wrote five, with p_freelancer_id in place of the design's p_closing_seller and
-- p_client_name. This adds the closing seller and keeps the live freelancer parameter,
-- because removing a parameter the app uses is a different decision and not this file's.
--
-- The signature widens, so `create or replace` cannot do it: the five-argument function
-- is dropped and the six-argument one created in the same transaction. A caller that
-- still passes five arguments resolves to the new function through the default, so
-- nothing that works today stops working.
drop function if exists public.crm_update_sale(uuid, numeric, uuid, uuid, date);

create or replace function public.crm_update_sale(
  p_sale_id uuid,
  p_amount numeric default null,
  p_unit_id uuid default null,
  p_freelancer_id uuid default null,
  p_sale_date date default null,
  p_closing_seller uuid default null
) returns jsonb
language plpgsql security definer set search_path = public
as $fn$
declare
  v_me uuid := auth.uid();
  v_s public.sales;
  v_amount numeric;
  v_fl public.freelancers;
  v_flc numeric;
  v_closing uuid;
begin
  if v_me is null then raise exception 'not_authenticated'; end if;
  select * into v_s from public.sales where id = p_sale_id;
  if v_s.id is null then raise exception 'البيعة مش موجودة'; end if;
  if not (public.is_company_wide() or v_s.closing_seller_id = v_me) then raise exception 'not_allowed'; end if;

  v_amount := coalesce(p_amount, v_s.amount);
  if v_amount <= 0 then raise exception 'قيمة البيع لازم تكون أكبر من صفر'; end if;

  -- S-DEAL-02.R1: the correction moves the closing seller and nothing else about the
  -- parties. The target has to be a live account, or the sale would point at someone who
  -- cannot sign in. The message is this file's own; the design names no text for it.
  v_closing := v_s.closing_seller_id;
  if p_closing_seller is not null and p_closing_seller is distinct from v_s.closing_seller_id then
    select p.id into v_closing
      from public.profiles p
     where p.id = p_closing_seller
       and p.active
       and p.deleted_at is null;
    if v_closing is null then raise exception 'السيلز مش موجود أو مش نشط'; end if;
  end if;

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
         closing_seller_id = v_closing,
         commission_closing = public.crm_sale_commission(v_amount, split_pct_closing),
         commission_source = public.crm_sale_commission(v_amount, split_pct_source),
         updated_at = now(), updated_by = v_me
   where id = p_sale_id;

  return jsonb_build_object('sale_id', p_sale_id, 'amount', v_amount,
                            'closing_seller_id', v_closing,
                            'source_seller_id', v_s.source_seller_id,
                            'commission_closing', public.crm_sale_commission(v_amount, v_s.split_pct_closing),
                            'freelancer_commission', v_flc);
end $fn$;

grant execute on function public.crm_update_sale(uuid, numeric, uuid, uuid, date, uuid) to authenticated;
revoke execute on function public.crm_update_sale(uuid, numeric, uuid, uuid, date, uuid) from public, anon;

-- ---- 2. deleting a label takes its links and its routing with it --------------
-- S-LABEL-01.R3 (LLD-1150): force a failure inside the delete and the label, its links
-- and its routing rows are all still there. The client does the three deletes itself
-- today (lead_labels, routing, labels), and a failure between them leaves a label gone
-- with its links behind. A before-delete trigger runs inside the same statement and the
-- same transaction as the label delete, so either all three happen or none do.
--
-- The two child foreign keys already carry on delete cascade in the baseline, so this is
-- not what makes the delete safe by itself; it makes the intent explicit at the table,
-- and it keeps the cleanup right even where a cascade is missing.
create or replace function public.crm_labels_before_delete() returns trigger
language plpgsql security definer set search_path = public
as $fn$
begin
  delete from public.lead_labels where label_id = old.id;
  delete from public.routing     where label_id = old.id;
  return old;
end $fn$;

revoke execute on function public.crm_labels_before_delete() from public, anon, authenticated;

drop trigger if exists labels_before_delete on public.labels;
create trigger labels_before_delete
  before delete on public.labels
  for each row execute function public.crm_labels_before_delete();

commit;

-- ============================================================================
-- What this file does not do
--
-- 1. No p_client_name. The design's signature in LLD-051 carries one, and `sales` has no
--    client-name column for it to write: the client name lives on the lead. Where that
--    parameter should write is not settled by the design, so it is reported rather than
--    guessed.
--
-- 2. No removal of p_freelancer_id. The design says no correction may move the
--    freelancer, and 0094 lets it. Taking a live parameter away changes what the app can
--    do today, so it is the owner's call, not this file's.
--
-- 3. No change to the refusal texts. LLD-051 names `refused:not_yours` and
--    `refused:sale_required`; the live function raises 'not_allowed' and
--    'البيعة مش موجودة', and the app matches those today, so they stay.
--
-- 4. No lead_events row per changed field. LLD-051's Writes line asks for one; 0094
--    writes none and the app's correction form does not read them yet. Adding it only for
--    the closing seller would be half a contract, so it is reported instead.
-- ============================================================================

-- reverse
-- begin;
--   drop trigger if exists labels_before_delete on public.labels;
--   drop function if exists public.crm_labels_before_delete();
--   drop function if exists public.crm_update_sale(uuid, numeric, uuid, uuid, date, uuid);
--   -- the five-argument function is restored by re-running 0094's block for it.
-- commit;
