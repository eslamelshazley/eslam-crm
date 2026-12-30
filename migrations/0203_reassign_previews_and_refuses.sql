-- ============================================================================
-- 0203_reassign_previews_and_refuses.sql
-- Status: applied on live, 2026-12-31.
-- What it does: crm_reassign gains p_preview and stops skipping silently.
--   1. p_preview boolean default false. With p_preview = true the function checks scope
--      and ownership, returns the count it would move and the ids, and stops before
--      crm_claim_leads. The module paints its count from two client-side reads today
--      (crm-intake.js guardMove); with this it can paint it from the function and drop the
--      guard.
--   2. A selected lead that is no longer owned by p_from_seller, or that no longer exists,
--      now refuses the whole call with refused:lead_moved instead of being dropped from
--      the array. Before this the function moved the remainder and answered assigned/
--      skipped, so a stale screen silently moved a subset - and a lead that had already
--      gone to someone else could have been moved on top of that owner.
-- The move itself is unchanged: one crm_claim_leads call, one distribution row, one
-- transaction. The result keeps its shape and gains moved and preview.
-- Closes: LLD-938 (O-DIST-03.R4, O-DIST-03.R5, O-DIST-03.R6, O-DIST-03.R7).
-- Design references: O-DIST-03.R4-R7, O-AUDIT-04.R1
-- Dependencies: 0119 (this body), crm_claim_leads
-- Behaviour changes to check before deploy:
--   1. refused:lead_moved is a new code. The i18n dictionary needs a line for it; the
--      wording sent with this block is: «الليد اتسحب من البياع ده — اعمل تحديث للشاشة».
--   2. The four-argument function is dropped. A four-argument call, positional or named,
--      resolves to the five-argument one with p_preview defaulted, which is what
--      crm-intake.js sends today (named p_from_seller, p_lead_ids, p_to_seller, p_reason).
--   3. A call that used to move a subset and return assigned/skipped now raises. That is
--      the point of the row, but any screen that relied on the silent subset will see the
--      refusal instead.
-- Not in this file: with p_to_seller null the move still goes to crm_claim_leads, which
-- refuses not_yours on a null target; crm_distribute releases per lead in that case and
-- crm-intake.js falls back to crm_return_to_pool. Making reassign release per lead too is
-- a separate change.
-- Reverse:
--   drop function if exists public.crm_reassign(uuid, uuid[], uuid, text, boolean);
--   then 0119's definition of the four-argument function, applied again.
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
    return jsonb_build_object('ok', true, 'preview', false, 'assigned', 0, 'skipped', 0, 'moved', 0);
  end if;

  v_res := public.crm_claim_leads(v_ids, p_to_seller, 'reassign', p_reason);
  return v_res || jsonb_build_object('moved', v_want, 'preview', false);
end $fn$;

-- The four-argument version has to go rather than be shadowed: two overloads that differ
-- only by a trailing default are ambiguous to a positional call.
drop function if exists public.crm_reassign(uuid, uuid[], uuid, text);

grant execute on function public.crm_reassign(uuid, uuid[], uuid, text, boolean) to authenticated;
revoke execute on function public.crm_reassign(uuid, uuid[], uuid, text, boolean) from public, anon;

commit;
