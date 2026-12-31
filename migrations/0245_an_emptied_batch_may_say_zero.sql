-- ============================================================================
-- 0245_an_emptied_batch_may_say_zero.sql
-- Status: new, not applied
-- What it does: lets batches.size be 0, and makes crm_route_leads recompute the size of the
-- batch a routed lead leaves.
--
-- batches_size_check has been size between 1 and 50 since 0120, and 0222's comment leans on it:
-- "size is between 1 and 50, so a zero-lead batch is not a legal row". That was true when a batch
-- was only ever created with leads in it. Since 0240 a handover takes a lead out of whatever
-- batch it was in and puts it in none, so a batch CAN empty - and the honest recompute could not
-- be written, which is why 0240 left the number stale. A batch that says "left: 1" with no rows
-- is a wrong number on a screen a manager reads.
--
-- 0159 recomputed only the batch a lead was joining and never the one it was leaving, so this
-- hole has been open twice: once there, and once in 0240 where it could not be closed. Both are
-- named here so whoever reads the history sees it.
--
-- Closes: LLD-761 (the size half).
-- Design references: S-PIPE-16.R2, LLD 211, LLD-761
-- Dependencies: 0120 (the check), 0222 (size as the open-row count), 0240 (the handover that
--   empties a batch)
-- Behaviour changes to check before deploy: a batch whose last open row is closed now reads 0
-- instead of keeping its last size. The check is widened, not removed - 0 to 50.
-- Reverse:
--   alter table public.batches drop constraint if exists batches_size_check;
--   alter table public.batches add constraint batches_size_check check (size between 1 and 50);
--   -- and 0240's definition of crm_route_leads, applied again.
-- Selects that would block it: none.
--   select count(*) from public.batches b where b.size = 0;
--   select b.id, b.size, (select count(*) from public.batch_leads bl
--                          where bl.batch_id = b.id and bl.closed_at is null) as open_rows
--     from public.batches b where b.status = 'open';
-- ============================================================================

begin;

alter table public.batches drop constraint if exists batches_size_check;
alter table public.batches add constraint batches_size_check check (size between 0 and 50);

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
  v_left uuid[] := '{}';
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
  with closed as (
    update public.batch_leads bl set closed_at = now()
     where bl.lead_id = any(v_ok) and bl.closed_at is null
    returning bl.batch_id
  )
  select coalesce(array_agg(distinct batch_id), '{}'::uuid[]) into v_left from closed;

  -- a second statement, not a second CTE: an outer statement does not see a data-modifying
  -- CTE's own writes, so the count below would come back pre-close and the size would not move.

  /* the batch a routed lead leaves is one lead smaller, and its size is the count of open rows
     (0222's recompute). 0159 recomputed only the batch a lead joined and left the one it left
     counting a lead it no longer had - this is the second time that hole is closed, and it is
     closed here for the leaving side. */
  update public.batches b
     set size = (select count(*) from public.batch_leads bl2
                  where bl2.batch_id = b.id and bl2.closed_at is null)
   where b.id = any(v_left);

  /* LLD-001, LLD-1278: the owner write is crm_claim_leads, not an inline update, so
     routing goes through the one function the design allows it in and gets the cap
     check, the pool-flag clear and the pool clock with it. It returns the count. */
  v_n := coalesce((public.crm_claim_leads(v_ok, p_to, 'route', null) ->> 'assigned')::int, 0);

  return jsonb_build_object('routed', v_n, 'batch_id', null);
end $function$;

commit;
