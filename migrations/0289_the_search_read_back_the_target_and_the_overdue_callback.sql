-- ============================================================================
-- 0289_the_search_read_back_the_target_and_the_overdue_callback.sql
-- Status: not applied.
-- What it does, three things:
--
--   1. test_scalar gains 'list_filter': {ids:[uuid], count:int} - the caller's own leads whose
--      name, phone or project contains q, which is what the seller list's search box narrows
--      the screen to. S-PIPE-07.R1's read-back named this key and the key did not exist, so the
--      case would have gone red on the oracle's reason and read as a product failure. The scope
--      is the caller's owned leads, not a tab: a tab's own membership is another row's rule, and
--      a search box that narrowed by something other than what was typed is the thing under test.
--
--   2. test.test_seed_kpi_target() / test.test_reset_kpi_target(): a company target for
--      meetings on the first of the current Cairo month, 40. O-KPI-06.R1 compares the screen's
--      figure to the target it was set, and a target nobody set proves nothing.
--
--   3. test.test_seed_overdue_callback() / test.test_reset_overdue_callback(uuid): a lead the
--      caller owns, status interested, callback two hours ago. O-OVER-03.R1 is about the
--      overdue list, which is empty on a clean account, and an empty list cannot say whether the
--      screen counts a callback that has passed.
--
--   Also settled here, because a key with an unstated period is a key whose answer changes with
--   the clock: 'last_punch' (the last movement per seller) takes the range control's own period.
--   Called with no argument it answers today; {days:1|7|30} answers that many days back, and
--   those three are the screen's own options. That reading is recorded here rather than left to
--   whoever reads the key next.
--
--   Every seed is idempotent (it removes its own marker first) and every reset refuses a row its
--   own seed did not make, so a dead slice leaves rows the next run replaces rather than rows a
--   reset can be pointed at by mistake.
-- Dependencies: 0082 (the guard, the grants), 0281 (the test_scalar body carried over),
--   0115 (targets), 0081 (leads, lead_state)
-- Reverse: re-run 0281's create-or-replace; drop function test.test_seed_kpi_target(),
--   test.test_reset_kpi_target(), test.test_seed_overdue_callback(),
--   test.test_reset_overdue_callback(uuid);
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
  elsif p_key = 'list_filter' then
    /* 0289: the seller list's search box. The caller's own leads whose name, phone or project
       holds what was typed; an empty box is the whole list, which is what it shows. */
    select jsonb_build_object('ids', coalesce(jsonb_agg(id order by updated_at desc), '[]'::jsonb),
                              'count', count(*))
      into v_out
      from public.leads
     where owner_id = v_uid
       and (coalesce(nullif(p_args ->> 'q', ''), '') = ''
            or coalesce(full_name, '') ilike '%' || (p_args ->> 'q') || '%'
            or coalesce(phone_raw, '') ilike '%' || (p_args ->> 'q') || '%'
            or coalesce(project, '') ilike '%' || (p_args ->> 'q') || '%');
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

  else
    raise exception 'unknown scalar %', p_key;
  end if;

  return v_out;
end $function$;

create or replace function test.test_seed_kpi_target()
returns jsonb
language plpgsql
security definer
set search_path = public, test
as $fn$
declare
  v_uid uuid := test._guard();
  v_month date := date_trunc('month', (now() at time zone 'Africa/Cairo'))::date;
begin
  delete from public.targets
   where scope = 'company' and seller_id is null and metric = 'meetings'
     and period_month = v_month and target_value = 40 and created_by = v_uid;

  insert into public.targets (scope, seller_id, period_month, metric, target_value, created_by)
  values ('company', null, v_month, 'meetings', 40, v_uid);

  return jsonb_build_object('period_month', to_char(v_month, 'YYYY-MM-DD'),
                            'metric', 'meetings', 'scope', 'company', 'target_value', 40);
end $fn$;

create or replace function test.test_reset_kpi_target()
returns void
language plpgsql
security definer
set search_path = public, test
as $fn$
declare
  v_uid uuid := test._guard();
  v_month date := date_trunc('month', (now() at time zone 'Africa/Cairo'))::date;
begin
  delete from public.targets
   where scope = 'company' and seller_id is null and metric = 'meetings'
     and period_month = v_month and target_value = 40 and created_by = v_uid;
end $fn$;

create or replace function test.test_seed_overdue_callback()
returns jsonb
language plpgsql
security definer
set search_path = public, test
as $fn$
declare
  v_uid uuid := test._guard();
  v_lead uuid;
  v_at timestamptz := now() - interval '2 hours';
begin
  select id into v_lead from public.leads where full_name = 'QA overdue callback' and owner_id = v_uid limit 1;
  if v_lead is null then
    v_lead := gen_random_uuid();
    insert into public.leads (id, full_name, phone_e164, phone_raw, owner_id, logged_by, pool_flag, pull_count, entered_at)
    values (v_lead, 'QA overdue callback',
            '+2021' || lpad((floor(random() * 100000000))::int::text, 8, '0'),
            'QA overdue callback', v_uid, v_uid, false, 1, now() - interval '3 days');
  end if;

  insert into public.lead_state (lead_id, status_code, callback_at, updated_at, updated_by)
  values (v_lead, 'interested', v_at, now(), v_uid)
  on conflict (lead_id) do update set status_code = 'interested', callback_at = v_at,
    updated_at = now(), updated_by = v_uid;

  return jsonb_build_object('lead_id', v_lead, 'callback_at', v_at, 'status_code', 'interested');
end $fn$;

create or replace function test.test_reset_overdue_callback(p_lead uuid)
returns void
language plpgsql
security definer
set search_path = public, test
as $fn$
declare
  v_name text;
begin
  perform test._guard();
  select l.full_name into v_name from public.leads l where l.id = p_lead;
  if v_name is null then
    raise exception 'no such lead, refusing to touch it: %', p_lead;
  end if;
  if v_name <> 'QA overdue callback' then
    raise exception 'not a lead this fixture made, refusing to delete: % (%)', p_lead, v_name;
  end if;
  delete from public.lead_state where lead_id = p_lead;
  delete from public.attempts where lead_id = p_lead;
  delete from public.lead_events where lead_id = p_lead;
  delete from public.leads where id = p_lead;
end $fn$;

revoke execute on function test.test_seed_kpi_target() from public, anon;
revoke execute on function test.test_reset_kpi_target() from public, anon;
revoke execute on function test.test_seed_overdue_callback() from public, anon;
revoke execute on function test.test_reset_overdue_callback(uuid) from public, anon;
grant execute on function test.test_seed_kpi_target() to authenticated;
grant execute on function test.test_reset_kpi_target() to authenticated;
grant execute on function test.test_seed_overdue_callback() to authenticated;
grant execute on function test.test_reset_overdue_callback(uuid) to authenticated;

commit;
