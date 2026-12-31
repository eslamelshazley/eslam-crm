-- ============================================================================
-- 0222_a_routed_batch_has_its_real_size.sql
-- Status: new, not applied
-- What it does: fixes crm_route_leads so routing to a seller who has no open batch works again.
-- The function opened the batch with a placeholder size of 0 and filled it afterwards, which
-- was legal until 0156 added batches_size_check (size between 1 and 50). Since then the insert
-- raised a check violation and the whole call rolled back: a manager routing leads to a seller
-- with no open batch got a raw constraint error and nothing was routed. That is a defect in a
-- core path, on live, not a test artifact.
--
-- The fix is the size, not the check. LLD 211 gives batches.size the rule "between 1 and 50"
-- from S-PIPE-16.R2, so a zero-lead batch is not a legal thing to have and the check stays
-- exactly as it is. The batch is now written with the number of leads the call is opening it
-- for, and the recompute the function already did at the end - size = the open batch_leads rows
-- - settles it to what actually landed. Nothing else in the body changes.
--
-- What the design does not say: it is silent on routing more leads than one batch may hold
-- (S-PIPE-16.R2 caps a batch at 50, and a seller has one open batch at a time). This file does
-- not invent a rule for it. Measured on the chain: routing 51 leads to a seller with no open
-- batch still raises batches_size_check, now on this insert because it writes 51; routing into an
-- open batch that the new leads would push past 50 raises on the final recompute. Either way the
-- transaction rolls back and nothing is routed. A split into several batches, or a named refusal,
-- is the design's decision and not something to guess here.
--
-- Closes: the routing half of LLD 4.6/4.7's batch contract - a batch that exists has its size.
-- Design references: S-PIPE-16.R2, LLD 211 (batches.size), LLD 4.6, LLD 4.7, LLD 4.25
--
-- Still needed after 0227, and for a narrower reason than its first line suggests. 0227
-- moved the routing path onto crm_route_by_label, which opens no batch at all (LLD-761,
-- S-PIPE-21.R7), so the batch this file repairs is no longer one the app creates. The
-- legacy two-argument crm_route_leads is still on the database, still granted to
-- authenticated, and still opens a batch with a placeholder size, so the defect is
-- reachable by a direct call until that function is retired. Keep this file while the
-- function exists; withdraw the two together, because a fix that outlives what it repairs
-- is the confusion this note is meant to prevent.
-- Dependencies: 0156 (the check), 0189 (the installed body this one is taken from), 0221
-- Behaviour changes to check before deploy: routing to a seller with no open batch stops
-- raising and starts opening a batch with the routed leads in it. With 0221 in the same window,
-- that batch also sends its batch_open notice, which is the path 0221's header says is
-- unreachable until this lands.
-- Reverse: 0189's crm_route_leads, applied again.
-- Selects that would block it: none - a function is replaced.
--   select count(*) from public.batches where size = 0;   -- 0 expected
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
  v_batch uuid;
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

  select id into v_batch from public.batches where seller_id = p_to and status = 'open' order by opened_at limit 1;
  if v_batch is null then
    -- 0222: batches.size is between 1 and 50 (S-PIPE-16.R2, LLD 211), so a zero-lead batch is
    -- not a legal row and the placeholder 0 this insert used to write tripped the check the
    -- moment 0156 added it - routing to a seller with no open batch raised and routed nothing.
    -- The batch is written here with the number of leads this call is opening it for; the
    -- recompute at the end of the function settles the size to what actually landed.
    insert into public.batches (seller_id, status, size, opened_at)
    values (p_to, 'open', array_length(v_ok, 1), now()) returning id into v_batch;
  end if;

  update public.batch_leads bl set closed_at = now()
   where bl.lead_id = any(v_ok) and bl.closed_at is null and bl.batch_id <> v_batch;

  insert into public.batch_leads (batch_id, lead_id, added_at)
  select v_batch, x, now() from unnest(v_ok) x
   where not exists (select 1 from public.batch_leads bl2 where bl2.batch_id = v_batch and bl2.lead_id = x);

  /* LLD-001, LLD-1278: the owner write is crm_claim_leads, not an inline update, so
     routing goes through the one function the design allows it in and gets the cap
     check, the pool-flag clear and the pool clock with it. It returns the count. */
  v_n := coalesce((public.crm_claim_leads(v_ok, p_to, 'route', null) ->> 'assigned')::int, 0);

  update public.batches b
     set size = (select count(*) from public.batch_leads bl where bl.batch_id = v_batch and bl.closed_at is null)
   where b.id = v_batch;

  return jsonb_build_object('routed', v_n, 'batch_id', v_batch);
end $function$;

grant execute on function public.crm_route_leads(uuid[], uuid) to authenticated;
revoke execute on function public.crm_route_leads(uuid[], uuid) from public, anon;

commit;
