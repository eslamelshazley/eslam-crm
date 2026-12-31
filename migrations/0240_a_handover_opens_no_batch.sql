-- ============================================================================
-- 0240_a_handover_opens_no_batch.sql
-- Status: new, not applied
-- What it does: crm_route_leads stops opening a batch for the seller it routes to, and stops
-- inserting the routed leads into one. The owner write stays where it is - crm_claim_leads,
-- which keeps the cap check, the pool-flag clear, the pool clock and the pull_count increment
-- (0119:472) - and the lead's open row in whatever batch it was in before is still closed.
--
-- The design (LLD-761): a lead handed over by a team lead opens no batch. It lands in the
-- seller's own list beside a hand-added lead, takes the same results, adds one to pull_count,
-- and leaves the seller's open batch count untouched. The reason it matters: today the code
-- opens a batch, so the seller's batch size and "left" figure count work they never pulled, and
-- the close guard stops them closing their batch because a manager routed something in.
--
-- Two consequences, both intended:
--   1. A seller with no open batch no longer gets one from a handover. A handover to a seller
--      who has no batch is now exactly a handover - nothing opens.
--   2. A lead routed to the seller who already holds it in their own open batch leaves that
--      batch (its row is closed like any other). Before, the old close skipped rows in the batch
--      the lead was about to join. The lead still shows in the seller's list, through 0241's
--      predicate - owned, and in no open batch row.
-- The returned shape does not change: routed, and batch_id, which is now always null. No call
-- site reads it (app.js 5624, 5775, 9005, 9026, 10513 all read routed only).
--
-- ONE WART THIS FILE DOES NOT FIX, named because it is the same defect one batch over: closing
-- the routed lead's row in the batch it was in leaves that batch's size counting a lead it no
-- longer holds, so its "left" figure reads one too high. 0159 recomputed only the batch the lead
-- was joining, never the one it left, so this is not new - but it is the honest fix's blocker:
-- batches_size_check requires size between 1 and 50, so a batch emptied by a handover cannot be
-- given the size its rows now say (0). Recomputing in the same statement does not work either:
-- an outer statement does not see a data-modifying CTE's own writes, so the count comes back
-- pre-close. Raising that check to allow 0 is a schema decision, not this file's.
--
-- Closes: LLD-761.
-- Design references: LLD-761, S-PIPE-16.R2, LLD 4.25
-- Dependencies: 0159 (this body), 0222 (size is the open-row count), 0119 (crm_claim_leads)
-- Behaviour changes to check before deploy: a handover no longer creates a batch, so a seller
-- who has never pulled has an empty batch tab and their handed-over leads arrive through the
-- list instead - which needs 0241 applied in the same release, or those leads are invisible on
-- the batch tab. A routed lead no longer appears in the seller's batch size or their "left"
-- figure. Nothing else moves.
-- Reverse: 0159's definition of the same function, applied again.
-- Selects that would block it: none - a function body is replaced.
--   select b.seller_id, count(*) from public.batches b where b.status = 'open' group by 1;
-- ============================================================================

begin;

CREATE OR REPLACE FUNCTION public.crm_route_leads(p_leads uuid[], p_to uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_me uuid := auth.uid();
  v_role text;
  v_target_role text;
  v_ok uuid[];
  v_n int := 0;
begin
  if v_me is null then raise exception 'refused:%', 'not_authenticated' using errcode = 'P0001'; end if;
  select role_code into v_role from public.profiles where id = v_me;
  if coalesce(v_role, '') not in ('owner', 'head_of_sales', 'team_lead') then
    raise exception 'refused:%', 'owner_or_tl_only' using errcode = 'P0001';
  end if;

  select role_code into v_target_role from public.profiles where id = p_to and coalesce(active, true) = true;
  if v_target_role is null then raise exception 'refused:%', 'seller_not_found' using errcode = 'P0001'; end if;
  if v_target_role = 'owner' then raise exception 'refused:%', 'route_to_owner' using errcode = 'P0001'; end if;
  if v_role = 'team_lead' then
    if not (p_to = v_me or exists (select 1 from public.profiles pr where pr.id = p_to and pr.team_lead_id = v_me)) then
      raise exception 'refused:%', 'not_my_team' using errcode = 'P0001';
    end if;
  end if;

  select array_agg(x) into v_ok from unnest(p_leads) x where public.crm_scope_ok(x, v_role, v_me);
  if v_ok is null then return jsonb_build_object('routed', 0, 'batch_id', null); end if;

  /* LLD-761: a lead handed over by a team lead opens no batch and joins none. It lands in the
     seller's own list beside a hand-added lead, takes the same results, adds one to pull_count
     (inside crm_claim_leads, below) and leaves the seller's open batch count alone. Opening a
     batch here counted work the seller never pulled into their batch size and their "left"
     figure, and the close guard then refused to close their own batch because a manager had
     routed something in. */
  update public.batch_leads bl set closed_at = now()
   where bl.lead_id = any(v_ok) and bl.closed_at is null;

  /* LLD-001, LLD-1278: the owner write is crm_claim_leads, not an inline update, so
     routing goes through the one function the design allows it in and gets the cap
     check, the pool-flag clear and the pool clock with it. It returns the count. */
  v_n := coalesce((public.crm_claim_leads(v_ok, p_to, 'route', null) ->> 'assigned')::int, 0);

  return jsonb_build_object('routed', v_n, 'batch_id', null);
end $function$;

commit;
