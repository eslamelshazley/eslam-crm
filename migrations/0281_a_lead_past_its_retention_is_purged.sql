-- ============================================================================
-- 0281_a_lead_past_its_retention_is_purged.sql
-- Status: new, not applied
-- What it does: adds crm_purge_lead(p_lead_id), the writer the retention rule has
--   never had. O-OPS-04.R1 keeps each data type for the period D7 gives it and purges
--   what is past it - "the lead and its personal data 36 months after the last
--   activity, with the attempts, meetings, details and audit rows that hang off it
--   purged in the same pass" - and O-AUDIT-01.R4 keeps a lead's audit rows until the
--   lead is purged and then takes them with it. Nothing in the build did either half,
--   so the survival half could be checked and the purge half could not.
--
-- WHAT IT DELETES, and in this order:
--   1. the audit rows that name this lead - entity 'leads' with entity_id the lead's
--      id (the shape crm_audit_write writes, 0099b), and the distribution rows whose
--      detail.meta.leads array holds it (the shape crm_claim_leads writes, 0119);
--   2. the lead row itself. Everything that hangs off a lead already cascades from it:
--      attempts, lead_state, lead_labels, lead_events, meetings, batch_leads,
--      roleplays, lead_cil and cil_requests are ON DELETE CASCADE, and client_deals
--      and resale_interests are ON DELETE SET NULL (0081, the live baseline). So the
--      pass is two statements, and it is the foreign keys - not a list written here -
--      that decide what goes.
--
-- THE TWO REFUSALS THAT KEEP IT SAFE:
--   * not_expired - the lead's last activity is inside the retention window. Last
--     activity is the later of updated_at and last_attempt_at, so a lead still being
--     called never comes due. The window is settings.retention_months (default 36,
--     0081), which is the owner's setting, and 36 when the row is missing.
--   * has_sale - the lead carries a sale. A sale is a CASCADE child of the lead, so a
--     purge would take the company's commercial record and move every period's
--     figures. O-OPS-04.R1 purges "the lead and its personal data ... with the
--     attempts, meetings, details and audit rows", and a sale is none of those; the
--     erase path (crm_anonymize_lead, 0212) keeps the record for the same reason.
--     This is the one judgement call in the file, and it is the conservative side.
--
-- WHO MAY CALL IT: is_company_wide() - the owner and the head of sales, the same test
-- crm_anonymize_lead makes and the roles O-OPS-04.R1 gives the retention rule. A team
-- lead is refused not_yours.
--
-- NO AUDIT ROW OF ITS OWN, deliberately: audit_log.action is a closed set (account,
-- export, distribution, settings - 0123), so a purge row would need a new value and a
-- migration to widen the check. Writing it under 'account' would be a lie. The
-- operation is recorded by the lead being gone; if a purge log is wanted, that is a
-- schema decision and a separate row.
--
-- Closes: the purge half of O-OPS-04.R1 and O-AUDIT-01.R4. The survival half is
-- already the case and is not touched.
-- Design references: O-OPS-04.R1, O-AUDIT-01.R4, D7.
-- Dependencies: 0081 (the cascade rules this relies on), 0123 (audit_log's shape),
-- 0212 (crm_anonymize_lead, the sibling operation and its permission test).
-- Behaviour changes to check before deploy: none on any existing path - the function
-- is new and nothing calls it until the panel's control ships with it.
-- Reverse:
--   drop function if exists public.crm_purge_lead(uuid);
-- Selects that would block it: none - no constraint is added.
--   select count(*) from public.leads l
--    where l.last_attempt_at < now() - interval '36 months'
--      and not exists (select 1 from public.sales s where s.lead_id = l.id);
--    -- the rows this would purge today
-- ============================================================================

begin;

create or replace function public.crm_purge_lead(p_lead_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $fn$
declare
  v_me     uuid := auth.uid();
  v_months integer;
  v_last   timestamptz;
  v_audit  integer := 0;
begin
  if v_me is null or not public.is_company_wide() then
    raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
  end if;

  select greatest(coalesce(l.updated_at, l.entered_at, l.created_at),
                  coalesce(l.last_attempt_at, l.entered_at, l.created_at))
    into v_last
    from public.leads l
   where l.id = p_lead_id
     for update;
  if not found then
    raise exception 'refused:%', 'lead_not_found' using errcode = 'P0001';
  end if;

  select coalesce(s.retention_months, 36) into v_months from public.settings s where s.id = 1;
  v_months := coalesce(v_months, 36);

  if v_last > now() - make_interval(months => v_months) then
    raise exception 'refused:%', 'not_expired' using errcode = 'P0001';
  end if;

  if exists (select 1 from public.sales s where s.lead_id = p_lead_id) then
    raise exception 'refused:%', 'has_sale' using errcode = 'P0001';
  end if;

  delete from public.audit_log a
   where (a.entity = 'leads' and a.entity_id = p_lead_id::text)
      or (a.action = 'distribution'
          and (a.detail -> 'meta' -> 'leads') @> to_jsonb(p_lead_id::text));
  get diagnostics v_audit = row_count;

  delete from public.leads l where l.id = p_lead_id;

  return jsonb_build_object('ok', true,
                            'lead_id', p_lead_id,
                            'audit_rows', v_audit,
                            'keep_months', v_months,
                            'last_activity', v_last);
end $fn$;

revoke execute on function public.crm_purge_lead(uuid) from public, anon;
grant execute on function public.crm_purge_lead(uuid) to authenticated;
grant execute on function public.crm_purge_lead(uuid) to service_role;

commit;
