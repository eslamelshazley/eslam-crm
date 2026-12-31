-- ============================================================================
-- 0293_the_twenty_one_read_backs_again_after_the_cairo_edge.sql
-- Status: not applied.
--
-- Why this file exists rather than an edit to 0290: 0290 (the same twenty-one branches) and 0292
-- (the Cairo edge, which adds my_account) were written against the same 0281 body, and 0292 is
-- numbered after 0290. Applied in order, 0292's create-or-replace would put back a body with the
-- 25 branches it knew about and drop the twenty-one 0290 added - the keys would still be named in
-- the tree, so the generator would count their cases, and every one of them would answer
-- "unknown scalar" at run. This file carries 0292's body over whole, my_account included, and adds
-- the twenty-one again, so the applied order is 0286, 0287, 0288, 0289, 0290, 0291, 0292, 0293 and
-- the last word on test_scalar has all 47 branches. Nothing else changes.
-- What it does: replaces test.test_scalar, the suite's read-back oracle, adding the twenty-one
--   branches G4's rows name and no branch existed for. One branch per key, one row each:
--
--     panel_field_dupes   A-UI-01.R1   the fields D8 puts in two boxes, if any
--     last_punch          O-ATT-01.R2  each seller's latest check-in or check-out
--     data_query          O-DATA-01.R1 the data table's result set and its true count
--     data_page           O-DATA-03.R1 one page of it, in the sort the control names
--     team_leads_data     O-DATA-06.R1 the same table over one team's leads
--     dist_buckets        O-DIST-01.R1 unassigned leads per bucket, cooling excluded
--     seller_load         O-DIST-05.R1 owned, open batches and late follow-ups, apart
--     funnel              O-KPI-03.R1  the six steps and the five rates, one range
--     result_mix          O-KPI-03.R2  each seller's results in the period, by outcome
--     target_actual       O-KPI-06.R1  each target's actual and the share met
--     overview            O-OVER-01.R1 the four figures, plus the two that are not one
--     pool_age            O-OVER-01.R4 how long the pool has waited, on the leads' dates
--     exceptions          O-OVER-03.R1 the five cases and their counts
--     cal_month           S-CAL-01.R1  one day key per event, on Cairo days
--     label_lead_count    S-LABEL-01.R2 the leads carrying a label
--     notif_events        S-NOTIF-03.R1 one role's switch list, from the catalogue
--     notif_meta          S-NOTIF-03.R3 an event's name, priority and action flag
--     list_filter         S-PIPE-07.R1 the rows a search leaves, name, phone and project
--     list_by_label       S-PIPE-08.R2 the rows carrying each label
--     requests_by_bucket  S-REQ-01.R1  the three lists and their counts
--     roi                 S-TOOLS-01.R1 the four figures, by the method the screen states
--
--   Nothing else changes: the 0281 body is carried over whole - same branches, same returns,
--   same grant, and the _tbl allowlist is not touched because none of these reads a table
--   test_rows has to name. 0281 superseded 0278 the same way, so this file supersedes 0281
--   rather than editing it.
--
-- Why the branches compute instead of echoing
--   A branch that returned the screen's own answer would make the case a tautology. Each of
--   these counts from the tables by the definition the item states, so a case that compares
--   the screen to it proves the two agree - and a disagreement is a finding in whichever
--   direction it goes. Where a design function already owns the item (crm_kpi_funnel,
--   crm_kpi_mix, crm_data_page, crm_exceptions, crm_overview in 0119), the branch follows that
--   function's definitions but counts them itself, in SQL, rather than calling the function:
--   the screen calls these functions when they answer, so calling them here would be the echo
--   this file exists to avoid.
--
-- The definitions I had to choose, so that none is invented quietly
--   1. panel_field_dupes is the one branch here whose definition is a document, not a table.
--      D8's inventory is the requirement's own list of which field sits in which box, and no
--      table holds the panel's layout (it lives in the markup, app.js pbox-*). The branch
--      returns the fields D8 puts in more than one box; the case asserts it is empty. That is
--      weaker than the rest of this file and it is named here rather than hidden.
--   2. last_punch takes its range from the screen's own range control: args.day for one day,
--      args.range 1, 7 or 30, default today on Cairo days. "The last movement per seller" has
--      no period of its own, and a list that shows today is the one the case compares.
--   3. data_query and data_page date their filters on Cairo days, which is what the design's
--      crm_data_page does and what A-SHELL-10.R1 says every time on these screens is. The
--      screen parses the date control in the device's own zone (app.js dataQuery), so a
--      disagreement at a day boundary is the screen's, not this branch's.
--   4. data_page breaks ties on l.id in the same direction as the sort, which is the design's
--      own rule (crm_data_page orders by the column, then id). Without a tie-break a page is
--      not reproducible and no case could check one.
--   5. funnel is crm_kpi_funnel's definition, item for item: pulled is the leads added to a
--      batch in the range plus the leads a distribution row handed out in it; follow-up is
--      lead_state at 'interested' whose callback falls in the range. That last one differs from
--      M4 (which is lead_events reaching follow-up, meeting or future interest), and the two
--      definitions in the documents genuinely differ; this branch follows the item's function
--      and overview follows M4, so the two are not silently made to agree.
--   6. overview's qualified figure is M4: distinct leads whose lead_events row in the range
--      moved them to interested, meeting_set or future_potential. crm_overview counts attempts
--      with those outcomes instead, which is not M4's date and not M4's table; a difference
--      between the two is a finding for the owner.
--   7. pool_age reads the general pool as the leads nobody owns and that are not blocked,
--      matching the existing pool_count branch, and counts a lead as never called when it has
--      no non-voided attempt (M1: a voided attempt is not a call). crm_overview counts any
--      attempt row, voided included.
--   8. exceptions follows crm_exceptions for four of its five cases (late follow-ups are
--      'interested' with a passed callback; the batch limit is settings.batch_age_alert_hours,
--      the owner's limit for a batch rather than the cooling lock_hours). The fifth, never
--      pulled, is the item's words without an age threshold: an unowned lead with pull_count 0.
--      crm_exceptions adds settings.pool_alert_days to it; that threshold is a display rule and
--      is not in the item.
--   9. result_mix counts attempts in the range, per seller and outcome, which is crm_kpi_mix.
--      The screen's own fallback counts each lead's current lead_state instead, so the two can
--      differ; the item says "the count of each result it recorded in the period".
--  10. notif_events reads notification_events (0223's nine rows). An audience of 'requester'
--      is every role, because any user can raise a request; the owner also gets any row the
--      head of sales gets, so the owner is never narrower. Under that rule the head of sales
--      holds nine events, not the eight the item enumerates, because request_reply is addressed
--      to 'requester' and the screen's notifSees() does not expand it. That is a real
--      difference between the item and the catalogue and it is left visible.
--  11. requests_by_bucket narrows «اللي اترد عليها» to the requests the viewer asked, listed or
--      decided, with the company-wide pair seeing all. The item names three lists for the
--      viewer; the screen shows every answered request to everybody (app.js drawRequests), and
--      that difference is worth a look rather than being copied into the oracle.
--  12. list_filter and list_by_label are scoped to the leads the caller can see: their own for a
--      seller, the team's for a team lead, all for the owner and the head of sales. list_filter
--      matches name, phone and project after removing spaces and case, which is the item's own
--      words; the data table's own search box matches name and phone only and is data_query's.
--  13. cal_month's follow-up dot is lead_state at 'interested' with a callback in the month,
--      which is the screen's rule (app.js calLoad) and crm_kpi_funnel's. The item defines the
--      dot but not the status, so the rule is taken rather than invented, and named here.
--  14. seller_load's open batches are batch rows still open for that seller, not the leads
--      inside them, because the item's own example says "two open batches".
--  15. dist_buckets buckets by the data list a lead came from, else its first campaign label,
--      else 'returned' for a lead that has been pulled before, else 'manual' - the screen's
--      bucket rule, because the item says "in buckets" and names no other key. Cooling leads
--      are outside every bucket and counted on their own line, as LLD-032 requires.
--  16. target_actual's actuals are M1 (calls), M4 (qualified), M5 (meetings and held), M8
--      (sales), units and revenue from the same sales rows, and the share is actual over target
--      as a percentage, one decimal, which is the 32/40 = 80% the item's accept line states.
--  17. roi is the screen's own stated method, which the item points at ("by the formula shown on
--      the screen"): each year adds the payment to the running value and multiplies by the
--      year's growth; year ROI is the growth; cumulative ROI is (value - paid) / paid; the
--      average is the mean of the years. args.paid is paid in year one, args.rate is the same
--      growth every year, args.years is the count.
--  18. overview's week is the 168 hours before now, which is both the screen's '7' range and
--      crm_overview's own window. args.week takes a preset or args.from/args.to Cairo days.
--  19. data_page's page size defaults to 50, the data table's own default (app.js dataState).
--  20. team_leads_data's team is the lead themselves plus the sellers whose team_lead_id is
--      that lead, the same membership my_team_lead_id/same_team use, and args.team overrides
--      the caller's own team.
--  21. Every branch answers with no arguments at all, because the runner calls test_scalar with
--      an empty p_args: a branch that raised on a missing argument would make its row red for a
--      reason that is not the product.
--
-- Dependencies: 0082 (the guard, the schema, the grants), 0281 (the body carried over),
--   0119 (the design functions whose definitions these count), 0223 (the event catalogue),
--   0081/0120 (the tables), 0100 (sales.voided_at), 0191 (notification_events).
-- Reverse: re-run 0281's create-or-replace (it restores the body without these twenty-one
--   branches); the grant below stays valid because the signature does not change.
-- ============================================================================

begin;

create or replace function test.test_scalar(p_key text, p_args jsonb default '{}'::jsonb)
returns jsonb
language plpgsql
security definer
set search_path to 'public', 'test'
as $function$
declare
  v_out jsonb;
  v_lead uuid := nullif(p_args ->> 'lead_id', '')::uuid;
  v_uid uuid := auth.uid();
  v_result text := nullif(p_args ->> 'result', '');
  v_role text;
  v_preset text := coalesce(nullif(p_args ->> 'preset', ''), '7d');
  v_from date;
  v_to date;
  v_start timestamptz;
  v_end timestamptz;
  v_held boolean := coalesce((p_args ->> 'held')::boolean, false);
  /* 0277: the six read-backs the blocked rows named */
  v_seller uuid := nullif(p_args ->> 'seller', '')::uuid;
  v_team   uuid := nullif(p_args ->> 'team', '')::uuid;
  v_label  uuid := coalesce(nullif(p_args ->> 'list', ''), nullif(p_args ->> 'label', ''))::uuid;
  v_month  text := coalesce(nullif(p_args ->> 'month', ''), to_char(now() at time zone 'Africa/Cairo', 'YYYY-MM'));
  v_bstart timestamptz;
  v_bend   timestamptz;
  /* 0293: the twenty-one read-backs G4's rows named */
  v_f          jsonb;
  v_scope      uuid[];
  v_company    boolean := false;
  v_seller_t   text;
  v_q          text;
  v_sort       text;
  v_dir        text;
  v_page_no    integer := 0;
  v_page_size  integer := 50;
  v_labels     uuid[];
  v_event      text;
  v_user       uuid;
  v_txt        text;
begin
  perform test._guard();

  select p.role_code into v_role from public.profiles p where p.id = v_uid;

  if p_key = 'batch_count' then
    select to_jsonb(count(*)) into v_out
      from public.batch_leads bl
      join public.batches b on b.id = bl.batch_id
     where b.seller_id = v_uid and b.status = 'open' and bl.closed_at is null;
  elsif p_key = 'owned_count' then
    select to_jsonb(count(*)) into v_out from public.leads where owner_id = v_uid;
  elsif p_key = 'batch_union' then
    select coalesce(jsonb_agg(distinct l.id), '[]'::jsonb) into v_out
      from public.leads l
      left join public.lead_state s on s.lead_id = l.id
     where l.owner_id = v_uid
       and coalesce(s.status_code, 'new') not in ('interested','meeting_set','future_potential');
  elsif p_key = 'attempts_count' then
    select to_jsonb(count(*)) into v_out from public.attempts where lead_id = v_lead and voided_at is null;
  elsif p_key = 'lead_owner' then
    select to_jsonb(owner_id) into v_out from public.leads where id = v_lead;
  elsif p_key = 'lead_status' then
    select to_jsonb(status_code) into v_out from public.lead_state where lead_id = v_lead;
  elsif p_key = 'pool_count' then
    select to_jsonb(count(*)) into v_out from public.leads where owner_id is null and is_dnc = false and not coalesce(is_test, false);
  elsif p_key = 'notif_total' then
    select to_jsonb(count(*)) into v_out from public.notifications n where n.user_id = v_uid;

  /* ---- 108: the nine read-backs ---------------------------------------- */

  /* app.js applyResultVis + the panel markup: which titled boxes the panel shows for a result.
     Rendered order: lead_info, result, interest, cil, when, meeting, note, audit, history.
     A held meeting keeps its box open whatever the result, so p_args.held can say so. */
  elsif p_key = 'panel_boxes' then
    if v_result is null then raise exception 'panel_boxes needs args.result'; end if;
    if v_result = '__sale' then
      v_out := '["sale"]'::jsonb;
    else
      select coalesce(jsonb_agg(box_id order by ord), '[]'::jsonb) into v_out
        from (
          select * from (values
            (1, 'lead_info', true),
            (2, 'result',    true),
            (3, 'interest',  v_result in ('interested','meeting_set')),
            (4, 'cil',       v_result in ('interested','meeting_set')),
            (5, 'when',      v_result in ('interested','meeting_set','future_potential')),
            (6, 'meeting',   v_result = 'meeting_set' or v_held),
            (7, 'note',      true),
            (8, 'audit',     true),
            (9, 'history',   true)
          ) as t(ord, box_id, on_)
        ) x where on_;
    end if;

  /* crm_lead_result_routing's keep list is the app's rule: those three stay with the seller,
     everything else returns the lead to the pool, and a result that blocks the number
     returns it carrying the block (the block itself lives on leads.is_dnc). */
  elsif p_key = 'final_state' then
    if v_result is null then raise exception 'final_state needs args.result'; end if;
    if v_result = '__sale' then
      v_out := to_jsonb('keep'::text);
    elsif v_result in ('interested','meeting_set','future_potential') then
      v_out := to_jsonb('keep'::text);
    elsif v_result in ('not_interested','broker','wrong_number','resale') then
      v_out := to_jsonb('return'::text);
    else
      v_out := to_jsonb('return'::text);
    end if;

  /* the campaign tab: the caller's leads carrying a campaign label */
  elsif p_key = 'leads_by_campaign_label' then
    select coalesce(jsonb_agg(id order by camp_name, entered_at desc, id), '[]'::jsonb) into v_out
      from (
        select distinct l.id, l.entered_at, min(lb.name) as camp_name
          from public.leads l
          join public.lead_labels ll on ll.lead_id = l.id
          join public.labels lb on lb.id = ll.label_id
         where l.owner_id = v_uid and lb.kind = 'campaign'
         group by l.id, l.entered_at
      ) t;

  /* the future-interest tab: the caller's own leads at future_potential */
  elsif p_key = 'leads_future_owned' then
    select coalesce(jsonb_agg(l.id order by s.callback_at asc nulls last, l.id), '[]'::jsonb) into v_out
      from public.leads l
      join public.lead_state s on s.lead_id = l.id
     where l.owner_id = v_uid and s.status_code = 'future_potential';

  /* the follow-up tab order: interested, soonest callback first, nulls last, lead id as the tie-break */
  elsif p_key = 'follow_order' then
    select coalesce(jsonb_agg(l.id order by s.callback_at asc nulls last, l.id), '[]'::jsonb) into v_out
      from public.leads l
      join public.lead_state s on s.lead_id = l.id
     where l.owner_id = v_uid and s.status_code = 'interested';

  /* the three figures above the follow-up list, from the same rows in the same order.
     Cairo day boundaries, because that is the day the seller sees.
     The screen also shows «بدون ميعاد»; it is not in the contract, so it is not returned. */
  elsif p_key = 'follow_counts' then
    select jsonb_build_object(
             'overdue',  count(*) filter (where d < today),
             'today',    count(*) filter (where d = today),
             'upcoming', count(*) filter (where d > today))
      into v_out
      from (
        select ((s.callback_at at time zone 'Africa/Cairo')::date) as d,
               (now() at time zone 'Africa/Cairo')::date as today
          from public.leads l
          join public.lead_state s on s.lead_id = l.id
         where l.owner_id = v_uid and s.status_code = 'interested' and s.callback_at is not null
      ) t;

  /* the meeting tab: meeting_set, ordered by the meeting time, nulls last */
  elsif p_key = 'meeting_leads' then
    select coalesce(jsonb_agg(l.id order by m.scheduled_at asc nulls last, l.id), '[]'::jsonb) into v_out
      from public.leads l
      join public.lead_state s on s.lead_id = l.id
      left join public.meetings m on m.lead_id = l.id and m.seller_id = l.owner_id
     where l.owner_id = v_uid and s.status_code = 'meeting_set';

  /* who the calendar's seller picker offers, by the app's own rule (leadScopePeople):
     owner and head of sales see everyone who sells; a team lead sees their team and themselves. */
  elsif p_key = 'cal_people' then
    select coalesce(jsonb_agg(p.id order by p.full_name nulls last, p.id), '[]'::jsonb) into v_out
      from public.profiles p
     where p.active
       and p.role_code not in ('owner','head_of_sales')
       and (
         coalesce(v_role, '') in ('owner','head_of_sales')
         or p.id = v_uid
         or p.team_lead_id = v_uid
       );

  /* the KPI range control's presets, on Cairo days, the way drawKpi builds them */
  elsif p_key = 'kpi_bounds' then
    if v_preset = 'today' then
      v_start := date_trunc('day', now() at time zone 'Africa/Cairo') at time zone 'Africa/Cairo';
      v_end := null;
    elsif v_preset = '7d' then
      v_start := now() - interval '7 days';
      v_end := null;
    elsif v_preset = '30d' then
      v_start := now() - interval '30 days';
      v_end := null;
    else
      v_from := coalesce(nullif(p_args ->> 'from', '')::date, (now() at time zone 'Africa/Cairo')::date);
      v_to := coalesce(nullif(p_args ->> 'to', '')::date, v_from);
      v_start := v_from::timestamp at time zone 'Africa/Cairo';
      v_end := (v_to + 1)::timestamp at time zone 'Africa/Cairo';
    end if;
    v_out := jsonb_build_object('start', v_start, 'end', v_end);


  /* ---- 0278: the six oracle keys the blocked rows named --------------------
     Each branch answers the row's own read-back from the tables, not from the screen's
     answer, so a case that compares the two proves they agree rather than proving the
     screen agrees with itself. Where a definition in the requirements document differs
     from what the screen computes, the branch follows the document and says so. */

  /* O-KPI-02.R1: batches (M9), distinct leads (M6), answered (M2), qualified (M4),
     meetings (M5) per seller and in total. The definitions are the item's own:
       batches          batches opened in the range
       leads            distinct leads in those batches' batch_leads - the pulled set
       answered         a lead in the pulled set with an attempt in the range whose outcome
                        is not null and not «مردش», so a «رقم غلط» answer counts as answered
       qualified        distinct leads with a lead_events row in the range moving them to a
                        qualifying result, counted against the actor who recorded it
       follow-ups       a pulled lead whose callback time falls in the range. The screen
                        prints the qualified set in that column; this branch follows the
                        item's words, so a difference is the finding, not a pass.
       meetings, held   meetings scheduled in the range, and those marked held
       sales            sales dated in the range, not voided */
  elsif p_key = 'kpi_seller' then
    with bounds as (
      select coalesce(nullif(p_args ->> 'from', '')::timestamptz, now() - interval '30 days') as f,
             coalesce(nullif(p_args ->> 'to', '')::timestamptz, now()) as t
    ), scope as (
      select p.id from public.profiles p
       where p.role_code not in ('owner', 'head_of_sales')
         and (v_seller is null or p.id = v_seller)
    ), b as (
      select x.id, x.seller_id from public.batches x, bounds
       where x.opened_at >= bounds.f and x.opened_at < bounds.t
    ), pulled as (
      select b.seller_id, bl.lead_id from b join public.batch_leads bl on bl.batch_id = b.id
    ), att as (
      select a.seller_id, a.lead_id, a.outcome from public.attempts a, bounds
       where a.attempted_at >= bounds.f and a.attempted_at < bounds.t and a.voided_at is null
    ), qual as (
      select e.actor_id as seller_id, e.lead_id from public.lead_events e, bounds
       where e.at >= bounds.f and e.at < bounds.t
         and e.to_value in ('interested', 'qualified', 'meeting_set', 'meeting_held', 'future_potential', 'callback')
    ), mt as (
      select m.seller_id, m.held from public.meetings m, bounds
       where m.scheduled_at >= bounds.f and m.scheduled_at < bounds.t
    ), sa as (
      select s.closing_seller_id as seller_id from public.sales s, bounds
       where s.sale_date >= bounds.f::date and s.sale_date < bounds.t::date and s.voided_at is null
    ), fu as (
      select s2.lead_id from public.lead_state s2, bounds
       where s2.callback_at >= bounds.f and s2.callback_at < bounds.t
    ), per as (
      select s.id as seller_id,
             (select count(*) from b where b.seller_id = s.id) as batches,
             (select count(distinct p.lead_id) from pulled p where p.seller_id = s.id) as leads,
             (select count(distinct a.lead_id) from att a
               where a.seller_id = s.id and a.outcome is not null and a.outcome <> 'no_answer'
                 and exists (select 1 from pulled p2 where p2.seller_id = s.id and p2.lead_id = a.lead_id)) as answered,
             (select count(distinct q.lead_id) from qual q where q.seller_id = s.id) as qualified,
             (select count(distinct p.lead_id) from pulled p join fu on fu.lead_id = p.lead_id where p.seller_id = s.id) as fu,
             (select count(*) from mt where mt.seller_id = s.id) as meetings,
             (select count(*) from mt where mt.seller_id = s.id and coalesce(mt.held, false)) as held,
             (select count(*) from sa where sa.seller_id = s.id) as sales,
             (select count(*) from att a where a.seller_id = s.id) as calls
        from scope s
    )
    select jsonb_build_object(
      'sellers', coalesce((select jsonb_agg(to_jsonb(per) order by per.leads desc, per.seller_id) from per), '[]'::jsonb),
      'total', jsonb_build_object(
        'batches',  (select count(*) from b),
        'leads',    (select count(distinct lead_id) from pulled),
        'answered', (select count(*) from (select distinct p.lead_id from pulled p join att a on a.lead_id = p.lead_id
                                            where a.outcome is not null and a.outcome <> 'no_answer') x),
        'qualified',(select count(distinct lead_id) from qual),
        'fu',       (select count(distinct p.lead_id) from pulled p join fu on fu.lead_id = p.lead_id),
        'meetings', (select count(*) from mt),
        'held',     (select count(*) from mt where coalesce(held, false)),
        'sales',    (select count(*) from sa),
        'calls',    (select count(*) from att)
      )
    ) into v_out;

  /* O-KPI-05.R2: the general pool's size and each seller's open-batch lead count, for one
     team. args.team is the team lead's profile id; without it the caller's own team. The
     pool is the leads nobody owns, which is the number the team screen prints beside the
     per-seller rows. */
  elsif p_key = 'tl_state' then
    with t as (
      select p.id from public.profiles p
       where (v_team is null and (p.team_lead_id = v_uid or p.id = v_uid))
          or (v_team is not null and (p.team_lead_id = v_team or p.id = v_team))
    ), openb as (
      select b.seller_id, count(*) as n
        from public.batches b
        join public.batch_leads bl on bl.batch_id = b.id
       where b.status = 'open' and b.closed_at is null and bl.closed_at is null
       group by b.seller_id
    )
    select jsonb_build_object(
      'team', coalesce((select jsonb_agg(t.id order by t.id) from t), '[]'::jsonb),
      'pool', (select count(*) from public.leads where owner_id is null),
      'open_by_seller', coalesce((select jsonb_agg(jsonb_build_object('seller_id', t.id, 'open', coalesce(o.n, 0)) order by t.id)
                                    from t left join openb o on o.seller_id = t.id), '[]'::jsonb)
    ) into v_out;

  /* O-PIPE-05.R4: a campaign's report - the leads in it, how many were handed out, how many
     are left, the attempts, the answers, the interested leads, the meetings and the sales.
     The definitions are the ones crm_campaign_report states (source_campaign_id, voided
     attempts out, «مردش» not an answer); this branch counts them here so the case compares
     the screen to an independent count and a disagreement is visible either way. */
  elsif p_key = 'campaign_report' then
    if v_label is null then raise exception 'campaign_report needs args.list'; end if;
    select jsonb_build_object(
      'label_id', v_label,
      'leads',      (select count(*) from public.leads l where l.source_campaign_id = v_label),
      'handed_out', (select count(*) from public.leads l where l.source_campaign_id = v_label and l.owner_id is not null),
      'left',       (select count(*) from public.leads l where l.source_campaign_id = v_label and l.owner_id is null),
      'calls',      (select count(*) from public.attempts a join public.leads l on l.id = a.lead_id
                      where l.source_campaign_id = v_label and a.voided_at is null),
      'answered',   (select count(distinct a.lead_id) from public.attempts a join public.leads l on l.id = a.lead_id
                      where l.source_campaign_id = v_label and a.voided_at is null and a.outcome <> 'no_answer'),
      'interested', (select count(distinct a.lead_id) from public.attempts a join public.leads l on l.id = a.lead_id
                      where l.source_campaign_id = v_label and a.voided_at is null
                        and a.outcome in ('interested', 'meeting_set', 'future_potential')),
      'meetings',   (select count(*) from public.meetings m join public.leads l on l.id = m.lead_id
                      where l.source_campaign_id = v_label),
      'held',       (select count(*) from public.meetings m join public.leads l on l.id = m.lead_id
                      where l.source_campaign_id = v_label and coalesce(m.held, false)),
      'sales',      (select count(*) from public.sales s join public.leads l on l.id = s.lead_id
                      where l.source_campaign_id = v_label and s.voided_at is null)
    ) into v_out;

  /* O-PIPE-07.R1: the leads a team lead may read on the pipeline screens - their own and
     their team's, by owner - with the contact, the result, the latest note, the attempt
     count, the callback and the meetings the case compares row by row. */
  elsif p_key = 'team_leads' then
    v_team := coalesce(v_team, v_uid);
    select coalesce(jsonb_agg(jsonb_build_object(
             'id', x.id, 'phone', x.phone_e164, 'status', coalesce(x.status_code, 'new'),
             'note', x.note, 'attempts', x.attempts, 'callback_at', x.callback_at,
             'meetings', x.meetings) order by x.entered_at desc, x.id), '[]'::jsonb) into v_out
      from (
        select l.id, l.phone_e164, l.entered_at, s.status_code, s.callback_at,
               (select count(*) from public.attempts a where a.lead_id = l.id and a.voided_at is null) as attempts,
               (select count(*) from public.meetings m where m.lead_id = l.id) as meetings,
               (select a.note from public.attempts a
                 where a.lead_id = l.id and a.voided_at is null and a.note is not null
                 order by a.attempted_at desc, a.id desc limit 1) as note
          from public.leads l
          left join public.lead_state s on s.lead_id = l.id
         where l.owner_id = v_team
            or l.owner_id in (select p.id from public.profiles p where p.team_lead_id = v_team)
      ) x;

  /* S-CAL-01.R2: the bounds the calendar asks for - the visible month on Cairo days, first
     day 00:00 to last day 23:59:59.999, which is the range the screen's own calRange builds
     from the browser's month. args.month is YYYY-MM; without it, this month. */
  elsif p_key = 'cal_range' then
    v_bstart := ((v_month || '-01')::date)::timestamp at time zone 'Africa/Cairo';
    v_bend   := (((v_month || '-01')::date + interval '1 month' - interval '1 second')::timestamp) at time zone 'Africa/Cairo';
    v_out := jsonb_build_object('month', v_month, 'start', v_bstart, 'end', v_bend);

  /* S-LEAD-13.R3: one lead's attempt history grouped by the batch it was pulled in, newest
     batch first, and the attempts that belong to no batch as their own group rather than
     mixed into the current one. */
  elsif p_key = 'attempts_by_batch' then
    if v_lead is null then raise exception 'attempts_by_batch needs args.lead_id'; end if;
    select coalesce(jsonb_agg(jsonb_build_object('batch_id', g.batch_id, 'opened_at', g.opened_at, 'attempts', g.ids)
                              order by g.opened_at desc nulls last, g.batch_id) , '[]'::jsonb) into v_out
      from (
        select a.batch_id, b.opened_at,
               jsonb_agg(a.id order by a.attempt_no, a.attempted_at, a.id) as ids
          from public.attempts a
          left join public.batches b on b.id = a.batch_id
         where a.lead_id = v_lead and a.voided_at is null
         group by a.batch_id, b.opened_at
      ) g;


  /* ---- 0280: two more keys, both for rows whose read-back named a sentence -------- */

  /* O-KPI-01.R3: the company figure is distinct leads (M6), never the sum of the team
     rows. Returned as the company number plus the team and seller rows, so a case can show
     that a lead held by sellers in two teams counts once in the company figure and once in
     each team's row. args.from/args.to bound the range the way kpi_seller does. */
  elsif p_key = 'distinct_leads' then
    with bounds as (
      select coalesce(nullif(p_args ->> 'from', '')::timestamptz, now() - interval '30 days') as f,
             coalesce(nullif(p_args ->> 'to', '')::timestamptz, now()) as t
    ), b as (
      select x.id, x.seller_id from public.batches x, bounds
       where x.opened_at >= bounds.f and x.opened_at < bounds.t
    ), pulled as (
      select distinct bl.lead_id, b.seller_id from b join public.batch_leads bl on bl.batch_id = b.id
    ), team as (
      select p.id as seller_id, p.team_lead_id from public.profiles p where p.team_lead_id is not null
    )
    select jsonb_build_object(
      'company', (select count(distinct lead_id) from pulled),
      'by_seller', coalesce((select jsonb_agg(jsonb_build_object('seller_id', s.seller_id, 'leads', s.n) order by s.seller_id)
                               from (select seller_id, count(distinct lead_id) as n from pulled group by seller_id) s), '[]'::jsonb),
      'by_team', coalesce((select jsonb_agg(jsonb_build_object('team_lead_id', t.team_lead_id, 'leads', t.n) order by t.team_lead_id)
                             from (select team.team_lead_id, count(distinct pulled.lead_id) as n
                                     from pulled join team on team.seller_id = pulled.seller_id
                                    group by team.team_lead_id) t), '[]'::jsonb)
    ) into v_out;

  /* O-IMPORT-05.R2: the intake report's counts and the per-hundred figures they produce,
     for one campaign or for the whole intake when args.list is empty. The rates are the
     counts over the leads times a hundred, which is the arithmetic the screen does - so a
     case can compare the two rather than read a sentence. */
  elsif p_key = 'intake_perf' then
    with scope as (
      select l.id, l.owner_id
        from public.leads l
       where (v_label is null or l.source_campaign_id = v_label)
    ), att as (
      select a.lead_id, a.outcome from public.attempts a join scope s on s.id = a.lead_id
       where a.voided_at is null
    ), mt as (
      select m.lead_id from public.meetings m join scope s on s.id = m.lead_id
    ), sa as (
      select s2.lead_id from public.sales s2 join scope s on s.id = s2.lead_id where s2.voided_at is null
    )
    select jsonb_build_object(
      'leads',      (select count(*) from scope),
      'answered',   (select count(distinct lead_id) from att where outcome is not null and outcome <> 'no_answer'),
      'interested', (select count(distinct lead_id) from att where outcome in ('interested', 'meeting_set', 'future_potential')),
      'meetings',   (select count(distinct lead_id) from mt),
      'sales',      (select count(distinct lead_id) from sa),
      'per_hundred', jsonb_build_object(
        'answered',   case when (select count(*) from scope) = 0 then 0
                           else round(100.0 * (select count(distinct lead_id) from att where outcome is not null and outcome <> 'no_answer') / (select count(*) from scope), 1) end,
        'interested', case when (select count(*) from scope) = 0 then 0
                           else round(100.0 * (select count(distinct lead_id) from att where outcome in ('interested', 'meeting_set', 'future_potential')) / (select count(*) from scope), 1) end,
        'meetings',   case when (select count(*) from scope) = 0 then 0
                           else round(100.0 * (select count(distinct lead_id) from mt) / (select count(*) from scope), 1) end,
        'sales',      case when (select count(*) from scope) = 0 then 0
                           else round(100.0 * (select count(distinct lead_id) from sa) / (select count(*) from scope), 1) end
      )
    ) into v_out;


  /* 0287: the caller's own account. Three rows are about the phone and the email the person
     has stored, and the runner's table read carries no where clause - so it could only say
     the column exists, never what it holds. */
  elsif p_key = 'my_account' then
    select jsonb_build_object('id', p.id, 'phone_e164', p.phone_e164, 'email', p.email,
                              'username', p.username, 'role_code', p.role_code, 'active', p.active)
      into v_out
      from public.profiles p where p.id = v_uid;

  /* ---- 0286: the twenty-one read-backs G4's rows named ---------------------
     Each branch counts from the tables by the definition its item states, never by
     asking the screen what it printed. The choices are listed in the file header. */

  /* A-UI-01.R1: D8's box inventory, one row per field. A field claimed by two boxes is
     the duplicate the item forbids, and the case asserts this list is empty. The panel's
     layout lives in the markup (app.js pbox-*), so D8 is the only source for it - the one
     branch in this file whose definition is a document rather than a table. */
  elsif p_key = 'panel_field_dupes' then
    select coalesce(jsonb_agg(jsonb_build_object('field', f.field, 'boxes', f.boxes) order by f.field), '[]'::jsonb)
      into v_out
      from (
        select x.field, jsonb_agg(distinct x.box_id order by x.box_id) as boxes
          from (values
            ('lead_info', 'full_name'),   ('lead_info', 'phone'),        ('lead_info', 'source'),
            ('lead_info', 'freelancer'),  ('lead_info', 'logged_by'),    ('lead_info', 'labels'),
            ('lead_info', 'read_only'),
            ('result',    'result'),      ('result',    'dnd'),
            ('interest',  'budget_band'), ('interest',  'payment_type'), ('interest', 'down_payment'),
            ('interest',  'interest_type'), ('interest', 'area'),
            ('cil',       'cil_question'), ('cil',      'cil_mail_text'), ('cil', 'cil_photo'),
            ('cil',       'cil_sent'),
            ('when',      'next_call'),
            ('meeting',   'meeting_time'), ('meeting',  'meet_who'),     ('meeting', 'meet_what'),
            ('meeting',   'meet_outcome'),
            ('note',      'note'),
            ('history',   'attempts_by_batch')
          ) as x(box_id, field)
         group by x.field
        having count(distinct x.box_id) > 1
      ) f;

  /* O-ATT-01.R2: each seller's latest punch. A punch is a check-in or a check-out; the
     latest of the two is the movement the last-movement list shows. The period is the
     screen's own range control: args.day for one day, args.range 1, 7 or 30, today by
     default, on Cairo days. */
  elsif p_key = 'last_punch' then
    if nullif(p_args ->> 'day', '') is not null then
      v_from := (p_args ->> 'day')::date;
      v_to   := v_from;
    else
      v_preset := coalesce(nullif(p_args ->> 'range', ''), '1');
      if v_preset = '7' then
        v_from := (now() at time zone 'Africa/Cairo')::date - 6;
      elsif v_preset = '30' then
        v_from := (now() at time zone 'Africa/Cairo')::date - 29;
      else
        v_from := (now() at time zone 'Africa/Cairo')::date;
      end if;
      v_to := (now() at time zone 'Africa/Cairo')::date;
    end if;
    select coalesce(jsonb_agg(jsonb_build_object(
             'seller_id', t.profile_id, 'kind', t.kind, 'at', t.at, 'work_day', t.work_day)
             order by t.at desc), '[]'::jsonb) into v_out
      from (
        select distinct on (a.profile_id) a.profile_id, c.kind, c.at, a.work_day
          from public.attendance a
          cross join lateral (values ('in', a.check_in_at), ('out', a.check_out_at)) as c(kind, at)
         where c.at is not null
           and a.work_day >= v_from and a.work_day <= v_to
           and (v_seller is null or a.profile_id = v_seller)
         order by a.profile_id, c.at desc
      ) t;

  /* O-DATA-01.R1: the data table's result set and its true count, from the filters the case
     names in args.filters (or at the top of args). Dates select on the Cairo day each filter
     names, never on the moment the screen loaded. */
  elsif p_key = 'data_query' then
    v_f := coalesce(p_args -> 'filters', p_args);
    if jsonb_typeof(v_f) is distinct from 'object' then v_f := '{}'::jsonb; end if;
    if v_role in ('owner', 'head_of_sales') then
      v_scope := null;
    elsif v_role = 'team_lead' then
      v_scope := coalesce((select array_agg(x.id) from public.profiles x
                            where x.role_code = 'seller'
                              and coalesce(x.team_lead_id, x.id) =
                                  coalesce((select p.team_lead_id from public.profiles p where p.id = v_uid), v_uid)),
                          '{}'::uuid[]) || array[v_uid];
    else
      v_scope := array[v_uid];
    end if;
    if v_team is not null then
      v_scope := array[v_team] || coalesce((select array_agg(x.id) from public.profiles x
                                             where x.role_code = 'seller'
                                               and coalesce(x.team_lead_id, x.id) = v_team), '{}'::uuid[]);
    end if;
    v_seller_t := nullif(v_f ->> 'seller', '');
    v_labels := null;
    if jsonb_typeof(v_f -> 'labels') = 'array' then
      select array_agg(e.value::uuid) into v_labels from jsonb_array_elements_text(v_f -> 'labels') as e(value);
    elsif nullif(v_f ->> 'label', '') is not null then
      v_labels := array[(v_f ->> 'label')::uuid];
    end if;
    v_q := nullif(btrim(coalesce(v_f ->> 'q', '')), '');
    v_from := nullif(v_f ->> 'from', '')::date;
    v_to   := nullif(v_f ->> 'to', '')::date;
    select jsonb_build_object(
             'count', count(*),
             'ids', coalesce(jsonb_agg(l.id order by l.entered_at desc, l.id), '[]'::jsonb))
      into v_out
      from public.leads l
      left join public.lead_state s on s.lead_id = l.id
     where (v_scope is null or l.owner_id = any (v_scope))
       and (v_seller_t is null or v_seller_t = 'all'
            or (v_seller_t = 'none' and l.owner_id is null)
            or l.owner_id = nullif(v_seller_t, 'none')::uuid)
       and (nullif(v_f ->> 'status', '') is null or v_f ->> 'status' = 'all'
            or coalesce(s.status_code, 'new') = v_f ->> 'status')
       and (nullif(v_f ->> 'project', '') is null or v_f ->> 'project' = 'all'
            or l.project = v_f ->> 'project')
       and (nullif(v_f ->> 'budget', '') is null or v_f ->> 'budget' = 'all'
            or s.budget_band = v_f ->> 'budget')
       and (nullif(v_f ->> 'pay', '') is null or v_f ->> 'pay' = 'all'
            or s.payment_type = v_f ->> 'pay')
       and (nullif(v_f ->> 'dnd', '') is null or v_f ->> 'dnd' = 'all'
            or (v_f ->> 'dnd' = 'yes' and coalesce(l.is_dnc, false))
            or (v_f ->> 'dnd' = 'no' and not coalesce(l.is_dnc, false)))
       and (nullif(v_f ->> 'touched', '') is null or v_f ->> 'touched' = 'all'
            or (v_f ->> 'touched' = 'yes' and coalesce(l.attempt_count, 0) > 0)
            or (v_f ->> 'touched' = 'no' and coalesce(l.attempt_count, 0) = 0))
       and (v_labels is null or exists (select 1 from public.lead_labels ll
                                         where ll.lead_id = l.id and ll.label_id = any (v_labels)))
       and (nullif(v_f ->> 'list', '') is null or l.list_id = (v_f ->> 'list')::uuid)
       and (nullif(v_f ->> 'campaign', '') is null or l.source_campaign_id = (v_f ->> 'campaign')::uuid)
       and (nullif(v_f ->> 'source', '') is null or l.source_text = v_f ->> 'source')
       and (nullif(v_f ->> 'freelancer', '') is null or l.freelancer_id = (v_f ->> 'freelancer')::uuid)
       and (nullif(v_f ->> 'has_meeting', '') is null
            or ((v_f ->> 'has_meeting')::boolean
                and exists (select 1 from public.meetings m2 where m2.lead_id = l.id))
            or (not (v_f ->> 'has_meeting')::boolean
                and not exists (select 1 from public.meetings m2 where m2.lead_id = l.id)))
       and (v_from is null or l.entered_at >= (v_from::timestamp at time zone 'Africa/Cairo'))
       and (v_to is null or l.entered_at < ((v_to + 1)::timestamp at time zone 'Africa/Cairo'))
       and (v_q is null or l.full_name ilike '%' || v_q || '%' or l.phone_e164 ilike '%' || v_q || '%');

  /* O-DATA-03.R1: one page of the same set, in the column and direction the sort control
     names, with the tie broken on id so a page is reproducible. The page size is the table's
     own default, 50. */
  elsif p_key = 'data_page' then
    v_f := coalesce(p_args -> 'filters', p_args);
    if jsonb_typeof(v_f) is distinct from 'object' then v_f := '{}'::jsonb; end if;
    if v_role in ('owner', 'head_of_sales') then
      v_scope := null;
    elsif v_role = 'team_lead' then
      v_scope := coalesce((select array_agg(x.id) from public.profiles x
                            where x.role_code = 'seller'
                              and coalesce(x.team_lead_id, x.id) =
                                  coalesce((select p.team_lead_id from public.profiles p where p.id = v_uid), v_uid)),
                          '{}'::uuid[]) || array[v_uid];
    else
      v_scope := array[v_uid];
    end if;
    if v_team is not null then
      v_scope := array[v_team] || coalesce((select array_agg(x.id) from public.profiles x
                                             where x.role_code = 'seller'
                                               and coalesce(x.team_lead_id, x.id) = v_team), '{}'::uuid[]);
    end if;
    v_seller_t := nullif(v_f ->> 'seller', '');
    v_labels := null;
    if jsonb_typeof(v_f -> 'labels') = 'array' then
      select array_agg(e.value::uuid) into v_labels from jsonb_array_elements_text(v_f -> 'labels') as e(value);
    elsif nullif(v_f ->> 'label', '') is not null then
      v_labels := array[(v_f ->> 'label')::uuid];
    end if;
    v_q := nullif(btrim(coalesce(v_f ->> 'q', '')), '');
    v_from := nullif(v_f ->> 'from', '')::date;
    v_to   := nullif(v_f ->> 'to', '')::date;
    v_sort := case coalesce(nullif(p_args ->> 'sort', ''), 'entered_at')
                when 'full_name'       then 'full_name'
                when 'phone_e164'      then 'phone_e164'
                when 'last_attempt_at' then 'last_attempt_at'
                when 'attempt_count'   then 'attempt_count'
                when 'pull_count'      then 'pull_count'
                else 'entered_at' end;
    v_dir := case when lower(coalesce(nullif(p_args ->> 'dir', ''), 'desc')) = 'asc' then 'asc' else 'desc' end;
    v_page_no := greatest(0, coalesce(nullif(p_args ->> 'page', '')::integer, 0));
    v_page_size := greatest(1, least(coalesce(nullif(p_args ->> 'size', '')::integer, 50), 500));
    with f as (
      select l.id, l.entered_at, l.last_attempt_at, l.attempt_count, l.pull_count,
             l.full_name, l.phone_e164
        from public.leads l
        left join public.lead_state s on s.lead_id = l.id
       where (v_scope is null or l.owner_id = any (v_scope))
         and (v_seller_t is null or v_seller_t = 'all'
              or (v_seller_t = 'none' and l.owner_id is null)
              or l.owner_id = nullif(v_seller_t, 'none')::uuid)
         and (nullif(v_f ->> 'status', '') is null or v_f ->> 'status' = 'all'
              or coalesce(s.status_code, 'new') = v_f ->> 'status')
         and (nullif(v_f ->> 'project', '') is null or v_f ->> 'project' = 'all'
              or l.project = v_f ->> 'project')
         and (nullif(v_f ->> 'budget', '') is null or v_f ->> 'budget' = 'all'
              or s.budget_band = v_f ->> 'budget')
         and (nullif(v_f ->> 'pay', '') is null or v_f ->> 'pay' = 'all'
              or s.payment_type = v_f ->> 'pay')
         and (nullif(v_f ->> 'dnd', '') is null or v_f ->> 'dnd' = 'all'
              or (v_f ->> 'dnd' = 'yes' and coalesce(l.is_dnc, false))
              or (v_f ->> 'dnd' = 'no' and not coalesce(l.is_dnc, false)))
         and (nullif(v_f ->> 'touched', '') is null or v_f ->> 'touched' = 'all'
              or (v_f ->> 'touched' = 'yes' and coalesce(l.attempt_count, 0) > 0)
              or (v_f ->> 'touched' = 'no' and coalesce(l.attempt_count, 0) = 0))
         and (v_labels is null or exists (select 1 from public.lead_labels ll
                                           where ll.lead_id = l.id and ll.label_id = any (v_labels)))
         and (nullif(v_f ->> 'list', '') is null or l.list_id = (v_f ->> 'list')::uuid)
         and (nullif(v_f ->> 'campaign', '') is null or l.source_campaign_id = (v_f ->> 'campaign')::uuid)
         and (nullif(v_f ->> 'source', '') is null or l.source_text = v_f ->> 'source')
         and (nullif(v_f ->> 'freelancer', '') is null or l.freelancer_id = (v_f ->> 'freelancer')::uuid)
         and (nullif(v_f ->> 'has_meeting', '') is null
              or ((v_f ->> 'has_meeting')::boolean
                  and exists (select 1 from public.meetings m2 where m2.lead_id = l.id))
              or (not (v_f ->> 'has_meeting')::boolean
                  and not exists (select 1 from public.meetings m2 where m2.lead_id = l.id)))
         and (v_from is null or l.entered_at >= (v_from::timestamp at time zone 'Africa/Cairo'))
         and (v_to is null or l.entered_at < ((v_to + 1)::timestamp at time zone 'Africa/Cairo'))
         and (v_q is null or l.full_name ilike '%' || v_q || '%' or l.phone_e164 ilike '%' || v_q || '%')
    ), o as (
      select f.id,
             row_number() over (order by
               case when v_sort = 'entered_at'      and v_dir = 'asc'  then f.entered_at end asc  nulls last,
               case when v_sort = 'entered_at'      and v_dir = 'desc' then f.entered_at end desc nulls last,
               case when v_sort = 'last_attempt_at' and v_dir = 'asc'  then f.last_attempt_at end asc  nulls last,
               case when v_sort = 'last_attempt_at' and v_dir = 'desc' then f.last_attempt_at end desc nulls last,
               case when v_sort = 'attempt_count'   and v_dir = 'asc'  then f.attempt_count end asc  nulls last,
               case when v_sort = 'attempt_count'   and v_dir = 'desc' then f.attempt_count end desc nulls last,
               case when v_sort = 'pull_count'      and v_dir = 'asc'  then f.pull_count end asc  nulls last,
               case when v_sort = 'pull_count'      and v_dir = 'desc' then f.pull_count end desc nulls last,
               case when v_sort = 'full_name'       and v_dir = 'asc'  then f.full_name end asc  nulls last,
               case when v_sort = 'full_name'       and v_dir = 'desc' then f.full_name end desc nulls last,
               case when v_sort = 'phone_e164'      and v_dir = 'asc'  then f.phone_e164 end asc  nulls last,
               case when v_sort = 'phone_e164'      and v_dir = 'desc' then f.phone_e164 end desc nulls last,
               case when v_dir = 'asc'  then f.id end asc,
               case when v_dir = 'desc' then f.id end desc
             ) as rn
        from f
    )
    select jsonb_build_object(
             'total', (select count(*) from f),
             'page', v_page_no, 'size', v_page_size, 'sort', v_sort, 'dir', v_dir,
             'ids', coalesce((select jsonb_agg(o.id order by o.rn) from o
                               where o.rn > v_page_no * v_page_size
                                 and o.rn <= (v_page_no + 1) * v_page_size), '[]'::jsonb))
      into v_out;

  /* O-DATA-06.R1: the same table over one team's leads - the lead themselves plus the sellers
     whose team_lead_id is that lead, which is the membership my_team_lead_id and same_team use.
     args.team overrides the caller's own team; the filters, sort and page are the ones
     data_query and data_page take, because the item says the team lead's table is the same
     table with the same controls. */
  elsif p_key = 'team_leads_data' then
    v_f := coalesce(p_args -> 'filters', p_args);
    if jsonb_typeof(v_f) is distinct from 'object' then v_f := '{}'::jsonb; end if;
    v_team := coalesce(v_team, case when v_role = 'team_lead' then v_uid end);
    v_scope := coalesce((select array_agg(x.id) from public.profiles x
                          where x.role_code = 'seller'
                            and coalesce(x.team_lead_id, x.id) = v_team), '{}'::uuid[])
               || case when v_team is not null then array[v_team] else '{}'::uuid[] end;
    v_seller_t := nullif(v_f ->> 'seller', '');
    v_labels := null;
    if jsonb_typeof(v_f -> 'labels') = 'array' then
      select array_agg(e.value::uuid) into v_labels from jsonb_array_elements_text(v_f -> 'labels') as e(value);
    elsif nullif(v_f ->> 'label', '') is not null then
      v_labels := array[(v_f ->> 'label')::uuid];
    end if;
    v_q := nullif(btrim(coalesce(v_f ->> 'q', '')), '');
    v_from := nullif(v_f ->> 'from', '')::date;
    v_to   := nullif(v_f ->> 'to', '')::date;
    v_sort := case coalesce(nullif(p_args ->> 'sort', ''), 'entered_at')
                when 'full_name'       then 'full_name'
                when 'last_attempt_at' then 'last_attempt_at'
                when 'attempt_count'   then 'attempt_count'
                else 'entered_at' end;
    v_dir := case when lower(coalesce(nullif(p_args ->> 'dir', ''), 'desc')) = 'asc' then 'asc' else 'desc' end;
    v_page_no := greatest(0, coalesce(nullif(p_args ->> 'page', '')::integer, 0));
    v_page_size := greatest(1, least(coalesce(nullif(p_args ->> 'size', '')::integer, 50), 500));
    with f as (
      select l.id, l.entered_at, l.last_attempt_at, l.attempt_count, l.full_name
        from public.leads l
        left join public.lead_state s on s.lead_id = l.id
       where l.owner_id = any (v_scope)
         and (v_seller_t is null or v_seller_t = 'all' or l.owner_id = nullif(v_seller_t, 'none')::uuid)
         and (nullif(v_f ->> 'status', '') is null or v_f ->> 'status' = 'all'
              or coalesce(s.status_code, 'new') = v_f ->> 'status')
         and (nullif(v_f ->> 'project', '') is null or v_f ->> 'project' = 'all'
              or l.project = v_f ->> 'project')
         and (nullif(v_f ->> 'dnd', '') is null or v_f ->> 'dnd' = 'all'
              or (v_f ->> 'dnd' = 'yes' and coalesce(l.is_dnc, false))
              or (v_f ->> 'dnd' = 'no' and not coalesce(l.is_dnc, false)))
         and (v_labels is null or exists (select 1 from public.lead_labels ll
                                           where ll.lead_id = l.id and ll.label_id = any (v_labels)))
         and (v_from is null or l.entered_at >= (v_from::timestamp at time zone 'Africa/Cairo'))
         and (v_to is null or l.entered_at < ((v_to + 1)::timestamp at time zone 'Africa/Cairo'))
         and (v_q is null or l.full_name ilike '%' || v_q || '%' or l.phone_e164 ilike '%' || v_q || '%')
    ), o as (
      select f.id,
             row_number() over (order by
               case when v_sort = 'entered_at'      and v_dir = 'asc'  then f.entered_at end asc  nulls last,
               case when v_sort = 'entered_at'      and v_dir = 'desc' then f.entered_at end desc nulls last,
               case when v_sort = 'last_attempt_at' and v_dir = 'asc'  then f.last_attempt_at end asc  nulls last,
               case when v_sort = 'last_attempt_at' and v_dir = 'desc' then f.last_attempt_at end desc nulls last,
               case when v_sort = 'attempt_count'   and v_dir = 'asc'  then f.attempt_count end asc  nulls last,
               case when v_sort = 'attempt_count'   and v_dir = 'desc' then f.attempt_count end desc nulls last,
               case when v_sort = 'full_name'       and v_dir = 'asc'  then f.full_name end asc  nulls last,
               case when v_sort = 'full_name'       and v_dir = 'desc' then f.full_name end desc nulls last,
               case when v_dir = 'asc'  then f.id end asc,
               case when v_dir = 'desc' then f.id end desc
             ) as rn
        from f
    )
    select jsonb_build_object(
             'team', coalesce(to_jsonb(v_scope), '[]'::jsonb),
             'total', (select count(*) from f),
             'page', v_page_no, 'size', v_page_size, 'sort', v_sort, 'dir', v_dir,
             'ids', coalesce((select jsonb_agg(o.id order by o.rn) from o
                               where o.rn > v_page_no * v_page_size
                                 and o.rn <= (v_page_no + 1) * v_page_size), '[]'::jsonb))
      into v_out;

  /* O-DIST-01.R1: the unassigned leads, bucketed by the data list they came from, else their
     first campaign label, else «رجع من البول» for one that has been pulled before, else
     «إدخال يدوي». A lead still inside its cooling clock is in no bucket and is counted on its
     own line, so the buckets and that line account for every unassigned lead (LLD-032). */
  elsif p_key = 'dist_buckets' then
    with un as (
      select l.id, l.list_id, l.pull_count,
             (select min(lb.name)
                from public.lead_labels ll join public.labels lb on lb.id = ll.label_id
               where ll.lead_id = l.id and lb.kind = 'campaign') as camp
        from public.leads l
       where l.owner_id is null
         and not coalesce(l.is_test, false)
         and (l.pool_clock_at is null or l.pool_clock_at <= now())
    ), b as (
      select case when u.list_id is not null then 'list:' || u.list_id::text
                  when u.camp is not null      then 'camp:' || u.camp
                  when coalesce(u.pull_count, 0) > 0 then 'returned'
                  else 'manual' end as bucket
        from un u
    )
    select jsonb_build_object(
             'all', (select count(*) from un),
             'cooling', (select count(*) from public.leads l
                          where l.owner_id is null and not coalesce(l.is_test, false)
                            and l.pool_clock_at > now()),
             'buckets', coalesce((select jsonb_agg(jsonb_build_object('bucket', x.bucket, 'count', x.n)
                                                    order by x.n desc, x.bucket)
                                    from (select b.bucket, count(*) as n from b group by b.bucket) x), '[]'::jsonb))
      into v_out;

  /* O-DIST-05.R1: each seller's load as three separate figures - the leads they own, the
     batches still open for them, and the follow-ups whose time has passed. One number is
     exactly what the item forbids, so the three never arrive as a total. */
  elsif p_key = 'seller_load' then
    if v_seller is null and v_role not in ('owner', 'head_of_sales', 'team_lead') then
      v_seller := v_uid;
    end if;
    v_scope := case
                 when v_seller is not null then array[v_seller]
                 when v_role in ('owner', 'head_of_sales') then null
                 else coalesce((select array_agg(x.id) from public.profiles x
                                 where x.role_code = 'seller'
                                   and coalesce(x.team_lead_id, x.id) =
                                       coalesce((select p.team_lead_id from public.profiles p where p.id = v_uid), v_uid)),
                               '{}'::uuid[]) || array[v_uid]
               end;
    select jsonb_build_object(
             'sellers', coalesce(jsonb_agg(jsonb_build_object(
                'seller_id', t.id, 'owned', t.owned, 'open_batches', t.open_batches,
                'late_followups', t.late, 'cap', t.cap) order by t.full_name nulls last, t.id), '[]'::jsonb))
      into v_out
      from (
        select p.id, p.full_name,
               (select count(*) from public.leads l where l.owner_id = p.id) as owned,
               (select count(*) from public.batches b
                 where b.seller_id = p.id and b.status = 'open' and b.closed_at is null) as open_batches,
               (select count(*) from public.lead_state s join public.leads l on l.id = s.lead_id
                 where l.owner_id = p.id and s.callback_at is not null and s.callback_at < now()) as late,
               coalesce(p.load_cap, (select st.load_cap from public.settings st where st.id = 1)) as cap
          from public.profiles p
         where p.role_code not in ('owner', 'head_of_sales')
           and (v_scope is null or p.id = any (v_scope))
      ) t;
    if v_seller is not null and jsonb_array_length(v_out -> 'sellers') = 1 then
      v_out := v_out || (v_out -> 'sellers' -> 0);
    end if;

  /* O-KPI-03.R1: the funnel, one range, the six steps and the five rates between them, by
     crm_kpi_funnel's own definitions (0119): pulled is the leads added to a batch in the range
     plus the leads a distribution row handed out in it; answered is a lead with a non-voided
     attempt in the range that is not «مردش»; follow-up is lead_state at 'interested' whose
     callback falls in the range; meetings and held are meeting rows by their scheduled time;
     sales are the sales dated in the range and not voided. No rate is taken across two ranges. */
  elsif p_key = 'funnel' then
    v_preset := coalesce(nullif(p_args ->> 'range', ''), nullif(p_args ->> 'preset', ''), '7d');
    if v_preset in ('today', '1') then
      v_from := (now() at time zone 'Africa/Cairo')::date;
      v_to   := v_from;
    elsif v_preset in ('30', '30d') then
      v_from := (now() at time zone 'Africa/Cairo')::date - 29;
      v_to   := (now() at time zone 'Africa/Cairo')::date;
    elsif v_preset in ('7', '7d') then
      v_from := (now() at time zone 'Africa/Cairo')::date - 6;
      v_to   := (now() at time zone 'Africa/Cairo')::date;
    else
      v_from := coalesce(nullif(p_args ->> 'from', '')::date, (now() at time zone 'Africa/Cairo')::date);
      v_to   := coalesce(nullif(p_args ->> 'to', '')::date, v_from);
    end if;
    v_start := v_from::timestamp at time zone 'Africa/Cairo';
    v_end   := (v_to + 1)::timestamp at time zone 'Africa/Cairo';
    if v_role in ('owner', 'head_of_sales') then
      v_scope := null;
    elsif v_role = 'team_lead' then
      v_scope := coalesce((select array_agg(x.id) from public.profiles x
                            where x.role_code = 'seller'
                              and coalesce(x.team_lead_id, x.id) =
                                  coalesce((select p.team_lead_id from public.profiles p where p.id = v_uid), v_uid)),
                          '{}'::uuid[]) || array[v_uid];
    else
      v_scope := array[v_uid];
    end if;
    if v_seller is not null then v_scope := array[v_seller]; end if;
    if v_team is not null then
      v_scope := array[v_team] || coalesce((select array_agg(x.id) from public.profiles x
                                             where x.role_code = 'seller'
                                               and coalesce(x.team_lead_id, x.id) = v_team), '{}'::uuid[]);
    end if;
    with pulled as (
      select bl.lead_id, b.seller_id
        from public.batch_leads bl join public.batches b on b.id = bl.batch_id
       where bl.added_at >= v_start and bl.added_at < v_end
      union
      select l.id, (a.detail -> 'meta' ->> 'to')::uuid
        from public.audit_log a
        cross join lateral (
          select a.entity_id as lid where a.entity_id is not null
          union all
          select jsonb_array_elements_text(a.detail -> 'meta' -> 'leads')
        ) ids(lid)
        join public.leads l on l.id::text = ids.lid
       where a.action = 'distribution' and a.at >= v_start and a.at < v_end
    ), scoped as (
      select p.lead_id from pulled p where v_scope is null or p.seller_id = any (v_scope)
    ), ans as (
      select distinct a.lead_id from public.attempts a
       where a.attempted_at >= v_start and a.attempted_at < v_end
         and a.voided_at is null and a.outcome <> 'no_answer'
         and (v_scope is null or a.seller_id = any (v_scope))
    ), fu as (
      select distinct s.lead_id
        from public.lead_state s join public.leads l on l.id = s.lead_id
       where s.status_code = 'interested'
         and s.callback_at >= v_start and s.callback_at < v_end
         and (v_scope is null or l.owner_id = any (v_scope))
    ), mt as (
      select count(*) as n, count(*) filter (where coalesce(m.held, false)) as held
        from public.meetings m
       where m.scheduled_at >= v_start and m.scheduled_at < v_end
         and (v_scope is null or m.seller_id = any (v_scope))
    ), sa as (
      select count(*) as n from public.sales s
       where s.voided_at is null and s.sale_date >= v_from and s.sale_date <= v_to
         and (v_scope is null or s.closing_seller_id = any (v_scope))
    ), c as (
      select (select count(distinct p.lead_id) from scoped p) as pulled,
             (select count(*) from ans) as answered,
             (select count(*) from fu) as followup,
             (select mt.n from mt) as meeting,
             (select mt.held from mt) as held,
             (select sa.n from sa) as sale
    )
    select jsonb_build_object(
             'range', jsonb_build_object('from', v_from, 'to', v_to),
             'steps', jsonb_build_array(
               jsonb_build_object('key', 'pulled', 'count', c.pulled,
                                  'rate_from_previous', null, 'rate_from_pulled', 1),
               jsonb_build_object('key', 'answered', 'count', c.answered,
                                  'rate_from_previous', case when c.pulled > 0 then round(c.answered::numeric / c.pulled, 4) end,
                                  'rate_from_pulled',   case when c.pulled > 0 then round(c.answered::numeric / c.pulled, 4) end),
               jsonb_build_object('key', 'followup', 'count', c.followup,
                                  'rate_from_previous', case when c.answered > 0 then round(c.followup::numeric / c.answered, 4) end,
                                  'rate_from_pulled',   case when c.pulled > 0 then round(c.followup::numeric / c.pulled, 4) end),
               jsonb_build_object('key', 'meeting', 'count', c.meeting,
                                  'rate_from_previous', case when c.followup > 0 then round(c.meeting::numeric / c.followup, 4) end,
                                  'rate_from_pulled',   case when c.pulled > 0 then round(c.meeting::numeric / c.pulled, 4) end),
               jsonb_build_object('key', 'held', 'count', c.held,
                                  'rate_from_previous', case when c.meeting > 0 then round(c.held::numeric / c.meeting, 4) end,
                                  'rate_from_pulled',   case when c.pulled > 0 then round(c.held::numeric / c.pulled, 4) end),
               jsonb_build_object('key', 'sale', 'count', c.sale,
                                  'rate_from_previous', case when c.held > 0 then round(c.sale::numeric / c.held, 4) end,
                                  'rate_from_pulled',   case when c.pulled > 0 then round(c.sale::numeric / c.pulled, 4) end)))
      into v_out
      from c;

  /* O-KPI-03.R2: the result mix per seller in the period. One non-voided attempt in the range
     adds one to its seller's row for the outcome it recorded, which is crm_kpi_mix's rule and
     the item's own words ("the count of each result it recorded in the period"). */
  elsif p_key = 'result_mix' then
    v_preset := coalesce(nullif(p_args ->> 'range', ''), nullif(p_args ->> 'preset', ''), '7d');
    if v_preset in ('today', '1') then
      v_from := (now() at time zone 'Africa/Cairo')::date;
      v_to   := v_from;
    elsif v_preset in ('30', '30d') then
      v_from := (now() at time zone 'Africa/Cairo')::date - 29;
      v_to   := (now() at time zone 'Africa/Cairo')::date;
    elsif v_preset in ('7', '7d') then
      v_from := (now() at time zone 'Africa/Cairo')::date - 6;
      v_to   := (now() at time zone 'Africa/Cairo')::date;
    else
      v_from := coalesce(nullif(p_args ->> 'from', '')::date, (now() at time zone 'Africa/Cairo')::date);
      v_to   := coalesce(nullif(p_args ->> 'to', '')::date, v_from);
    end if;
    v_start := v_from::timestamp at time zone 'Africa/Cairo';
    v_end   := (v_to + 1)::timestamp at time zone 'Africa/Cairo';
    if v_role in ('owner', 'head_of_sales') then
      v_scope := null;
    elsif v_role = 'team_lead' then
      v_scope := coalesce((select array_agg(x.id) from public.profiles x
                            where x.role_code = 'seller'
                              and coalesce(x.team_lead_id, x.id) =
                                  coalesce((select p.team_lead_id from public.profiles p where p.id = v_uid), v_uid)),
                          '{}'::uuid[]) || array[v_uid];
    else
      v_scope := array[v_uid];
    end if;
    if v_seller is not null then v_scope := array[v_seller]; end if;
    select jsonb_build_object(
             'range', jsonb_build_object('from', v_from, 'to', v_to),
             'rows', coalesce(jsonb_agg(jsonb_build_object(
                'seller_id', t.seller_id, 'status_code', t.outcome,
                'name_ar', t.name_ar, 'count', t.n) order by t.sort, t.outcome), '[]'::jsonb))
      into v_out
      from (
        select a.seller_id, a.outcome, coalesce(ls.name_ar, a.outcome) as name_ar,
               coalesce(ls.sort, 100) as sort, count(*) as n
          from public.attempts a
          left join public.lead_status ls on ls.code = a.outcome
         where a.attempted_at >= v_start and a.attempted_at < v_end
           and a.voided_at is null
           and (v_scope is null or a.seller_id = any (v_scope))
         group by a.seller_id, a.outcome, ls.name_ar, ls.sort
      ) t;

  /* O-KPI-06.R1: each target for the month with its actual and the share met, the share being
     actual over target as a percentage - 32 meetings against a target of 40 is 80%. The actuals
     are M1 calls, M4 qualified, M5 meetings and held, M8 sales, and units and revenue from the
     same sale rows; a seller target reads that seller, a company target reads everybody. */
  elsif p_key = 'target_actual' then
    v_month := coalesce(nullif(p_args ->> 'month', ''), to_char(now() at time zone 'Africa/Cairo', 'YYYY-MM'));
    v_from := (substr(v_month, 1, 7) || '-01')::date;
    v_to   := (v_from + interval '1 month')::date;
    v_start := v_from::timestamp at time zone 'Africa/Cairo';
    v_end   := v_to::timestamp at time zone 'Africa/Cairo';
    if v_role in ('owner', 'head_of_sales') then
      v_scope := null;
    elsif v_role = 'team_lead' then
      v_scope := coalesce((select array_agg(x.id) from public.profiles x
                            where x.role_code = 'seller'
                              and coalesce(x.team_lead_id, x.id) =
                                  coalesce((select p.team_lead_id from public.profiles p where p.id = v_uid), v_uid)),
                          '{}'::uuid[]) || array[v_uid];
    else
      v_scope := array[v_uid];
    end if;
    if v_seller is not null then v_scope := array[v_seller]; end if;
    with tgt as (
      select t.scope, t.seller_id, t.metric, t.target_value
        from public.targets t
       where t.period_month = v_from
         and (v_scope is null or t.scope = 'company' or t.seller_id = any (v_scope))
    ), att as (
      select a.seller_id, count(*) as n
        from public.attempts a
       where a.attempted_at >= v_start and a.attempted_at < v_end and a.voided_at is null
       group by a.seller_id
    ), qq as (
      select e.actor_id as seller_id, count(distinct e.lead_id) as n
        from public.lead_events e
       where e.at >= v_start and e.at < v_end
         and e.to_value in ('interested', 'meeting_set', 'future_potential')
       group by e.actor_id
    ), mt as (
      select m.seller_id, count(*) as n, count(*) filter (where coalesce(m.held, false)) as held
        from public.meetings m
       where m.scheduled_at >= v_start and m.scheduled_at < v_end
       group by m.seller_id
    ), sl as (
      select s.closing_seller_id as seller_id, count(*) as n,
             count(*) filter (where s.unit_id is not null) as units,
             sum(s.amount) as revenue
        from public.sales s
       where s.voided_at is null and s.sale_date >= v_from and s.sale_date < v_to
       group by s.closing_seller_id
    ), seller_act as (
      select 'seller'::text as scope, x.seller_id, x.metric, x.actual
        from (
          select att.seller_id, 'calls'::text as metric, att.n::numeric as actual from att
          union all select qq.seller_id, 'qualified', qq.n::numeric from qq
          union all select mt.seller_id, 'meetings', mt.n::numeric from mt
          union all select mt.seller_id, 'held', mt.held::numeric from mt
          union all select sl.seller_id, 'sales', sl.n::numeric from sl
          union all select sl.seller_id, 'units', sl.units::numeric from sl
          union all select sl.seller_id, 'revenue', sl.revenue from sl
        ) x
    ), company_act as (
      select 'company'::text as scope, null::uuid as seller_id, m.metric, m.actual
        from (
          select 'calls'::text as metric, (select coalesce(sum(att.n), 0) from att)::numeric as actual
          union all select 'qualified', (select count(distinct e.lead_id) from public.lead_events e
                                          where e.at >= v_start and e.at < v_end
                                            and e.to_value in ('interested', 'meeting_set', 'future_potential'))::numeric
          union all select 'meetings', (select count(*) from public.meetings m2
                                         where m2.scheduled_at >= v_start and m2.scheduled_at < v_end)::numeric
          union all select 'held', (select count(*) from public.meetings m2
                                     where m2.scheduled_at >= v_start and m2.scheduled_at < v_end
                                       and coalesce(m2.held, false))::numeric
          union all select 'sales', (select count(*) from public.sales s2
                                      where s2.voided_at is null and s2.sale_date >= v_from and s2.sale_date < v_to)::numeric
          union all select 'units', (select count(*) from public.sales s2
                                      where s2.voided_at is null and s2.sale_date >= v_from and s2.sale_date < v_to
                                        and s2.unit_id is not null)::numeric
          union all select 'revenue', (select coalesce(sum(s2.amount), 0) from public.sales s2
                                        where s2.voided_at is null and s2.sale_date >= v_from and s2.sale_date < v_to)::numeric
        ) m
    ), allact as (
      select * from seller_act union all select * from company_act
    )
    select jsonb_build_object(
             'month', to_char(v_from, 'YYYY-MM'),
             'rows', coalesce(jsonb_agg(jsonb_build_object(
                'scope', tgt.scope, 'seller_id', tgt.seller_id, 'metric', tgt.metric,
                'target', tgt.target_value, 'actual', coalesce(a.actual, 0),
                'share', case when tgt.target_value > 0
                              then round(coalesce(a.actual, 0) * 100 / tgt.target_value, 1) end)
                order by tgt.scope, tgt.seller_id nulls first, tgt.metric), '[]'::jsonb))
      into v_out
      from tgt
      left join allact a
        on a.scope = tgt.scope
       and a.seller_id is not distinct from tgt.seller_id
       and a.metric = tgt.metric;

  /* O-OVER-01.R1: the pool count, this week's calls, the qualified count and this week's
     meetings, each on its own definition - M1 for calls, M4 for qualified, M5 for meetings -
     and the open batches and owned leads as two separate figures. The week is the 168 hours
     before now, which is the screen's own seven-day window; args.week or args.from/args.to
     take a Cairo-day range instead. */
  elsif p_key = 'overview' then
    v_preset := nullif(coalesce(p_args ->> 'week', ''), '');
    if v_preset is null and nullif(p_args ->> 'from', '') is null then
      v_start := now() - interval '168 hours';
      v_end   := now();
      v_from  := (now() at time zone 'Africa/Cairo')::date - 6;
      v_to    := (now() at time zone 'Africa/Cairo')::date;
    else
      v_preset := coalesce(v_preset, '7d');
      if v_preset in ('today', '1') then
        v_from := (now() at time zone 'Africa/Cairo')::date;
        v_to   := v_from;
      elsif v_preset in ('30', '30d') then
        v_from := (now() at time zone 'Africa/Cairo')::date - 29;
        v_to   := (now() at time zone 'Africa/Cairo')::date;
      else
        v_from := coalesce(nullif(p_args ->> 'from', '')::date, (now() at time zone 'Africa/Cairo')::date - 6);
        v_to   := coalesce(nullif(p_args ->> 'to', '')::date, (now() at time zone 'Africa/Cairo')::date);
      end if;
      v_start := v_from::timestamp at time zone 'Africa/Cairo';
      v_end   := (v_to + 1)::timestamp at time zone 'Africa/Cairo';
    end if;
    if v_role in ('owner', 'head_of_sales') then
      v_scope := null;
    elsif v_role = 'team_lead' then
      v_scope := coalesce((select array_agg(x.id) from public.profiles x
                            where x.role_code = 'seller'
                              and coalesce(x.team_lead_id, x.id) =
                                  coalesce((select p.team_lead_id from public.profiles p where p.id = v_uid), v_uid)),
                          '{}'::uuid[]) || array[v_uid];
    else
      v_scope := array[v_uid];
    end if;
    if v_seller is not null then v_scope := array[v_seller]; end if;
    select jsonb_build_object(
             'week', jsonb_build_object('from', v_start, 'to', v_end),
             'pool', (select count(*) from public.leads l
                       where l.owner_id is null
                         and not coalesce(l.is_dnc, false) and not coalesce(l.is_test, false)),
             'calls', (select count(*) from public.attempts a
                        where a.attempted_at >= v_start and a.attempted_at < v_end
                          and a.voided_at is null
                          and (v_scope is null or a.seller_id = any (v_scope))),
             'qualified', (select count(distinct e.lead_id) from public.lead_events e
                            where e.at >= v_start and e.at < v_end
                              and e.to_value in ('interested', 'meeting_set', 'future_potential')
                              and (v_scope is null or e.actor_id = any (v_scope))),
             'meetings', (select count(*) from public.meetings m
                           where m.scheduled_at >= v_start and m.scheduled_at < v_end
                             and (v_scope is null or m.seller_id = any (v_scope))),
             'open_batches', (select count(*) from public.batches b
                               where b.closed_at is null
                                 and (v_scope is null or b.seller_id = any (v_scope))),
             'owned', (select count(*) from public.leads l
                        where l.owner_id is not null
                          and (v_scope is null or l.owner_id = any (v_scope))))
      into v_out;

  /* O-OVER-01.R4: how long the general pool has waited, counted on the leads' own dates - the
     pool-entered date, falling back to the date the lead entered - never on when the screen
     loaded; and how many were never pulled or never called (M1: a voided attempt is not a
     call). The pool is the unowned leads that are not blocked, as the pool_count branch reads
     it. */
  elsif p_key = 'pool_age' then
    select jsonb_build_object(
             'count', (select count(*) from public.leads l
                        where l.owner_id is null
                          and not coalesce(l.is_dnc, false) and not coalesce(l.is_test, false)),
             'oldest_days', coalesce((select round(max(extract(epoch from (now() - coalesce(l.pool_entered_at, l.entered_at))) / 86400)::numeric, 1)
                                        from public.leads l
                                       where l.owner_id is null
                                         and not coalesce(l.is_dnc, false) and not coalesce(l.is_test, false)), 0),
             'never_pulled', (select count(*) from public.leads l
                               where l.owner_id is null
                                 and not coalesce(l.is_dnc, false) and not coalesce(l.is_test, false)
                                 and coalesce(l.pull_count, 0) = 0),
             'never_called', (select count(*) from public.leads l
                               where l.owner_id is null
                                 and not coalesce(l.is_dnc, false) and not coalesce(l.is_test, false)
                                 and not exists (select 1 from public.attempts a
                                                  where a.lead_id = l.id and a.voided_at is null)),
             'pool_alert_days', (select st.pool_alert_days from public.settings st where st.id = 1))
      into v_out;

  /* O-OVER-03.R1: the five cases that need a manager, each with its count, by crm_exceptions'
     definitions: late follow-ups at 'interested' with a passed callback; active sellers with no
     non-voided call since Cairo midnight; batches open longer than the owner's batch limit
     (settings.batch_age_alert_hours, not the cooling lock); meetings whose time passed unheld;
     and leads never pulled, which is the item's words without an age threshold. */
  elsif p_key = 'exceptions' then
    if v_role in ('owner', 'head_of_sales') then
      v_scope := null;
    elsif v_role = 'team_lead' then
      v_scope := coalesce((select array_agg(x.id) from public.profiles x
                            where x.role_code = 'seller'
                              and coalesce(x.team_lead_id, x.id) =
                                  coalesce((select p.team_lead_id from public.profiles p where p.id = v_uid), v_uid)),
                          '{}'::uuid[]) || array[v_uid];
    else
      v_scope := array[v_uid];
    end if;
    if v_seller is not null then v_scope := array[v_seller]; end if;
    select jsonb_build_object(
             'scope', case when v_scope is null then 'company' else 'scoped' end,
             'batch_limit_hours', (select coalesce(st.batch_age_alert_hours, 48) from public.settings st where st.id = 1),
             'cases', jsonb_build_array(
               jsonb_build_object('key', 'late_followups', 'count',
                 (select count(*) from public.lead_state s join public.leads l on l.id = s.lead_id
                   where s.status_code = 'interested' and s.callback_at is not null and s.callback_at < now()
                     and (v_scope is null or l.owner_id = any (v_scope)))),
               jsonb_build_object('key', 'no_calls_today', 'count',
                 (select count(*) from public.profiles p
                   where p.role_code = 'seller' and p.active and p.deleted_at is null
                     and (v_scope is null or p.id = any (v_scope))
                     and not exists (select 1 from public.attempts a
                                      where a.seller_id = p.id and a.voided_at is null
                                        and a.attempted_at >= (((now() at time zone 'Africa/Cairo')::date)::timestamp
                                                               at time zone 'Africa/Cairo')))),
               jsonb_build_object('key', 'stale_batches', 'count',
                 (select count(*) from public.batches b
                   where b.status = 'open'
                     and b.opened_at < now() - make_interval(hours => coalesce(
                           (select st.batch_age_alert_hours from public.settings st where st.id = 1), 48))
                     and (v_scope is null or b.seller_id = any (v_scope)))),
               jsonb_build_object('key', 'unheld_past_meetings', 'count',
                 (select count(*) from public.meetings m
                   where m.scheduled_at < now() and not coalesce(m.held, false)
                     and (v_scope is null or m.seller_id = any (v_scope)))),
               jsonb_build_object('key', 'never_pulled', 'count',
                 (select count(*) from public.leads l
                   where l.owner_id is null and coalesce(l.pull_count, 0) = 0
                     and not coalesce(l.is_test, false)))))
      into v_out;

  /* S-CAL-01.R1: one day key per event on Cairo days, which is what the month grid dots. A
     meeting dots its scheduled time; a follow-up dots the callback of a lead at 'interested',
     which is the screen's own rule (app.js calLoad) and crm_kpi_funnel's. args.month is
     YYYY-MM; without it, this month. */
  elsif p_key = 'cal_month' then
    v_month := substr(coalesce(nullif(p_args ->> 'month', ''), to_char(now() at time zone 'Africa/Cairo', 'YYYY-MM')), 1, 7);
    v_bstart := ((v_month || '-01')::date)::timestamp at time zone 'Africa/Cairo';
    v_bend   := (((v_month || '-01')::date + interval '1 month')::timestamp) at time zone 'Africa/Cairo';
    if v_role in ('owner', 'head_of_sales') then
      v_scope := null;
    elsif v_role = 'team_lead' then
      v_scope := coalesce((select array_agg(x.id) from public.profiles x
                            where x.role_code = 'seller'
                              and coalesce(x.team_lead_id, x.id) =
                                  coalesce((select p.team_lead_id from public.profiles p where p.id = v_uid), v_uid)),
                          '{}'::uuid[]) || array[v_uid];
    else
      v_scope := array[v_uid];
    end if;
    if v_seller is not null then v_scope := array[v_seller]; end if;
    select jsonb_build_object(
             'month', v_month,
             'days', coalesce(jsonb_agg(jsonb_build_object(
                'day', t.day, 'meetings', t.meetings, 'followups', t.followups) order by t.day), '[]'::jsonb))
      into v_out
      from (
        select d.day,
               count(*) filter (where d.kind = 'meeting') as meetings,
               count(*) filter (where d.kind = 'follow')  as followups
          from (
            select ((m.scheduled_at at time zone 'Africa/Cairo')::date) as day, 'meeting'::text as kind
              from public.meetings m
             where m.scheduled_at >= v_bstart and m.scheduled_at < v_bend
               and (v_scope is null or m.seller_id = any (v_scope))
            union all
            select ((s.callback_at at time zone 'Africa/Cairo')::date) as day, 'follow'::text as kind
              from public.lead_state s join public.leads l on l.id = s.lead_id
             where s.status_code = 'interested'
               and s.callback_at >= v_bstart and s.callback_at < v_bend
               and (v_scope is null or l.owner_id = any (v_scope))
          ) d
         group by d.day
      ) t;

  /* S-LABEL-01.R2: the leads carrying each label - one row per lead_labels row, which is the
     count the label row prints and the one the delete confirmation names. */
  elsif p_key = 'label_lead_count' then
    if v_label is null then
      select coalesce(jsonb_object_agg(x.id::text, x.n), '{}'::jsonb) into v_out
        from (
          select lb.id, count(ll.lead_id) as n
            from public.labels lb
            left join public.lead_labels ll on ll.label_id = lb.id
           group by lb.id
        ) x;
    else
      select to_jsonb(count(*)) into v_out from public.lead_labels ll where ll.label_id = v_label;
    end if;

  /* S-NOTIF-03.R1: one role's switch list, read from the event catalogue (0223) and not from
     the app's constant. An audience of 'requester' is every role, because any user can raise a
     request; the owner also holds anything the head of sales holds, so the owner is never
     narrower. args.role is the role; without it, the caller's own. */
  elsif p_key = 'notif_events' then
    v_txt := coalesce(nullif(p_args ->> 'role', ''), nullif(v_role, ''), 'seller');
    select coalesce(jsonb_agg(e.event order by e.event), '[]'::jsonb) into v_out
      from public.notification_events e
     where e.active
       and (v_txt = any (e.audiences)
            or 'requester' = any (e.audiences)
            or (v_txt = 'owner' and 'head_of_sales' = any (e.audiences)));

  /* S-NOTIF-03.R3: for one event, who receives it, its priority and whether it needs an action,
     which are the catalogue's own three columns. args.event names it; without it, the whole
     catalogue. */
  elsif p_key = 'notif_meta' then
    v_event := nullif(p_args ->> 'event', '');
    if v_event is null then
      select coalesce(jsonb_agg(jsonb_build_object(
               'event', e.event, 'title_ar', e.title_ar, 'audiences', e.audiences,
               'priority', e.priority, 'needs_action', e.needs_action) order by e.event), '[]'::jsonb)
        into v_out
        from public.notification_events e
       where e.active;
    else
      select to_jsonb(x) into v_out
        from (select e.event, e.title_ar, e.audiences, e.priority, e.needs_action
                from public.notification_events e where e.event = v_event) x;
    end if;

  /* S-PIPE-07.R1: the rows a search leaves, on name, phone and project, case- and
     space-insensitive, over the leads the caller can see. A query of two digits or more also
     matches on the digits alone, which is how the screen's search matches a phone typed with
     spaces or a country code. */
  elsif p_key = 'list_filter' then
    v_q := nullif(btrim(coalesce(p_args ->> 'q', '')), '');
    v_txt := regexp_replace(lower(coalesce(v_q, '')), '\s+', '', 'g');
    if v_role in ('owner', 'head_of_sales') then
      v_scope := null;
    elsif v_role = 'team_lead' then
      v_scope := coalesce((select array_agg(x.id) from public.profiles x
                            where x.role_code = 'seller'
                              and coalesce(x.team_lead_id, x.id) =
                                  coalesce((select p.team_lead_id from public.profiles p where p.id = v_uid), v_uid)),
                          '{}'::uuid[]) || array[v_uid];
    else
      v_scope := array[v_uid];
    end if;
    select jsonb_build_object(
             'q', v_q, 'count', count(*),
             'ids', coalesce(jsonb_agg(l.id order by l.entered_at desc, l.id), '[]'::jsonb))
      into v_out
      from public.leads l
     where (v_scope is null or l.owner_id = any (v_scope))
       and (v_q is null
            or regexp_replace(lower(coalesce(l.full_name, '')), '\s+', '', 'g') like '%' || v_txt || '%'
            or regexp_replace(lower(coalesce(l.phone_e164, '')), '\s+', '', 'g') like '%' || v_txt || '%'
            or regexp_replace(lower(coalesce(l.project, '')), '\s+', '', 'g') like '%' || v_txt || '%'
            or (length(regexp_replace(v_q, '[^0-9]', '', 'g')) >= 2
                and regexp_replace(coalesce(l.phone_e164, ''), '[^0-9]', '', 'g')
                    like '%' || regexp_replace(v_q, '[^0-9]', '', 'g') || '%'));

  /* S-PIPE-08.R2: the rows carrying each label, over the leads the caller can see, with the
     count of labelled rows beside it. An empty labels array is the list that shows no picker. */
  elsif p_key = 'list_by_label' then
    if v_role in ('owner', 'head_of_sales') then
      v_scope := null;
    elsif v_role = 'team_lead' then
      v_scope := coalesce((select array_agg(x.id) from public.profiles x
                            where x.role_code = 'seller'
                              and coalesce(x.team_lead_id, x.id) =
                                  coalesce((select p.team_lead_id from public.profiles p where p.id = v_uid), v_uid)),
                          '{}'::uuid[]) || array[v_uid];
    else
      v_scope := array[v_uid];
    end if;
    select jsonb_build_object(
             'labels', coalesce(jsonb_agg(jsonb_build_object(
                'label_id', t.label_id, 'name', t.name, 'ids', t.ids) order by t.name nulls last, t.label_id), '[]'::jsonb),
             'labelled', (select count(distinct ll.lead_id)
                            from public.lead_labels ll join public.leads l on l.id = ll.lead_id
                           where (v_scope is null or l.owner_id = any (v_scope))))
      into v_out
      from (
        select ll.label_id, min(lb.name) as name, jsonb_agg(ll.lead_id order by ll.lead_id) as ids
          from public.lead_labels ll
          join public.leads l on l.id = ll.lead_id
          left join public.labels lb on lb.id = ll.label_id
         where (v_scope is null or l.owner_id = any (v_scope))
           and (v_label is null or ll.label_id = v_label)
         group by ll.label_id
      ) t;

  /* S-REQ-01.R1: the three lists and their counts for one viewer. «طلباتي» is what they asked;
     «مستنية ردك» is what waits for them, by the request decision rule (the lister, or staff for
     a lister in their team or the whole company); «اللي اترد عليها» is the answered requests
     that concern them - theirs, theirs to list, or theirs to decide - and all of them for the
     company-wide pair. args.user names the viewer; without it, the caller. */
  elsif p_key = 'requests_by_bucket' then
    if coalesce(p_args ->> 'user', '') ~ '^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-' then
      v_user := (p_args ->> 'user')::uuid;
    else
      v_user := v_uid;
    end if;
    v_company := v_role in ('owner', 'head_of_sales');
    select jsonb_build_object(
             'user', v_user,
             'mine', (select count(*) from public.contact_requests r where r.requester_id = v_user),
             'waiting', (select count(*) from public.contact_requests r
                          where r.status = 'pending'
                            and (coalesce(r.lister_id, (select ru.created_by from public.resale_units ru where ru.id = r.unit_id)) = v_user
                                 or (v_role in ('team_lead', 'head_of_sales', 'owner')
                                     and (v_company
                                          or public.same_team(coalesce(r.lister_id,
                                               (select ru.created_by from public.resale_units ru where ru.id = r.unit_id))))))),
             'answered', (select count(*) from public.contact_requests r
                           where r.status <> 'pending'
                             and (v_company
                                  or r.requester_id = v_user
                                  or coalesce(r.lister_id, (select ru.created_by from public.resale_units ru where ru.id = r.unit_id)) = v_user
                                  or r.decided_by = v_user)),
             'ids', jsonb_build_object(
               'mine', coalesce((select jsonb_agg(r.id order by r.created_at desc)
                                  from public.contact_requests r where r.requester_id = v_user), '[]'::jsonb),
               'waiting', coalesce((select jsonb_agg(r.id order by r.created_at desc)
                                     from public.contact_requests r
                                    where r.status = 'pending'
                                      and (coalesce(r.lister_id, (select ru.created_by from public.resale_units ru where ru.id = r.unit_id)) = v_user
                                           or (v_role in ('team_lead', 'head_of_sales', 'owner')
                                               and (v_company
                                                    or public.same_team(coalesce(r.lister_id,
                                                         (select ru.created_by from public.resale_units ru where ru.id = r.unit_id))))))), '[]'::jsonb),
               'answered', coalesce((select jsonb_agg(r.id order by r.created_at desc)
                                      from public.contact_requests r
                                     where r.status <> 'pending'
                                       and (v_company
                                            or r.requester_id = v_user
                                            or coalesce(r.lister_id, (select ru.created_by from public.resale_units ru where ru.id = r.unit_id)) = v_user
                                            or r.decided_by = v_user)), '[]'::jsonb)))
      into v_out;

  /* S-TOOLS-01.R1: the four figures by the method the screen itself states - each year adds the
     payment to the running value and multiplies by that year's growth; year ROI is the growth;
     cumulative ROI is (value - paid) / paid; the average is the mean of the years. args.paid is
     paid in year one, args.rate the same growth every year, args.years the count; the screen's
     own defaults are 10,000,000, 10% and 3 years, which the item's accept line uses. */
  elsif p_key = 'roi' then
    declare
      v_paid  numeric := coalesce(nullif(p_args ->> 'paid', '')::numeric, 10000000);
      v_rate  numeric := coalesce(nullif(p_args ->> 'rate', '')::numeric, 10);
      v_years integer := greatest(1, least(coalesce(nullif(p_args ->> 'years', '')::integer, 3), 30));
      v_val   numeric := 0;
      v_base  numeric;
      v_sum   numeric := 0;
      v_i     integer := 0;
      v_yroi  numeric := 0;
      v_cum   numeric := 0;
      v_avg   numeric := 0;
      v_rows  jsonb := '[]'::jsonb;
    begin
      while v_i < v_years loop
        v_i   := v_i + 1;
        v_base := v_val + v_paid;
        v_val  := v_base * (1 + v_rate / 100);
        v_sum  := v_sum + v_paid;
        v_yroi := case when v_base > 0 then ((v_val / v_base) - 1) * 100 else 0 end;
        v_cum  := case when v_sum > 0 then ((v_val - v_sum) / v_sum) * 100 else 0 end;
        v_avg  := v_avg + v_yroi;
        v_rows := v_rows || jsonb_build_array(jsonb_build_object(
          'year', v_i, 'pay', v_paid, 'rate', v_rate, 'value', v_val, 'paid', v_sum,
          'profit', v_val - v_sum, 'year_roi', round(v_yroi, 4), 'cumulative_roi', round(v_cum, 4)));
      end loop;
      v_avg := v_avg / v_years;
      v_out := jsonb_build_object(
        'years', v_years, 'rate', v_rate, 'paid', v_sum,
        'year_value', v_val, 'profit', v_val - v_sum,
        'year_roi', round(v_yroi, 4), 'cumulative_roi', round(v_cum, 4),
        'average_yearly_roi', round(v_avg, 4), 'rows', v_rows);
    end;

  else
    raise exception 'unknown scalar %', p_key;
  end if;

  return v_out;
end $function$;

grant execute on function test.test_scalar(text, jsonb) to authenticated;
revoke execute on function test.test_scalar(text, jsonb) from public, anon;

commit;
