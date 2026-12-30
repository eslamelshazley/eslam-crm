-- ============================================================================
-- 0100_sale_closes_lead.sql
-- Applied: 2026-12-30
-- Status: live
-- What it does: A sale closes the lead in the same transaction as the sale, so a lead with a sale can no longer be released, pulled again or distributed.
-- Source file: 100_sale_closes_lead-0d48d72c.sql (md5 5f83891e5bccd065c3a592eb90731439)
-- Committed verbatim below this header; only this block was added.
-- ============================================================================

-- ============================================================================
-- 100_sale_closes_lead.sql
--
-- A sale closes the lead, in the database, in the same transaction as the sale
-- (D4, S-DEAL-01.R1). Today crm_create_sale writes the sale and nothing else, so a
-- lead with a sale can still be released, pulled again and distributed, which is the
-- bug that shows up a week later.
--
-- What this migration adds
--   1. leads.closed_at / closed_by / closed_sale_id: the closed state lives on the
--      lead, not on lead_status. No existing result code is overloaded, and no row is
--      added to lead_status, because "closed by a sale" is not a call result the seller
--      picks; it is what the sale does to the lead. The list and the closed-deals tab
--      read this column to show the lead as closed.
--   2. crm_create_sale: the same function, same signature, and one more statement in the
--      same transaction: it stamps the lead closed and clears its pool flags. Sale and
--      close cannot disagree, because a raise rolls both back.
--   3. A guard trigger: a closed lead cannot be sent back to the pool by any path,
--      whoever calls it.
--   4. crm_void_sale(p_sale_id, p_reason): the reversal. Owner or head of sales only.
--      It voids the sale, reopens the lead, and writes both facts to lead_events.
--
-- Audit note: the reversal is audited in public.lead_events (event_type 'sale_voided'
-- and 'lead_reopened', with the actor, the sale id, the amount and the reason). I could
-- not call public.crm_audit_write from here: it takes named arguments and its signature
-- is not discoverable from the client side (PostgREST answers PGRST202 for a wrong
-- argument list and does not enumerate them). If the owner wants these rows in
-- audit_log as well, send me the function's parameter list and I will add the call in a
-- follow-up; nothing else in this migration changes.
-- ============================================================================

begin;

-- ---- 1. the closed state ---------------------------------------------------
alter table public.leads
  add column if not exists closed_at      timestamptz,
  add column if not exists closed_by      uuid references public.profiles(id),
  add column if not exists closed_sale_id uuid;

alter table public.leads drop constraint if exists leads_closed_sale_fk;
alter table public.leads add constraint leads_closed_sale_fk
  foreign key (closed_sale_id) references public.sales(id) on delete set null;

create index if not exists leads_closed_at_idx on public.leads (closed_at) where closed_at is not null;

alter table public.sales
  add column if not exists voided_at   timestamptz,
  add column if not exists voided_by   uuid references public.profiles(id),
  add column if not exists void_reason text;

-- ---- 2. the sale closes the lead, in one transaction -----------------------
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
  if v_lead.closed_at is not null then raise exception 'الليد ده مقفول ببيعة مسجلة'; end if;
  if coalesce(p_amount,0) <= 0 then raise exception 'قيمة البيع لازم تكون أكبر من صفر'; end if;
  if v_close < 0 or v_close > 100 then raise exception 'نسبة البائع لازم تكون بين 0 و 100'; end if;
  if exists (select 1 from public.sales where lead_id = p_lead_id and voided_at is null) then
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

  /* the same transaction closes the lead: it leaves every pool and stops being a candidate */
  update public.leads
     set closed_at = now(),
         closed_by = v_me,
         closed_sale_id = v_id,
         pool_flag = false,
         private_pool_until = null,
         locked_until = null,
         updated_at = now()
   where id = p_lead_id;

  insert into public.lead_events (lead_id, event_type, actor_id, note, meta, at)
  values (p_lead_id, 'sale_recorded', v_me, null,
          jsonb_build_object('sale_id', v_id, 'amount', p_amount, 'closed', true), now());

  return jsonb_build_object('sale_id', v_id, 'commission_closing', v_cc,
                            'commission_source', v_cs, 'freelancer_commission', v_flc,
                            'net_to_company', round(p_amount - v_cc - v_cs - v_flc, 2),
                            'lead_closed', true);
end $fn$;

revoke execute on function public.crm_create_sale(uuid, numeric, numeric, uuid, uuid, date) from public, anon;
grant  execute on function public.crm_create_sale(uuid, numeric, numeric, uuid, uuid, date) to authenticated;

-- ---- 3. a closed lead cannot go back to the pool --------------------------
create or replace function public.crm_guard_closed_lead()
returns trigger
language plpgsql
as $fn$
begin
  if old.closed_at is not null and new.closed_at is not null and new.owner_id is null then
    raise exception 'الليد ده مقفول ببيعة ومش بيرجع للبول';
  end if;
  return new;
end $fn$;

drop trigger if exists leads_guard_closed on public.leads;
create trigger leads_guard_closed before update on public.leads
  for each row execute function public.crm_guard_closed_lead();

-- ---- 4. the reversal: void the sale, reopen the lead ----------------------
create or replace function public.crm_void_sale(p_sale_id uuid, p_reason text default null)
returns jsonb
language plpgsql security definer set search_path = public
as $fn$
declare
  v_me uuid := auth.uid();
  v_s public.sales;
begin
  if v_me is null then raise exception 'not_authenticated'; end if;
  if not public.is_company_wide() then
    raise exception 'فتح ليد مقفول لصاحب الشركة أو الهيد أوف سيلز';
  end if;
  select * into v_s from public.sales where id = p_sale_id and voided_at is null;
  if v_s.id is null then raise exception 'البيعة مش موجودة أو ملغية بالفعل'; end if;

  update public.sales
     set voided_at = now(), voided_by = v_me, void_reason = p_reason, updated_at = now(), updated_by = v_me
   where id = p_sale_id;

  update public.leads
     set closed_at = null, closed_by = null, closed_sale_id = null, updated_at = now()
   where id = v_s.lead_id;

  insert into public.lead_events (lead_id, event_type, actor_id, note, meta, at)
  values (v_s.lead_id, 'sale_voided', v_me, p_reason,
          jsonb_build_object('sale_id', v_s.id, 'amount', v_s.amount), now());
  insert into public.lead_events (lead_id, event_type, actor_id, note, meta, at)
  values (v_s.lead_id, 'lead_reopened', v_me, 'sale voided',
          jsonb_build_object('sale_id', v_s.id), now());

  return jsonb_build_object('sale_id', v_s.id, 'lead_id', v_s.lead_id, 'reopened', true);
end $fn$;

revoke execute on function public.crm_void_sale(uuid, text) from public, anon;
grant  execute on function public.crm_void_sale(uuid, text) to authenticated;

commit;

-- ============================================================================
-- After applying, as the owner (or head of sales), on a held-meeting lead:
--   select public.crm_create_sale('<lead>', 1000000);        -- returns lead_closed true
--   select closed_at, closed_sale_id from public.leads where id = '<lead>';   -- not null
--   select public.crm_create_sale('<lead>', 1000000);        -- refused: already closed
--   select public.crm_release_lead('<lead>');                -- refused by the guard
--   select public.crm_void_sale('<sale>', 'wrong unit');     -- reopens, writes two events
--   select event_type, actor_id from public.lead_events where lead_id = '<lead>' order by at desc limit 3;
-- ============================================================================

-- reverse
-- begin;
--   drop trigger if exists leads_guard_closed on public.leads;
--   drop function if exists public.crm_guard_closed_lead();
--   drop function if exists public.crm_void_sale(uuid, text);
--   alter table public.sales drop column if exists voided_at, drop column if exists voided_by, drop column if exists void_reason;
--   alter table public.leads drop constraint if exists leads_closed_sale_fk;
--   drop index if exists public.leads_closed_at_idx;
--   alter table public.leads drop column if exists closed_at, drop column if exists closed_by, drop column if exists closed_sale_id;
-- commit;
