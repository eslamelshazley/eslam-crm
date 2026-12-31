-- ============================================================================
-- 0236_the_label_route_picks_its_seller.sql
-- Status: new, not applied
-- What it does: builds the routing the design describes and the code never had. public.routing
-- carries one row per (label, seller) with mode, priority, share_pct, daily_cap and active, and
-- nothing read it: crm_distribute and crm_route_leads both take an explicit seller, and
-- crm_claim_leads gives a whole array to one person.
--
-- ONE CALLER-FACING FUNCTION, crm_route_by_label(p_lead_ids uuid[], p_label_id uuid) - the
-- design's signature (LLD 4.25) and the only shape that takes the arithmetic out of the app.
-- It answers one assignment per lead: the seller that lead went to, or the reason nobody took
-- it. The split is stateful inside the call - every pick feeds the next lead - because that is
-- how the app does it today (assignByShare, app.js:9313) and two places doing it differently
-- would disagree lead by lead.
--
-- THE ORDER IS FIXED HERE AND WRITTEN DOWN: the leads are taken by entered_at, then id. That is
-- the order the app walks them in, so the same import spreads the same way. A different order
-- would spread the same leads differently across sellers, which is a visible change nobody
-- asked for.
--
-- THE MODES, per the label's active routing rows:
--   fixed        the highest-priority row's seller, for every lead
--   round_robin  the seller with the fewest assignments today plus this call, ties by priority
--                then id
--   shares       the seller furthest below their share: lowest (assignments today + this
--                call) / share_pct, with a share of 0 or null counted as 0.01 so it is never
--                preferred and never divides by zero. THIS IS NOT THE APP'S ARITHMETIC: the app
--                computes a target of share_pct/100 times the running total and takes the seller
--                furthest below it, counting only this call. The two agree on a day that starts
--                empty and can diverge once the day has assignments, because this one counts the
--                day. The database's rule is the one written here, by the window's decision;
--                when the app's call sites move onto this function the app's version goes, and
--                until then the two must not both run.
-- A seller is dropped when they already hold load_cap leads, or when daily_cap is met by
-- today's assignments plus this call's.
--
-- WHAT THE DATABASE COUNTS, and where that differs from a day's audit trail:
--   daily_cap     today's distribution rows for that seller, plus this call's assignments. That
--                 is a real day count, and it is what a daily cap means.
--   shares        today's distribution rows for that seller, plus this call's assignments. A
--                 share is a day's count, not a call's, by the window's decision - so a second
--                 call the same day continues the day's split instead of restarting it. The app
--                 counts within the call, which is the divergence named above: on a fresh day
--                 the two splits match, and on a day that already has assignments they can
--                 differ. This is the one place this file knowingly reads the day.
--
-- THE REASONS ARE PER LEAD AND DISTINCT, because "this label has no routing rows" and "no
-- seller had room" are different facts and the screen has to say which:
--   no_routing_for_label  the label has no active routing row at all
--   no_eligible_seller    rows exist, every seller is out of room or inactive
--   not_claimable         a seller was picked and the claim still refused (e.g. the phone is
--                         suppressed)
-- A lead that is left behind stays in the pool. When any lead is left behind the call also
-- writes one ops_faults row at severity fault naming the label and the tally per reason, and
-- severity fault writes the ops_fault notice to the owner and the head of sales - the fault log
-- and the bell an operator already reads, so a pool that will not drain is not mistaken for a
-- pool problem. The row is filed under kind 'routing', which this file adds to crm_fault's set
-- of kinds AND to the table's own check - a routing fault filed under 'pull' would read as a
-- pull fault on the faults screen, and a screen that names the wrong subsystem is worse than a
-- short list. Both lists move together; widening one alone raises a constraint violation
-- instead of filing the fault.
--
-- crm_route_leads keeps its (p_leads, p_to) seller meaning and is not touched; the rename
-- happens in the release that moves the six call sites (app.js:5624, 5775, 9005, 9026, 10513 and
-- crm-intake.js:1578). No two functions share a name at any point.
-- Closes: LLD-563 and LLD-564.
-- Design references: LLD 4.25, LLD-563, LLD-564, O-DIST-06.R1, S-LABEL-03.R1, O-PIPE-05.R2
-- Dependencies: routing (0122), crm_claim_leads (0119/0159), crm_fault (0119)
-- Behaviour changes to check before deploy: nothing calls it yet. The app's six call sites keep
-- calling crm_route_leads with a seller, unchanged.
-- Reverse:
--   drop function if exists public.crm_route_by_label(uuid[], uuid);
--   -- and put back the two closed lists this file widened:
--   alter table public.ops_faults drop constraint if exists ops_faults_kind_check;
--   alter table public.ops_faults add constraint ops_faults_kind_check
--     check (kind in ('save','pull','close','export','import','job','screen'));
--   -- and recreate crm_fault from its 0119 body, whose kind list has no 'routing'.
-- Selects that would block it: none.
--   select label_id, seller_id, mode, priority, share_pct, daily_cap, active from public.routing;
-- ============================================================================

begin;

/* the kind is a closed set in two places: crm_fault's own test and the table's check. Widening
   one without the other raises a constraint violation instead of filing the fault, so both move
   together and the list stays the same in each. */
alter table public.ops_faults drop constraint if exists ops_faults_kind_check;
alter table public.ops_faults add constraint ops_faults_kind_check
  check (kind in ('save', 'pull', 'close', 'export', 'import', 'job', 'screen', 'routing'));

CREATE OR REPLACE FUNCTION public.crm_fault(p_kind text, p_message text DEFAULT NULL::text, p_context jsonb DEFAULT '{}'::jsonb, p_build text DEFAULT NULL::text, p_severity text DEFAULT 'info'::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_me uuid := auth.uid();
  v_sev text := case when p_severity in ('info', 'warn', 'fault') then p_severity else 'info' end;
  v_id uuid;
begin
  /* 0236: 'routing' joins the set. A routing fault filed under 'pull' reads as a pull fault to
     whoever opens the faults screen, and a screen that names the wrong subsystem is worse than a
     closed list. */
  if p_kind not in ('save', 'pull', 'close', 'export', 'import', 'job', 'screen', 'routing') then
    raise exception 'refused:%', 'unknown_kind' using errcode = 'P0001';
  end if;

  -- the severity is stored, not only used for the notification: without it every fault
  -- landed as 'info' whatever happened. ops_faults.severity comes from 0121, so the
  -- apply order (0121 before 0119) is what makes this column exist when the body runs.
  insert into public.ops_faults (kind, message, context, build, actor_id, severity)
  values (p_kind, p_message, coalesce(p_context, '{}'::jsonb), p_build, v_me, v_sev)
  returning id into v_id;

  if v_sev = 'fault' then
    insert into public.notifications (user_id, event, title, body)
    select p.id, 'ops_fault', 'خطأ محتاج مراجعة', coalesce(p_message, p_kind)
      from public.profiles p
     where p.active
       and p.deleted_at is null
       and p.role_code in ('owner', 'head_of_sales');
  end if;

  return jsonb_build_object('ok', true, 'fault_id', v_id, 'severity', v_sev);
end $function$;

/* one place does the arithmetic. An earlier draft of this file carried a crm_route_pick(uuid)
   helper that picked one seller from the day's counts alone; beside this function it would be a
   second implementation of the same split, which is the thing this file exists to prevent, so it
   is dropped rather than left standing. */
drop function if exists public.crm_route_pick(uuid);
drop function if exists public.crm_route_by_label(uuid[], uuid);

create or replace function public.crm_route_by_label(p_lead_ids uuid[], p_label_id uuid)
returns jsonb
language plpgsql
security definer
set search_path TO 'public'
as $fn$
declare
  v_me uuid := auth.uid();
  v_mode text;
  v_campaign boolean := false;
  v_day timestamptz;
  v_total int := 0;
  v_assigned jsonb := '{}'::jsonb;      -- seller -> leads given in this call
  v_rows jsonb := '[]'::jsonb;          -- one entry per lead, in the order taken
  v_left uuid[] := '{}';
  v_tally jsonb := '{}'::jsonb;         -- reason -> leads left for it
  v_n int := 0;
  v_pick uuid;
  v_res jsonb;
  v_reason text;
  x record;
begin
  if v_me is null then
    raise exception 'refused:%', 'not_authenticated' using errcode = 'P0001';
  end if;
  if not public.is_staff() then
    raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
  end if;
  if p_lead_ids is null or array_length(p_lead_ids, 1) is null then
    return jsonb_build_object('ok', true, 'routed', 0, 'assignments', '[]'::jsonb,
                              'left_in_pool', '[]'::jsonb, 'reasons', '{}'::jsonb);
  end if;

  /* LLD-761's sibling rule, from the window: the mode and the candidate set come from the same
     KIND of row. A label carries its own share rows (is_campaign false) and a campaign's rows
     (is_campaign true), and the design separates who may change them. Taking the mode from one
     kind and the sellers from both would route by a mode nobody chose for those sellers. */
  select exists (select 1 from public.routing r
                  where r.label_id = p_label_id and r.active and r.is_campaign)
    into v_campaign;

  select r.mode into v_mode
    from public.routing r
   where r.label_id = p_label_id and r.active
     and r.is_campaign = v_campaign
   order by r.priority, r.seller_id
   limit 1;

  v_day := (now() at time zone 'Africa/Cairo')::date::timestamp at time zone 'Africa/Cairo';

  /* the order is the app's: entered_at, then id */
  for x in select l.id from public.leads l
            where l.id = any(p_lead_ids)
            order by l.entered_at, l.id
  loop
    if v_mode is null then
      v_reason := 'no_routing_for_label';
      v_rows := v_rows || jsonb_build_object('lead_id', x.id, 'seller_id', null, 'reason', v_reason);
      v_left := v_left || x.id;
      v_tally := jsonb_set(v_tally, array[v_reason],
                           to_jsonb(coalesce((v_tally ->> v_reason)::int, 0) + 1));
      continue;
    end if;

    /* the lead being placed is part of the running total, the way the app counts it */
    v_total := v_total + 1;

    select c.seller_id into v_pick
      from (
        select rt.seller_id, rt.priority, rt.share_pct, rt.daily_cap,
               coalesce(p.load_cap, 1000) as load_cap,
               (select count(*) from public.leads l2 where l2.owner_id = rt.seller_id) as owned,
               (select count(*) from public.audit_log a
                 where a.action = 'distribution'
                   and a.at >= v_day
                   and a.detail -> 'meta' ->> 'to' = rt.seller_id::text) as assigned_today,
               coalesce((v_assigned ->> rt.seller_id::text)::int, 0) as assigned_call
          from public.routing rt
          join public.profiles p on p.id = rt.seller_id
         where rt.label_id = p_label_id and rt.active
           and rt.is_campaign = v_campaign
           and coalesce(p.active, true)
           and p.deleted_at is null
      ) c
     where c.owned < c.load_cap
       and (c.daily_cap is null or c.assigned_today + c.assigned_call < c.daily_cap)
     order by case when v_mode = 'fixed' then 0
                   when v_mode = 'round_robin' then c.assigned_today + c.assigned_call
                   /* furthest below their share: lowest assignments over share_pct, with a
                      share of 0 or null counted as 0.01 so it is never preferred and never
                      divides by zero */
                   else (c.assigned_today + c.assigned_call)::numeric
                        / greatest(coalesce(c.share_pct, 0), 0.01) end,
              c.priority, c.seller_id
     limit 1;

    if v_pick is null then
      v_reason := 'no_eligible_seller';
      v_rows := v_rows || jsonb_build_object('lead_id', x.id, 'seller_id', null, 'reason', v_reason);
      v_left := v_left || x.id;
      v_tally := jsonb_set(v_tally, array[v_reason],
                           to_jsonb(coalesce((v_tally ->> v_reason)::int, 0) + 1));
      continue;
    end if;

    v_res := public.crm_claim_leads(array[x.id], v_pick, 'route', 'label:' || p_label_id::text);
    if coalesce((v_res ->> 'assigned')::int, 0) > 0 then
      v_n := v_n + 1;
      v_assigned := jsonb_set(v_assigned, array[v_pick::text],
                              to_jsonb(coalesce((v_assigned ->> v_pick::text)::int, 0) + 1));
      v_rows := v_rows || jsonb_build_object('lead_id', x.id, 'seller_id', v_pick, 'reason', null);
    else
      v_reason := 'not_claimable';
      v_rows := v_rows || jsonb_build_object('lead_id', x.id, 'seller_id', v_pick, 'reason', v_reason);
      v_left := v_left || x.id;
      v_tally := jsonb_set(v_tally, array[v_reason],
                           to_jsonb(coalesce((v_tally ->> v_reason)::int, 0) + 1));
    end if;
  end loop;

  /* the reason has to reach the screen: the fault log, and the ops_fault notice at 'fault' */
  if jsonb_typeof(v_tally) = 'object' and v_tally <> '{}'::jsonb then
    perform public.crm_fault(
      'routing',
      'a label route left leads in the pool: ' || (select string_agg(k || '=' || v, ', ')
                                                     from jsonb_each_text(v_tally) as t(k, v)),
      jsonb_build_object('label', p_label_id, 'asked', coalesce(array_length(p_lead_ids, 1), 0),
                         'routed', v_n, 'left', coalesce(array_length(v_left, 1), 0),
                         'reasons', v_tally),
      null, 'fault');
  end if;

  return jsonb_build_object('ok', true, 'routed', v_n,
                            'assignments', v_rows,
                            'left_in_pool', to_jsonb(v_left),
                            'reasons', v_tally);
end $fn$;

revoke execute on function public.crm_route_by_label(uuid[], uuid) from public, anon;
grant execute on function public.crm_route_by_label(uuid[], uuid) to authenticated;

commit;
