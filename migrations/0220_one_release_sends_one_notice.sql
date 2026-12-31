-- ============================================================================
-- 0220_one_release_sends_one_notice.sql
-- Status: applied on live, 2026-12-31.
-- What it does: drops the lead_released insert from crm_release_lead. One release was sending
-- the seller two notices for the same event: crm_release_lead inserted a 'lead_released' row
-- (0165:366, restated by 0218) and trg_notif_lead (0134:139) fired 'lead_moved' on the same
-- owner_id going to null. The trigger's notice is the one that stays, so the event is reported
-- once. crm_release_leads has no such insert and needs no change.
-- The 'unless they did it' clause the old comment carried was never implemented by the trigger
-- either: trg_notif_lead does not look at who made the change, so a seller who releases their
-- own lead still gets lead_moved. That is unchanged by this file and is stated here so it is
-- not mistaken for something this file fixed.
-- Closes: LLD-937's notice path (the release notice is lead_moved, not lead_released).
-- Design references: LLD-937, LLD-443, HLD 5.5 (lead_moved: a lead is taken away from its seller)
-- Dependencies: 0218 (the installed body this one is taken from), 0134 (trg_notif_lead)
-- Behaviour changes to check before deploy: one release sends one notice instead of two. Nothing
-- reads lead_released, so no switch list or default changes with it.
-- Reverse: 0218's crm_release_lead, applied again.
-- Selects that would block it: none - a function is replaced.
-- ============================================================================

begin;

CREATE OR REPLACE FUNCTION public.crm_release_lead(p_lead_id uuid, p_kind text, p_reason text DEFAULT NULL::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_me uuid := auth.uid();
  v_owner uuid;
  v_name text;
  v_meeting boolean := false;
  v_unit boolean := false;
  v_closed_batches integer := 0;
begin
  select l.owner_id, l.full_name into v_owner, v_name
    from public.leads l
   where l.id = p_lead_id
     for update;

  if not found then
    return jsonb_build_object('ok', false, 'lead_id', p_lead_id, 'released', false,
                              'meeting_kept', false, 'unit_kept', false);
  end if;

  -- a seller may release only what they hold; staff and the system always may
  if v_me is not null and not public.is_staff() and v_owner is distinct from v_me then
    raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
  end if;

  perform set_config('crm.internal', 'on', true);
  update public.leads
     set owner_id = null,
         pool_flag = true,
         pool_entered_at = now(),
         pool_clock_at = null,
         private_pool_until = null,
         updated_at = now()
   where id = p_lead_id;

  update public.lead_state
     set status_code = 'new',
         callback_at = null,
         updated_at = now(),
         updated_by = v_me
   where lead_id = p_lead_id;

  if not found then
    insert into public.lead_state (lead_id, status_code, updated_at, updated_by)
    values (p_lead_id, 'new', now(), v_me);
  end if;
  perform set_config('crm.internal', 'off', true);

  -- LLD-894: the row says why it closed, and an empty batch closes with it.
  -- batch_leads.result is a lead_status code (its foreign key says so), and the
  -- release above put the lead back at جديد, so that is what the row records.
  update public.batch_leads bl
     set closed_at = now(),
         result = coalesce(bl.result, 'new')
   where bl.lead_id = p_lead_id
     and bl.closed_at is null;

  update public.batches b
     set status = 'closed',
         closed_at = coalesce(b.closed_at, now())
   where b.id in (select bl.batch_id from public.batch_leads bl where bl.lead_id = p_lead_id)
     and b.status is distinct from 'closed'
     and not exists (select 1 from public.batch_leads o
                      where o.batch_id = b.id and o.closed_at is null);
  get diagnostics v_closed_batches = row_count;

  if v_me is not null then
    perform public.crm_audit_write(
      'distribution', 'leads', p_lead_id, 'owner_id',
      v_owner::text, null,
      jsonb_build_object('from', v_owner, 'to', null, 'count', 1,
                         'reason', p_reason, 'path', p_kind));
  end if;

  -- 0220: the release is already notified as lead_moved by trg_notif_lead (0134:139), which
  -- fires whenever owner_id leaves a seller, going to null included. The lead_released insert
  -- that used to sit here sent the same seller a second notice for the same release, so it is
  -- dropped and the trigger's notice is the one.

  select exists (select 1 from public.meetings m where m.lead_id = p_lead_id) into v_meeting;
  select exists (select 1 from public.resale_interests ri where ri.lead_id = p_lead_id) into v_unit;

  return jsonb_build_object('ok', true, 'lead_id', p_lead_id, 'released', true,
                            'meeting_kept', v_meeting, 'unit_kept', v_unit,
                            'batches_closed', v_closed_batches);
end $function$;

grant execute on function public.crm_release_lead(uuid, text, text) to authenticated;
revoke execute on function public.crm_release_lead(uuid, text, text) from public, anon;

commit;
