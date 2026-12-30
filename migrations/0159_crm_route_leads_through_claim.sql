-- ============================================================================
-- 0159_crm_route_leads_through_claim.sql
-- Status: applied on live, 2026-12-31.
-- What it does: routing stops writing the owner itself.
--   LLD-001   pull_batch and crm_route_leads still write owner_id themselves, which
--             0125:22 records as pending stage 1. pull_batch was moved onto
--             crm_claim_leads by 0153; this is the routing half.
--   LLD-1278  crm_claim_leads and crm_assign_lead exist and the app has no direct owner
--             write, but crm_route_leads still wrote owner_id (0125:301)
-- The inline `update leads set owner_id = p_to, locked_until = now() + interval '48
-- hours'` becomes one call, so the routed set takes the cap check, the pool-flag clear
-- and the pool clock the claim writes, and stops writing locked_until.
-- The rest of the body is 0125:301-360 verbatim: the batch it opens or reuses, the
-- batch_leads rows, and the size recount.
-- Checked against the merged branch: the inline update was still there.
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
  if v_me is null then raise exception 'لازم تسجل دخول الأول'; end if;
  select role_code into v_role from public.profiles where id = v_me;
  if coalesce(v_role, '') not in ('owner', 'head_of_sales', 'team_lead') then
    raise exception 'الحاجة دي للمالك والتيم ليدر بس';
  end if;

  select role_code into v_target_role from public.profiles where id = p_to and coalesce(active, true) = true;
  if v_target_role is null then raise exception 'البياع اللي بتحوّل عليه مش موجود'; end if;
  if v_target_role = 'owner' then raise exception 'مينفعش تحوّل لمالك'; end if;
  if v_role = 'team_lead' then
    if not (p_to = v_me or exists (select 1 from public.profiles pr where pr.id = p_to and pr.team_lead_id = v_me)) then
      raise exception 'التيم ليدر بيحوّل لفريقه بس';
    end if;
  end if;

  select array_agg(x) into v_ok from unnest(p_leads) x where public.crm_scope_ok(x, v_role, v_me);
  if v_ok is null then return jsonb_build_object('routed', 0, 'batch_id', null); end if;

  select id into v_batch from public.batches where seller_id = p_to and status = 'open' order by opened_at limit 1;
  if v_batch is null then
    insert into public.batches (seller_id, status, size, opened_at)
    values (p_to, 'open', 0, now()) returning id into v_batch;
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

commit;

-- reverse
-- begin;
--   -- re-apply 0125:301-360, which writes owner_id and locked_until inline
-- commit;
