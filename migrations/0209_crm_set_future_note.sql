-- ============================================================================
-- 0209_crm_set_future_note.sql
-- Status: applied on live, 2026-12-31.
-- What it does: adds crm_set_future_note(p_lead_id uuid, p_note text), the function that
-- owns leads.future_note. Until now the only thing that accepted the column was
-- crm_save_result's p_future_note, which also writes an attempt and a status the person
-- never chose, so the standalone note box had no path. The app writes the column directly
-- in three places (app.js:2881, app.js:3177, and the future-potential patch), and
-- leads_update_staff refuses every one of them for a seller: the policy is
-- (is_staff() and can_view_lead(id)) or internal(), and a seller is not staff. The note
-- then reads as saved and is not.
-- Permission shape: the same as crm_set_dnc - signed in, the lead exists, and the caller
-- owns it or holds owner / team_lead / head_of_sales. Refusals are the same three tokens:
-- not_authenticated, lead_not_found, not_yours.
-- One deliberate difference from crm_set_dnc: it answers lead_not_found for a lead that
-- exists with no owner, because it tests the owner it selected instead of the row. Here a
-- pool lead exists and the staff who can see it may note on it, so the two cases are told
-- apart and a seller is refused not_yours rather than told the lead does not exist.
-- Writes only leads.future_note (and updated_at). No attempt, no lead_state, no status.
-- A null or empty note clears the column. crm_lead_field_audit already lists future_note
-- (0129:160), so the change lands in lead_events on its own; nothing here writes a trail
-- row by hand.
-- Why there is no crm.internal flag: guard_lead_update guards owner_id, locked_until,
-- list_id, phone_e164 and entered_at, and future_note is none of them, so the write passes
-- the guard for a seller with the flag off. The function is security definer and RLS is not
-- forced (the 327 ruling), so the policy is not in the path either.
-- Closes: no LLD row of its own. It is the writer the design's future-note box needs and
-- the app is blocked on; S-PIPE-15 / D4's future note is the column it owns.
-- Design references: D4, S-LEAD-21.R1
-- Dependencies: 0107 (the crm_set_dnc shape this copies), 0129 (the field audit)
-- Reverse:
--   drop function if exists public.crm_set_future_note(uuid, text);
-- Selects that would block it: none - no constraint is added.
--   select count(*) from public.leads where future_note is not null;   -- rows already carrying a note
-- ============================================================================

begin;

create or replace function public.crm_set_future_note(p_lead_id uuid, p_note text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $fn$
declare
  v_uid   uuid := auth.uid();
  v_owner uuid;
  v_role  text;
  v_old   text;
  v_new   text := nullif(btrim(coalesce(p_note, '')), '');
begin
  if v_uid is null then
    raise exception 'refused:%', 'not_authenticated' using errcode = 'P0001';
  end if;

  select l.owner_id, l.future_note into v_owner, v_old
    from public.leads l where l.id = p_lead_id;

  -- A missing row and a lead with no owner are different refusals here, unlike
  -- crm_set_dnc, which answers lead_not_found for both: a lead in the pool exists and the
  -- staff who can see it may note on it, while a seller may not.
  if not found then
    raise exception 'refused:%', 'lead_not_found' using errcode = 'P0001';
  end if;

  select p.role_code into v_role from public.profiles p where p.id = v_uid;
  if v_owner is distinct from v_uid and coalesce(v_role, '') not in ('owner', 'team_lead', 'head_of_sales') then
    raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
  end if;

  update public.leads
     set future_note = v_new,
         updated_at = now()
   where id = p_lead_id
     and future_note is distinct from v_new;

  return jsonb_build_object('ok', true,
                            'lead_id', p_lead_id,
                            'future_note', v_new,
                            'changed', v_old is distinct from v_new);
end $fn$;

grant execute on function public.crm_set_future_note(uuid, text) to authenticated;
revoke execute on function public.crm_set_future_note(uuid, text) from public, anon;

commit;
