-- ============================================================================
-- 0227_routing_by_label.sql
-- Status: new, not applied
--
-- What it does
--   Adds crm_route_by_label(p_lead_ids uuid[], p_label_id uuid): the label decides who
--   gets the lead, and the database decides it, not the browser. One transaction, one
--   lead at a time through crm_claim_leads. Nothing existing is replaced: crm_route_leads
--   is untouched and keeps working until nothing calls it.
--
-- Closes
--   LLD-563  the routing figures come from the label's mode, priority, share and cap
--            against each seller's count for the day and load_cap, so a seller at their
--            cap is skipped in the split instead of taking an equal share.
--   LLD-564  claiming hands the leads out one at a time in the mode the label is set to,
--            and in `shares` to the seller furthest below their share, so a round robin
--            does not pile the leads on one seller.
--   LLD-761  a lead handed over opens no batch: this path never writes a batch, a
--            batch_leads row or a batch size (S-PIPE-21.R7, S-PIPE-21.R8).
--
-- Design references
--   LLD.md 4.25, 6.5, 6.4; S-LABEL-03.R4 to R8; O-PIPE-05.R3, R6, R7; HLD 5.3 (the
--   labels and routing tables), HLD 270 (labels.dist_mode).
--
-- Where the design's read list and the database disagree, and what this file reads
--   1. The design says "routing for the label (mode, priority, share_pct, daily_cap,
--      active)". routing has no mode column: the mode is labels.dist_mode, whose live
--      check allows none / seller / route / share (0081:761). The design's own words for
--      the three are fixed / round_robin / shares, so this file reads labels.dist_mode
--      and maps: fixed = 'seller', round_robin = 'route', shares = 'share'. It does not
--      add a mode column to routing.
--   2. labels.auto is the older flag the app still honours beside dist_mode; a label with
--      dist_mode 'none' and auto true distributes in 'route'. The mapping is kept so the
--      move from the browser to the database does not quietly switch off a label that
--      distributes today.
--   3. "the day's assignment count per seller" is read from lead_events: the
--      owner_change rows whose meta->>'to' is that seller and whose Cairo day is today.
--      That is the one record of an assignment that every path writes (crm_claim_leads,
--      0119/0165), so a pull and a route count the same way.
--   4. routing.daily_cap is compared with that day count, and profiles.load_cap (through
--      crm_cap_for) with the seller's owned leads. The two are different limits: the day
--      count is what a label may hand out today, the owned count is the seller's book.
--   5. A label with no active routing rows offers every active seller in the caller's
--      scope, which is what the screen does today (campSellersFor's onlyRouted). A label
--      with rows offers only those rows.
--   6. The design's refusal `split_not_yours` is read as: a campaign label's routing is
--      company-wide, so a team lead routing one is refused (0145, 0211 make the campaign's
--      routing rows the head of sales' and the owner's). A team lead's candidates are
--      narrowed to their own team, the way crm_claim_leads narrows a claim.
--
-- Dependencies
--   0119/0165/0170 (crm_claim_leads, crm_cap_for), 0133 (my_role, is_staff,
--   is_company_wide), 0081 (labels, routing, profiles, lead_events), 0152 (the labels
--   split guard), 0211 (a share is never a campaign route).
--
-- Behaviour changes to check before deploy
--   1. The distribution the app does in the browser today (assignByShare, campAutoRoute,
--      applyLabelDist) moves into one call. The browser's arithmetic and this function's
--      agree on the two numbers that decide a pick: the seller furthest below their share
--      of the label's leads, and the priority order for a round robin. They do not agree
--      on one thing: the browser read routing.daily_cap against the seller's whole book,
--      this reads it against the day's assignments, which is what the design's read list
--      says. A seller whose cap is reached in the book but not in the day now receives.
--   2. A routed lead opens no batch. Until now a route opened one for the target seller
--      (crm_route_leads); after the call sites move, it does not.
--   3. Nothing is written for a label with no mode: the leads are returned in
--      left_in_pool with reason 'no_mode', and the screen says so.
--   4. A seller at their cap is skipped, not counted as an error: the lead goes to the
--      next eligible seller, and stays in the pool only when nobody has room.
--
-- Reverse
--   drop function if exists public.crm_route_by_label(uuid[], uuid);
--
-- Selects that would block it: none — one new function.
--   select code, count(*) from public.labels group by 1;   -- the modes in use
-- ============================================================================

begin;

create or replace function public.crm_route_by_label(
  p_lead_ids uuid[],
  p_label_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $fn$
declare
  v_me uuid := auth.uid();
  v_role text;
  v_day date := (now() at time zone 'Africa/Cairo')::date;
  v_label_name text;
  v_kind text;
  v_mode text;
  v_fixed uuid;
  v_leads uuid[] := coalesce(p_lead_ids, '{}'::uuid[]);
  v_left uuid[] := '{}';
  v_routed integer := 0;
  v_reason text := '';
  /* the candidate sellers, in the order they are tried, and the four numbers each pick
     is decided on */
  v_sel uuid[] := '{}';
  v_cap integer[] := '{}';
  v_owned integer[] := '{}';
  v_day_cap integer[] := '{}';
  v_today integer[] := '{}';
  v_share integer[] := '{}';
  v_on_label integer[] := '{}';
  v_given integer[] := '{}';
  v_total integer := 0;
  v_skipped_cap integer := 0;
  v_n integer;
  v_i integer;
  v_k integer;
  v_pick uuid;
  v_lead uuid;
  v_assigned integer;
  v_best numeric;
  v_def numeric;
  v_note text;
  r record;
begin
  if v_me is null or not public.is_staff() then
    raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
  end if;
  v_role := public.my_role();

  select l.name, l.kind,
         case when coalesce(l.dist_mode, 'none') = 'none' and coalesce(l.auto, false)
              then 'route' else coalesce(l.dist_mode, 'none') end,
         l.dist_seller_id
    into v_label_name, v_kind, v_mode, v_fixed
    from public.labels l
   where l.id = p_label_id;

  if v_label_name is null and v_kind is null then
    return jsonb_build_object('ok', true, 'routed', 0,
                              'left_in_pool', to_jsonb(v_leads), 'reason', 'no_label');
  end if;

  /* a campaign's routing is company-wide (0145, 0211): a team lead may not route one */
  if v_kind = 'campaign' and not public.is_company_wide() then
    raise exception 'refused:%', 'split_not_yours' using errcode = 'P0001';
  end if;

  if v_mode = 'none' or v_mode not in ('seller', 'route', 'share') then
    return jsonb_build_object('ok', true, 'routed', 0,
                              'left_in_pool', to_jsonb(v_leads), 'reason', 'no_mode');
  end if;

  v_note := 'route by label: ' || coalesce(v_label_name, p_label_id::text);

  /* ---- the candidates ---------------------------------------------------------
     One pass. A seller is a candidate when the account is live, the caller may reach
     them, the label has a routing row for them (or the label has no rows at all), that
     row is active, and they are under both limits. A seller with no room is not a
     candidate at all: that is the "skipped in the split" the rule asks for. */
  for r in
    select p.id,
           coalesce(rt.daily_cap, 0) as daily_cap,
           coalesce(rt.share_pct, 0) as share_pct,
           public.crm_cap_for(p.id) as load_cap,
           (select count(*) from public.leads l2 where l2.owner_id = p.id) as owned,
           (select count(*) from public.lead_events e
             where e.event_type = 'owner_change'
               and (e.at at time zone 'Africa/Cairo')::date = v_day
               and (e.meta ->> 'to')::uuid = p.id) as today,
           (select count(*) from public.lead_labels ll
              join public.leads l3 on l3.id = ll.lead_id
             where ll.label_id = p_label_id and l3.owner_id = p.id) as on_label
      from public.profiles p
      left join public.routing rt
             on rt.label_id = p_label_id and rt.seller_id = p.id
     where coalesce(p.active, true)
       and p.deleted_at is null
       and (rt.id is null or rt.active)
       and (rt.id is not null
            or not exists (select 1 from public.routing r2
                            where r2.label_id = p_label_id and r2.active))
       and (v_role <> 'team_lead' or p.id = v_me or p.team_lead_id = v_me)
     order by coalesce(rt.priority, 100), p.id
  loop
    if r.owned >= r.load_cap then
      v_skipped_cap := v_skipped_cap + 1;
      continue;
    end if;
    if r.daily_cap > 0 and r.today >= r.daily_cap then
      v_skipped_cap := v_skipped_cap + 1;
      continue;
    end if;
    if v_mode = 'share' and r.share_pct <= 0 then
      continue;
    end if;
    v_sel := v_sel || r.id;
    v_cap := v_cap || r.load_cap;
    v_owned := v_owned || r.owned;
    v_day_cap := v_day_cap || r.daily_cap;
    v_today := v_today || r.today;
    v_share := v_share || r.share_pct;
    v_on_label := v_on_label || r.on_label;
    v_given := v_given || 0;
    v_total := v_total + r.on_label;
  end loop;

  v_n := coalesce(array_length(v_sel, 1), 0);
  if v_n = 0 then
    return jsonb_build_object('ok', true, 'routed', 0,
                              'left_in_pool', to_jsonb(v_leads),
                              'reason', case when v_skipped_cap > 0 then 'capped'
                                             when v_mode = 'seller' then 'fixed_seller_not_eligible'
                                             else 'no_sellers' end);
  end if;

  /* ---- one lead at a time ---------------------------------------------------- */
  v_i := 0;
  foreach v_lead in array v_leads loop
    v_pick := null;

    if v_mode = 'seller' then
      /* the label's own seller, if they are still a candidate */
      for k in 1..v_n loop
        if v_sel[k] = v_fixed then
          v_pick := v_sel[k];
          v_i := k;
        end if;
      end loop;
      if v_pick is null then
        v_reason := 'fixed_seller_not_eligible';
      elsif v_owned[v_i] + v_given[v_i] >= v_cap[v_i]
            or (v_day_cap[v_i] > 0 and (v_today[v_i] + v_given[v_i]) >= v_day_cap[v_i]) then
        /* the label's own seller is at a limit: the lead stays, and the reason says why */
        v_pick := null;
        v_reason := 'capped';
      end if;

    elsif v_mode = 'route' then
      /* round robin in priority order: the next candidate with room */
      for k in 1..v_n loop
        v_i := v_i + 1;
        if v_i > v_n then v_i := 1; end if;
        /* room means: the seller's book is still under load_cap after this call's own
           assignments, and the day cap is not reached */
        if v_owned[v_i] + v_given[v_i] < v_cap[v_i]
           and (v_day_cap[v_i] = 0 or (v_today[v_i] + v_given[v_i]) < v_day_cap[v_i]) then
          v_pick := v_sel[v_i];
          exit;
        end if;
      end loop;
      if v_pick is null then
        v_reason := 'capped';
      end if;

    else
      /* shares: the seller furthest below their share of the label's leads */
      v_best := null;
      for k in 1..v_n loop
        if v_owned[k] + v_given[k] >= v_cap[k] then
          continue;
        end if;
        if v_day_cap[k] > 0 and (v_today[k] + v_given[k]) >= v_day_cap[k] then
          continue;
        end if;
        v_def := (v_share[k]::numeric / 100) * (v_total + 1) - v_on_label[k];
        if v_best is null or v_def > v_best then
          v_best := v_def;
          v_i := k;
          v_pick := v_sel[k];
        end if;
      end loop;
      if v_pick is null then
        v_reason := 'capped';
      end if;
    end if;

    if v_pick is null then
      v_left := v_left || v_lead;
      continue;
    end if;

    v_assigned := coalesce((public.crm_claim_leads(array[v_lead], v_pick, 'route', v_note) ->> 'assigned')::int, 0);
    if v_assigned > 0 then
      v_routed := v_routed + 1;
      v_given[v_i] := v_given[v_i] + 1;
      v_on_label[v_i] := v_on_label[v_i] + 1;
      v_total := v_total + 1;
    else
      /* the claim itself found no room (its own cap arithmetic): the lead stays */
      v_left := v_left || v_lead;
      if v_reason = '' then v_reason := 'capped'; end if;
    end if;
  end loop;

  return jsonb_build_object('ok', true, 'routed', v_routed,
                            'left_in_pool', to_jsonb(v_left),
                            'reason', case when array_length(v_left, 1) is null then '' else v_reason end);
end $fn$;

grant execute on function public.crm_route_by_label(uuid[], uuid) to authenticated;
revoke execute on function public.crm_route_by_label(uuid[], uuid) from public, anon;

commit;
