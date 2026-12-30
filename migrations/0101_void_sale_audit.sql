-- ============================================================================
-- 0101_void_sale_audit.sql
-- Applied: 2026-12-30
-- Status: live
-- What it does: Follow-up to 100: the sale reversal now writes audit_log as well as lead_events; only crm_void_sale changes.
-- Source file: 101_void_sale_audit-87342398.sql (md5 b856a66794c103bd4cc2e5eb71d2f796)
-- Committed verbatim below this header; only this block was added.
-- ============================================================================

-- ============================================================================
-- 101_void_sale_audit.sql
--
-- Follow-up to 100: the sale reversal now writes audit_log as well as lead_events.
-- Only crm_void_sale changes; nothing else in 100 moves.
--
-- crm_audit_write(p_kind text, p_target_table text, p_target_id uuid, p_field text,
--                 p_old text, p_new text, p_meta jsonb) returns bigint, needs a session.
-- p_kind 'account' is the one that fits a void, and the sale id, the lead, the amount,
-- the reason and who did it go in p_meta.
-- ============================================================================

begin;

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

  /* both trails are wanted: lead_events above, audit_log here */
  perform public.crm_audit_write(
    p_kind         => 'account',
    p_target_table => 'sales',
    p_target_id    => v_s.id,
    p_field        => 'voided_at',
    p_old          => null,
    p_new          => now()::text,
    p_meta         => jsonb_build_object(
                        'sale_id', v_s.id, 'lead_id', v_s.lead_id,
                        'amount', v_s.amount, 'reason', p_reason, 'voided_by', v_me));

  return jsonb_build_object('sale_id', v_s.id, 'lead_id', v_s.lead_id, 'reopened', true);
end $fn$;

revoke execute on function public.crm_void_sale(uuid, text) from public, anon;
grant  execute on function public.crm_void_sale(uuid, text) to authenticated;

commit;

-- ============================================================================
-- After applying, as the owner, on a closed lead:
--   select public.crm_void_sale('<sale>', 'wrong unit');
--   select count(*) from public.audit_log where target_id = '<sale>';   -- 1
--   select event_type from public.lead_events where lead_id = '<lead>' order by at desc limit 2;
-- ============================================================================

-- reverse: re-apply 100_sale_closes_lead.sql (its crm_void_sale has no audit call)
