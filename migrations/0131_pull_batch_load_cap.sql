-- ============================================================================
-- 0131_pull_batch_load_cap.sql
-- Applied: not applied — written 2026-12-30, waiting on the owner.
-- Status: applied on live, 2026-12-31.
-- What it does: pull_batch refuses when the seller is at their load cap, the way
-- crm_claim_leads and crm_distribute already do (S-PIPE-01.R7, O-DIST-06.R1, D5).
-- Schema change: one function replaced. No table, no column, no data.
-- Design link: S-PIPE-01.R7, O-DIST-06.R1, O-PERF-02.R1.
-- ============================================================================
--
-- The body is 0125's recovered text with one block added after the seller-only check.
-- The cap is resolved exactly as crm_claim_leads resolves it (profiles.load_cap, floored
-- at 50) and the refusal carries the same code, refused:over_cap, so the app shows the
-- same sentence on both paths. The number itself is not in the exception text because
-- the client's map for that code has no placeholder; naming it on screen is a change to
-- the client's message, not to the function, and it is reported rather than guessed.
-- ============================================================================

begin;

CREATE OR REPLACE FUNCTION public.pull_batch()
 RETURNS TABLE(lead_id uuid, full_name text, phone_e164 text, project text, status_code text)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_me uuid := auth.uid();
  v_role text;
  v_open uuid;
  v_batch uuid;
  v_ids uuid[];
  v_size int;
  v_cap int;
  v_owned int;
begin
  if v_me is null then
    raise exception 'لازم تسجل دخول الأول';
  end if;

  select role_code into v_role from public.profiles where id = v_me;
  if coalesce(v_role, '') <> 'seller' then
    raise exception 'السحب للسيلز بس';
  end if;

  /* the same cap the other paths apply: crm_claim_leads and crm_distribute both resolve
     it as profiles.load_cap with 50 as the floor and refuse with refused:over_cap when
     the target is at it (0119:382, 0119:465). The pull had no check at all, so a seller
     at the cap could still pull. Same resolution, same code, one sentence for one rule. */
  select coalesce(p.load_cap, 50) into v_cap
    from public.profiles p
   where p.id = v_me and p.active and p.deleted_at is null;
  if not found then
    raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
  end if;
  select count(*) into v_owned from public.leads l where l.owner_id = v_me;
  if v_owned >= v_cap then
    raise exception 'refused:%', 'over_cap' using errcode = 'P0001';
  end if;

  select id into v_open from public.batches where seller_id = v_me and status = 'open' limit 1;
  if v_open is not null then
    raise exception 'refused:%', 'batch_open';
  end if;

  select coalesce(batch_size, 10) into v_size from public.settings where id = 1;
  v_size := greatest(1, least(coalesce(v_size, 10), 50));

  /* 0636: الليد اللي في تبريد (pool_clock_at لسه في المستقبل) مش بيتسحب */
  select array_agg(id) into v_ids from (
    select p.id
      from public.lead_pool p
      join public.leads l on l.id = p.id
     where not coalesce(l.is_test, false)
       and (l.pool_clock_at is null or l.pool_clock_at <= now())
       and not exists (select 1 from public.batch_leads bl
                        where bl.lead_id = l.id and bl.closed_at is null)
     order by p.entered_at asc
     limit v_size
  ) t;

  if v_ids is null or array_length(v_ids, 1) = 0 then
    raise exception 'البول فاضي، مفيش ليدز متاحة';
  end if;

  insert into public.batches (seller_id, status, size, opened_at)
  values (v_me, 'open', array_length(v_ids, 1), now())
  returning id into v_batch;

  insert into public.batch_leads (batch_id, lead_id, added_at)
  select v_batch, unnest(v_ids), now();

  perform set_config('crm.internal', 'on', true);
  update public.leads
     set owner_id = v_me,
         locked_until = now() + interval '48 hours',
         updated_at = now(),
         pull_count = coalesce(pull_count, 0) + 1
   where id = any(v_ids);
  perform set_config('crm.internal', 'off', true);

  return query
    select l.id, l.full_name, l.phone_e164, l.project, coalesce(s.status_code, 'new')
      from public.leads l
      left join public.lead_state s on s.lead_id = l.id
     where l.id = any(v_ids);
end $function$;

commit;

-- reverse
-- begin;
--   -- pull_batch is restored by re-running 0125's block for it.
-- commit;
