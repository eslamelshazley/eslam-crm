-- ============================================================================
-- 0248_a_deletion_request_is_an_anonymisation.sql
-- Status: new, not applied
-- What it does: answers a customer's data-deletion request without deleting the lead, because
-- 0205's owner's rule says nothing may permanently delete a lead. crm_erase_lead_data takes one
-- lead and one reason, runs crm_anonymize_lead (which masks the name and the number and writes
-- the original number into suppression as 'anonymized'), and then scrubs the free text the
-- anonymiser leaves behind.
--
-- WHY THE SCRUB EXISTS: crm_anonymize_lead masks leads.full_name and leads.phone_e164 and nulls
-- phone_raw. Measured on the chain with one lead named in a note, an attempt note, a meeting note,
-- a field event, a notification body and an audit row: the name survived in six places -
--   lead_state.note, attempts.note, meetings.note (and meetings.feedback), lead_events
--   (old_value, new_value, from_value, to_value), notifications.body, audit_log.detail
-- and the number survived in client_deals.client_phone. A promise of deletion that leaves the
-- name in the call history is not a promise kept, so this function covers them.
--
-- WHAT IT COVERS: leads.full_name, leads.phone_e164, leads.phone_raw (through crm_anonymize_lead);
-- suppression gains the original number; lead_state.note; attempts.note; meetings.note and
-- meetings.feedback; lead_events old/new/from/to values for that lead; notifications.body for
-- that lead; audit_log.detail for that lead; client_deals.client_phone and client_deals.note.
--
-- WHAT IT DOES NOT COVER, deliberately, so nobody assumes otherwise:
--   - money: sales rows, their amounts, dates, splits and commissions stay. A deletion request
--     does not erase what the company was paid, and 4.14's trail explains each change.
--   - resale_interests: it has no client-identity columns this function can name safely, and its
--     own row is the deal's record. If it carries a name, that is a finding for the design.
--   - storage: the two photo buckets and any uploaded file are outside the database. Nothing here
--     reaches them.
--   - the freelancer register, the lists, and the imported file's original rows.
-- This list is the gap. It is written here so the next person extends the function rather than
-- assuming the request is fully answered.
--
-- NOTHING IS DELETED. Not one row. The only writes are updates and inserts, and the record of the
-- erasure is one ops_faults row at kind 'job' with counts and no content.
--
-- Closes: the data-delete control, in the only shape the owner's rule allows.
-- Design references: O-PIPE-07.R4-R6, D4, LLD-857 (the guard around a name change), 0205
-- Dependencies: 0205 (the rule), 0212 (crm_anonymize_lead as it stands), 0119 (the original)
-- Behaviour changes to check before deploy: a request now also blanks the notes and the free text
-- listed above, which the anonymiser alone left readable. Nothing is removed.
-- Reverse:
--   drop function if exists public.crm_erase_lead_data(uuid, text);
-- Selects that would block it: none - it is new.
--   select count(*) from public.lead_events where field = 'erasure';
-- ============================================================================

begin;

create or replace function public.crm_erase_lead_data(p_lead_id uuid, p_reason text default null)
returns jsonb
language plpgsql
security definer
set search_path = public
as $fn$
declare
  v_me uuid := auth.uid();
  v_lead public.leads;
  v_mask constant text := '[محذوف]';
  n_state integer := 0;
  n_attempts integer := 0;
  n_meetings integer := 0;
  n_events integer := 0;
  n_notif integer := 0;
  n_audit integer := 0;
  n_deals integer := 0;
  v_res jsonb;
begin
  if v_me is null then
    raise exception 'refused:%', 'not_authenticated' using errcode = 'P0001';
  end if;
  if not public.is_company_wide() then
    raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
  end if;

  select * into v_lead from public.leads where id = p_lead_id for update;
  if v_lead.id is null then
    raise exception 'refused:%', 'lead_not_found' using errcode = 'P0001';
  end if;

  /* the name, the number and the suppression entry - the existing path, not a second one */
  v_res := public.crm_anonymize_lead(p_lead_id);

  update public.lead_state set note = v_mask where lead_id = p_lead_id and note is not null;
  get diagnostics n_state = row_count;

  update public.attempts set note = v_mask where lead_id = p_lead_id and note is not null;
  get diagnostics n_attempts = row_count;

  update public.meetings
     set note = case when note is null then null else v_mask end,
         feedback = case when feedback is null then null else v_mask end
   where lead_id = p_lead_id;
  get diagnostics n_meetings = row_count;

  update public.lead_events
     set old_value = case when old_value is null then null else v_mask end,
         new_value = case when new_value is null then null else v_mask end,
         from_value = case when from_value is null then null else v_mask end,
         to_value = case when to_value is null then null else v_mask end
   where lead_id = p_lead_id;
  get diagnostics n_events = row_count;

  update public.notifications set body = v_mask
   where target_type = 'lead' and target_id = p_lead_id::text and body is not null;
  get diagnostics n_notif = row_count;

  update public.audit_log set detail = jsonb_build_object('erased', true)
   where entity = 'leads' and entity_id = p_lead_id::text;
  get diagnostics n_audit = row_count;

  update public.client_deals
     set client_phone = v_mask,
         note = case when note is null then null else v_mask end
   where lead_id = p_lead_id;
  get diagnostics n_deals = row_count;

  /* the trail says a request was answered, and carries nothing about the person. lead_events is
     trigger-only on live (LLD 3.2.1: insert is false), so the write is made internal the way
     every other function that adds a trail row does it. */
  perform set_config('crm.internal', 'on', true);
  insert into public.lead_events (lead_id, event_type, actor_id, field, old_value, new_value, note)
  values (p_lead_id, 'field', v_me, 'erasure', null, null,
          'data deletion request answered by anonymisation');
  perform set_config('crm.internal', 'off', true);

  perform public.crm_fault(
    'job',
    'data deletion request answered: lead anonymised, nothing deleted',
    jsonb_build_object('lead', p_lead_id, 'by', v_me, 'reason', p_reason,
                       'scrubbed', jsonb_build_object(
                         'lead_state', n_state, 'attempts', n_attempts, 'meetings', n_meetings,
                         'lead_events', n_events, 'notifications', n_notif,
                         'audit_log', n_audit, 'client_deals', n_deals)),
    null, 'info');

  return jsonb_build_object('ok', true, 'lead_id', p_lead_id,
                            'masked_phone', v_res ->> 'masked_phone',
                            'deleted', false,
                            'scrubbed', jsonb_build_object(
                              'lead_state', n_state, 'attempts', n_attempts, 'meetings', n_meetings,
                              'lead_events', n_events, 'notifications', n_notif,
                              'audit_log', n_audit, 'client_deals', n_deals));
end $fn$;

revoke execute on function public.crm_erase_lead_data(uuid, text) from public, anon;
grant execute on function public.crm_erase_lead_data(uuid, text) to authenticated;

commit;
