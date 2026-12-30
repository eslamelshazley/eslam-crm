-- ============================================================================
-- 0153_pull_batch_codes_and_claim.sql
-- Status: applied on live, 2026-12-31.
-- What it does: one replacement of pull_batch, three marked changes, plus the one
-- guard in crm_claim_leads that makes the second of them possible.
--   LLD-1001  a refused pull carries a code, so the screen can put it in #toast's
--             data-code (S-PIPE-01.R2)
--   LLD-506   the pull writes one batches row, the batch_leads rows, then
--             crm_claim_leads for the claimed set
--   LLD-890   and that call is what writes the owner, adds one pull each and clears
--             the pool flag in one statement (D5, O-PERF-02.R1, S-PIPE-19.R1)
--
-- The body is 0125's pull_batch apart from the three blocks below.
--
-- Block 1, LLD-1001. 0125 gave the open-batch refusal `refused:batch_open` and left
-- the other two as Arabic sentences, so a forced pull for a non-seller reached the
-- screen with a message and no code:
--   'لازم تسجل دخول الأول'  -> refused:not_authenticated
--   'السحب للسيلز بس'       -> refused:not_yours   (design 4.6, the pull's own row)
-- One refusal is deliberately left as a sentence: the empty pool. The design names no
-- code for it and crm-intake.js's REFUSE map has no word that would render one, so a
-- code there would show a seller the raw token instead of «البول فاضي».
--
-- Block 2, LLD-506 and LLD-890. The inline `update public.leads set owner_id = v_me,
-- locked_until = now() + interval '48 hours', pull_count = pull_count + 1` becomes
-- `perform public.crm_claim_leads(v_ids, v_me, 'pull', null)`. Three things change
-- with it: the owner write is the one function the design allows it in, pool_flag is
-- cleared (the inline update never touched it), and the clock written is pool_clock_at
-- and private_pool_until through crm_resolve_pool_days, not locked_until.
-- pull_batch therefore stops writing locked_until, which is one fewer reader for 0150.
--
-- Block 3, the guard in crm_claim_leads. 0119's crm_claim_leads refuses anyone who is
-- not staff (`if not public.is_staff() then raise refused:not_yours`), and a pull is a
-- seller claiming for themselves, so as written the two rows cannot both hold: every
-- seller's pull would be refused. The guard becomes "staff, or the caller claiming for
-- themselves", which is the narrowest reading that keeps the pull working and keeps a
-- seller from claiming for anybody else. That function is in 0119, which is unapplied,
-- so this replaces an unapplied definition rather than a live one.
--
-- Depends on: 0119 for crm_claim_leads, crm_resolve_pool_days and crm_audit_write, and
-- on 0122 for attempts.voided_at, which the design's counts read. All are numbered
-- before this file.
-- ============================================================================

begin;

-- ---- LLD-890: crm_claim_leads accepts a seller claiming for themselves ----------
create or replace function public.crm_claim_leads(
  p_lead_ids uuid[],
  p_to_seller uuid,
  p_kind text,
  p_reason text default null)
returns jsonb
language plpgsql
security definer
set search_path = public
as $cl$
declare
  v_me uuid := auth.uid();
  v_cap integer;
  v_owned integer;
  v_want integer := coalesce(array_length(p_lead_ids, 1), 0);
  v_assigned integer := 0;
  v_counts jsonb := '{}'::jsonb;
  r record;
begin
  if v_want = 0 then
    return jsonb_build_object('ok', true, 'assigned', 0, 'skipped', 0, 'pull_counts', '{}'::jsonb);
  end if;

  if v_me is not null then
    /* 0119 refused every caller who is not staff. The pull is a seller claiming for
       themselves (LLD-890), so the self-claim is allowed and nothing else is. */
    if not (public.is_staff() or p_to_seller = v_me) then
      raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
    end if;
    if public.is_team_lead() and not public.same_team(p_to_seller) then
      raise exception 'refused:%', 'not_my_team' using errcode = 'P0001';
    end if;
  end if;

  select p.load_cap into v_cap
    from public.profiles p
   where p.id = p_to_seller
     and p.active
     and p.deleted_at is null;

  if not found then
    raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
  end if;

  v_cap := coalesce(v_cap, 50);
  select count(*) into v_owned from public.leads l where l.owner_id = p_to_seller;
  if v_owned + v_want > v_cap then
    raise exception 'refused:%', 'over_cap' using errcode = 'P0001';
  end if;

  perform set_config('crm.internal', 'on', true);
  for r in
    update public.leads l
       set owner_id = p_to_seller,
           pull_count = coalesce(l.pull_count, 0) + 1,
           pool_flag = false,
           pool_entered_at = null,
           pool_clock_at = now(),
           private_pool_until = now() + make_interval(days => public.crm_resolve_pool_days(p_to_seller)),
           updated_at = now()
     where l.id = any (p_lead_ids)
       and l.owner_id is distinct from p_to_seller
     returning l.id, l.pull_count
  loop
    v_assigned := v_assigned + 1;
    v_counts := v_counts || jsonb_build_object(r.id::text, r.pull_count);
  end loop;
  perform set_config('crm.internal', 'off', true);

  if v_assigned > 0 then
    perform public.crm_audit_write(
      'distribution', 'leads', null, 'owner_id',
      null, p_to_seller::text,
      jsonb_build_object('from', null, 'to', p_to_seller, 'count', v_assigned,
                         'reason', p_reason, 'path', p_kind, 'leads', p_lead_ids));
  end if;

  return jsonb_build_object('ok', true, 'assigned', v_assigned,
                            'skipped', v_want - v_assigned, 'pull_counts', v_counts);
end $cl$;

-- ---- LLD-506, LLD-890, LLD-1001: the pull --------------------------------------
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
begin
  if v_me is null then
    raise exception 'refused:%', 'not_authenticated' using errcode = 'P0001';   -- LLD-1001
  end if;

  select role_code into v_role from public.profiles where id = v_me;
  if coalesce(v_role, '') <> 'seller' then
    raise exception 'refused:%', 'not_yours' using errcode = 'P0001';            -- LLD-1001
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

  /* LLD-506, LLD-890: the owner write is crm_claim_leads, not an inline update.
     One statement moves the set or none of it, it clears pool_flag, and it sets the
     pool clock the design reads (pool_clock_at, private_pool_until) instead of
     locked_until, which the design retires (0150). */
  perform public.crm_claim_leads(v_ids, v_me, 'pull', null);

  return query
    select l.id, l.full_name, l.phone_e164, l.project, coalesce(s.status_code, 'new')
      from public.leads l
      left join public.lead_state s on s.lead_id = l.id
     where l.id = any(v_ids);
end $function$;

commit;

-- reverse
-- begin;
--   -- re-apply 0125's pull_batch and 0119's crm_claim_leads, which raise the two
--   -- Arabic sentences, write the owner inline and refuse a non-staff caller
-- commit;
