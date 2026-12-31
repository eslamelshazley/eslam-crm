-- ============================================================================
-- 0224_the_undo_window_has_a_source.sql
-- Status: applied on live, 2026-12-31.
-- What it does: puts crm_void_attempt in the repository. It is live and app.js calls it
-- (app.js:3067) but no file here defines it, so the two-minute window LLD-525 asks for could not
-- be read or checked from the source. The body below is the live definition from the read-only
-- dump taken 2026-12-31 02:29 EET, with one change, described next.
-- The window was already there and is unchanged: refused:undo_window (الوقت خلص، مش هينفع ترجع)
-- when the attempt is not yet voided and attempted_at is older than two minutes
-- (S-PIPE-06.R1, S-PIPE-06.R3). The caller check, the attempt_count decrement, the state restore
-- and the owner-conflict branch are the live behaviour, byte for byte.
-- The one change: the lead_state write is wrapped in the crm.internal flag, the same way 0219
-- wraps the other four definer paths. Without it, 0214's trigger on lead_state refuses the undo
-- in the case it exists for - «مردش» released the lead, so the seller restoring the state is
-- writing a lead whose owner is now null. The flag saves and restores the caller's own value.
-- Closes: LLD-525's pointer - the window now has source in the tree, and the undo survives 0214.
-- Design references: S-PIPE-06.R1, S-PIPE-06.R3, LLD 717, LLD 934, LLD 937
-- Dependencies: 0214 (the trigger this must satisfy), 0175 (crm_mark_no_answer, the release it
-- undoes), 0190s (crm_release_lead)
-- Behaviour changes to check before deploy: none against live - the body is live's. Against a
-- database with 0214 applied, the undo stops being refused.
-- Reverse: drop the function if the repository copy is wrong; live's definition is the dump at
-- /downloads/live-definitions-20261231-3656bd31.sql, crm_void_attempt block.
-- Selects that would block it: none - a function is replaced.
-- ============================================================================

begin;

CREATE OR REPLACE FUNCTION public.crm_void_attempt(p_attempt_id bigint, p_prev_status text DEFAULT NULL::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_uid uuid := auth.uid();
  v_row record;
  v_owner uuid;
  v_status text;
  v_restored boolean := false;
  v_conflict boolean := false;
  v_prev text := coalesce(current_setting('crm.internal', true), '');
begin
  if v_uid is null then
    raise exception 'refused:%', 'not_authenticated' using errcode = 'P0001';
  end if;

  select a.id, a.seller_id, a.attempted_at, a.voided_at, a.lead_id
    into v_row
    from public.attempts a
   where a.id = p_attempt_id;

  if v_row.id is null then
    raise exception 'refused:%', 'attempt_not_found' using errcode = 'P0001';
  end if;
  if v_row.seller_id <> v_uid then
    raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
  end if;
  if v_row.voided_at is null
     and v_row.attempted_at < now() - interval '2 minutes' then
    raise exception 'refused:%', 'undo_window' using errcode = 'P0001';
  end if;

  if v_row.voided_at is null then
    update public.attempts set voided_at = now() where id = p_attempt_id;
    update public.leads
       set attempt_count = greatest(0, coalesce(attempt_count, 0) - 1)
     where id = v_row.lead_id;
  end if;

  v_status := nullif(btrim(coalesce(p_prev_status, '')), '');

  if v_status is not null then
    select l.owner_id into v_owner from public.leads l where l.id = v_row.lead_id;

    /* لو الليد رجع للبول بسبب الطلب اللي بنلغيه، أو لسه مع اللي بيتراجع،
       بنرجّع حالته زي ما كانت. لو بقى مع سيلز تاني، بنلغي المحاولة بس
       ومانلمسش ليد حد تاني. */
    if v_owner is null or v_owner = v_uid then
      -- 0224: 0214's trigger on lead_state refuses a write that is not internal, and the undo is
      -- exactly the case it would catch: «مردش» released the lead, so the seller restoring the
      -- state is writing a lead they no longer own. The flag covers the trigger's own write and
      -- is put back afterwards, so it never clears a flag the caller set.
      perform set_config('crm.internal', 'on', true);
      update public.lead_state
         set status_code = v_status, updated_by = v_uid, updated_at = now()
       where lead_id = v_row.lead_id;
      if not found then
        insert into public.lead_state (lead_id, status_code, updated_by, updated_at)
        values (v_row.lead_id, v_status, v_uid, now());
      end if;
      perform set_config('crm.internal', v_prev, true);
      v_restored := true;
    else
      v_conflict := true;
    end if;
  end if;

  return jsonb_build_object(
    'ok', true,
    'voided', true,
    'restored', v_restored,
    'owner_conflict', v_conflict,
    'status', v_status
  );
end $function$;

revoke execute on function public.crm_void_attempt(bigint, text) from public, anon;
grant execute on function public.crm_void_attempt(bigint, text) to authenticated;

commit;
