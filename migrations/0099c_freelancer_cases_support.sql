-- ============================================================================
-- 0099c_freelancer_cases_support.sql
-- Applied: 2026-12-30
-- Status: live
-- What it does: Three things the freelancer cases need: crm_freelancer_payout_paid accepts the head of sales, a fixture builder and its cleanup, and the support cases.
-- Source file: 99c_freelancer_cases_support-6079cc44.sql (md5 287537bb706cc1e72cea02080b9ec0bf)
-- Committed verbatim below this header; only this block was added.
-- ============================================================================

-- ============================================================================
-- 99c_freelancer_cases_support.sql
--
-- Three things the behaviour cases for the freelancer module need:
--   1. crm_freelancer_payout_paid accepts the head of sales as well as the
--      owner (O-FREE-05.R1 lists the roles as O and H; the LLD's 4.19 said
--      owner only. The requirement is the source of truth. See the note at
--      the end of this file.)
--   2. a fixture builder and its cleanup, so a case can get a lead, a
--      freelancer and a sale in one call and leave nothing behind.
--   3. a readable audit count, because audit_log is readable by the owner
--      only and the suite has no owner account.
--
-- Everything is additive. The fixture and the read helper are guarded by the
-- same test._guard() as the rest of the hook layer, so only qa can call them.
-- test.test_seed and test.test_reset are NOT touched: 84, 85, 87 and 88 fixed
-- them and a rewrite here would undo those fixes.
-- ============================================================================

begin;

-- ---- 1. the paid mark: owner or head of sales -----------------------------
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
  if v_p.paid_at is not null then raise exception 'المستخلص ده متعلم مدفوع قبل كده'; end if;

  update public.freelancer_payouts set paid_at = now(), paid_by = v_me where id = p_payout_id;

  perform public.crm_audit_write('account', 'freelancer_payouts', p_payout_id, 'paid_at',
    null, now()::text, jsonb_build_object('amount', v_p.amount));

  return jsonb_build_object('payout_id', p_payout_id, 'paid_at', now(), 'paid_by', v_me);
end $fn$;

-- ---- 2. the fixture: a freelancer, a QA lead, and a sale ------------------
create or replace function public.test_seed_freelancer_sale(
  p_amount numeric default 1000000,
  p_term_kind text default 'pct',
  p_term_value numeric default 2,
  p_with_sale boolean default true,
  p_lead_id uuid default null
) returns jsonb
language plpgsql security definer set search_path = public, test
as $fn$
declare
  v_uid uuid := test._guard();
  v_fl uuid;
  v_lead uuid := p_lead_id;
  v_sale uuid;
  v_res jsonb;
begin
  insert into public.freelancers (name, phone_e164, term_kind, term_value, active, created_by)
  values ('QA seed فريلانسر ' || substr(gen_random_uuid()::text, 1, 6),
          '+20105' || lpad((random() * 9999999)::int::text, 7, '0'),
          p_term_kind, p_term_value, true, v_uid)
  returning id into v_fl;

  if v_lead is null then
    insert into public.leads (full_name, phone_e164, phone_raw, owner_id, project, freelancer_id)
    values ('QA seed فريلانسر ليد ' || substr(gen_random_uuid()::text, 1, 6),
            '+20104' || lpad((random() * 9999999)::int::text, 7, '0'), '+20104', v_uid, 'QA seed', v_fl)
    returning id into v_lead;
    insert into public.lead_state (lead_id, status_code, updated_by) values (v_lead, 'meeting_set', v_uid);
  else
    update public.leads set freelancer_id = v_fl where id = v_lead;
  end if;

  if p_with_sale then
    v_res := public.crm_create_sale(v_lead, p_amount, 100, null, null, null);
    v_sale := (v_res ->> 'sale_id')::uuid;
  end if;

  return jsonb_build_object('lead_id', v_lead, 'sale_id', v_sale, 'freelancer_id', v_fl,
                            'seller_id', v_uid, 'amount', p_amount,
                            'term_kind', p_term_kind, 'term_value', p_term_value);
end $fn$;

-- ---- 3. the cleanup ------------------------------------------------------
create or replace function public.test_cleanup_freelancer()
returns jsonb
language plpgsql security definer set search_path = public, test
as $fn$
declare
  v_uid uuid := test._guard();
  v_leads uuid[];
  v_fls uuid[];
  v_sales int := 0;
  v_pay int := 0;
  v_freelancers int := 0;
begin
  select array_agg(id) into v_leads from public.leads
   where owner_id = v_uid and coalesce(full_name, '') like 'QA seed%';
  select array_agg(id) into v_fls from public.freelancers
   where coalesce(name, '') like 'QA seed%';

  if v_fls is not null then
    delete from public.freelancer_payouts where freelancer_id = any(v_fls);
    get diagnostics v_pay = row_count;
  end if;

  if v_leads is not null then
    delete from public.sales where lead_id = any(v_leads);
    get diagnostics v_sales = row_count;
    delete from public.attempts where lead_id = any(v_leads);
    delete from public.meetings where lead_id = any(v_leads);
    delete from public.lead_labels where lead_id = any(v_leads);
    delete from public.lead_events where lead_id = any(v_leads);
    delete from public.batch_leads where lead_id = any(v_leads);
    delete from public.lead_state where lead_id = any(v_leads);
    delete from public.leads where id = any(v_leads);
  end if;

  if v_fls is not null then
    delete from public.freelancers where id = any(v_fls);
    get diagnostics v_freelancers = row_count;
  end if;

  return jsonb_build_object('sales', v_sales, 'payouts', v_pay, 'freelancers', v_freelancers);
end $fn$;

-- ---- 4. a readable audit count -------------------------------------------
create or replace function public.test_audit_count(
  p_entity text,
  p_entity_id uuid default null
) returns integer
language plpgsql security definer set search_path = public, test
as $fn$
declare v_n integer;
begin
  perform test._guard();
  select count(*) into v_n from public.audit_log a
   where a.entity = p_entity
     and (p_entity_id is null or a.entity_id = p_entity_id::text);
  return v_n;
end $fn$;

-- ---- 5. grants -----------------------------------------------------------
grant execute on function public.test_seed_freelancer_sale(numeric,text,numeric,boolean,uuid) to authenticated;
grant execute on function public.test_cleanup_freelancer() to authenticated;
grant execute on function public.test_audit_count(text,uuid) to authenticated;

revoke execute on function public.test_seed_freelancer_sale(numeric,text,numeric,boolean,uuid) from public, anon;
revoke execute on function public.test_cleanup_freelancer() from public, anon;
revoke execute on function public.test_audit_count(text,uuid) from public, anon;

commit;

-- ============================================================================
-- The rule change, stated plainly so it can be reversed in one line:
-- O-FREE-05.R1 gives the payout screen the roles O and H, and its acceptance
-- refuses a team lead and a seller and nobody else. The LLD (4.19) narrowed
-- the paid mark to the owner alone. The requirement wins here, so the head of
-- sales can mark a payout paid, and every mark still records who and when.
-- To go back to the owner only, replace is_company_wide() with a role check
-- for 'owner' in crm_freelancer_payout_paid.
--
-- Probes after applying, as qa:
--   select public.test_seed_freelancer_sale(1000000,'pct',2,true,null);
--   select public.test_audit_count('sales');
--   select public.test_cleanup_freelancer();
-- As a seller, all three are refused by test._guard.
-- ============================================================================

-- reverse
-- begin;
--   drop function if exists public.test_audit_count(text,uuid);
--   drop function if exists public.test_cleanup_freelancer();
--   drop function if exists public.test_seed_freelancer_sale(numeric,text,numeric,boolean,uuid);
--   -- crm_freelancer_payout_paid is restored by re-running 99b
-- commit;
