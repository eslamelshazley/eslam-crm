-- ============================================================================
-- 0216_a_reassign_with_no_target_releases.sql
-- Status: applied on live, 2026-12-31.
-- What it does: crm_reassign with p_to_seller null releases the leads instead of passing a
-- null target to crm_claim_leads, which refused it with refused:not_yours because no profile
-- matches a null id. crm_distribute has always read a null target as "release" (one
-- crm_release_lead per lead, one transaction), and the labels and distribution screen sends
-- crm_reassign with a null target for exactly that; the module only worked because it fell
-- back to crm_return_to_pool.
-- The preview answers the same question for a null target: would_move is the number of leads
-- the call would release, and nothing is written.
-- Closes: LLD-938's remaining half (the row's move-or-release in one transaction).
-- Design references: O-DIST-03.R4-R7
-- Dependencies: 0203 (this body), 0119 (crm_release_lead, crm_distribute)
-- Behaviour changes to check before deploy: a call with a null target now succeeds and
-- returns {released: n} instead of raising. crm-intake.js's fallback to crm_return_to_pool
-- stops being reached.
-- Reverse: 0203's definition of the same function, applied again.
-- Selects that would block it: none - no constraint is added.
-- ============================================================================

begin;

create or replace function public.crm_reassign(
  p_from_seller uuid,
  p_lead_ids uuid[],
  p_to_seller uuid,
  p_reason text,
  p_preview boolean default false)
returns jsonb
language plpgsql
security definer
set search_path = public
as $fn$
declare
  v_me uuid := auth.uid();
  v_ids uuid[];
  v_want integer;
  v_moved integer;
  v_released integer := 0;
  v_id uuid;
  v_res jsonb;
begin
  if v_me is null or not public.is_staff() then
    raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
  end if;

  if public.is_team_lead() and not public.is_company_wide() then
    if not public.same_team(p_from_seller) or (p_to_seller is not null and not public.same_team(p_to_seller)) then
      raise exception 'refused:%', 'not_my_team' using errcode = 'P0001';
    end if;
  end if;

  select array_agg(distinct x) into v_ids from unnest(coalesce(p_lead_ids, '{}'::uuid[])) x;
  v_want := coalesce(array_length(v_ids, 1), 0);

  -- O-DIST-03.R4: a selected lead that is not the seller's any more refuses the call.
  -- A lead that no longer exists is the same case: the screen is stale.
  select count(*) into v_moved
    from public.leads l
   where l.id = any (coalesce(v_ids, '{}'::uuid[]))
     and l.owner_id is distinct from p_from_seller;

  if v_moved > 0
     or exists (select 1 from unnest(coalesce(v_ids, '{}'::uuid[])) x(id)
                 where not exists (select 1 from public.leads l where l.id = x.id)) then
    raise exception 'refused:%', 'lead_moved' using errcode = 'P0001';
  end if;

  if p_preview then
    return jsonb_build_object('ok', true, 'preview', true, 'would_move', v_want,
                              'moved', 0, 'assigned', 0, 'skipped', 0,
                              'lead_ids', to_jsonb(coalesce(v_ids, '{}'::uuid[])));
  end if;

  if v_want = 0 then
    return jsonb_build_object('ok', true, 'preview', false, 'assigned', 0, 'skipped', 0, 'moved', 0, 'released', 0);
  end if;

  -- No target means release, the way crm_distribute already reads it: the leads come off
  -- the seller and go back to the pool, one release call per lead, in this transaction.
  if p_to_seller is null then
    foreach v_id in array v_ids loop
      perform public.crm_release_lead(v_id, 'reassign', p_reason);
      v_released := v_released + 1;
    end loop;
    return jsonb_build_object('ok', true, 'preview', false, 'assigned', 0, 'skipped', 0,
                              'moved', 0, 'released', v_released);
  end if;

  v_res := public.crm_claim_leads(v_ids, p_to_seller, 'reassign', p_reason);
  return v_res || jsonb_build_object('moved', v_want, 'preview', false, 'released', 0);
end $fn$;

grant execute on function public.crm_reassign(uuid, uuid[], uuid, text, boolean) to authenticated;
revoke execute on function public.crm_reassign(uuid, uuid[], uuid, text, boolean) from public, anon;

commit;
