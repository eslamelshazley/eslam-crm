-- ============================================================================
-- 0278_the_six_oracle_keys_the_blocked_rows_named.sql
-- Status: not applied.
-- What it does: replaces test.test_scalar, the suite's read-back oracle, adding the six
--   branches six blocked requirements named and no branch existed for:
--
--     kpi_seller        O-KPI-02.R1  batches, distinct leads, answered, qualified, follow-ups,
--                                    meetings, held and sales per seller and in total
--     tl_state          O-KPI-05.R2  the general pool's size and each seller's open-batch
--                                    lead count, for one team
--     campaign_report   O-PIPE-05.R4 a campaign's leads, handed out, left, attempts, answers,
--                                    interested, meetings, held and sales
--     team_leads        O-PIPE-07.R1 the leads a team lead may read, with contact, result,
--                                    note, attempts, callback and meetings
--     cal_range         S-CAL-01.R2  the calendar's visible month on Cairo days
--     attempts_by_batch S-LEAD-13.R3 one lead's attempts grouped by batch, newest first
--
--   Nothing else changes: the 0230 body is carried over whole, same branches, same returns,
--   same grant. The 0230 repair block is not repeated - it is a one-off and it ran with its
--   own file.
--
-- Why the branches compute instead of echoing
--   A branch that returned the screen's own answer would make the case a tautology. Each of
--   these counts from the tables by the definition the requirement states, so a case that
--   compares the screen to it proves the two agree - and a disagreement is a finding in
--   whichever direction it goes.
--
-- One definition to be straight about
--   kpi_seller's follow-up column follows the item's words: a pulled lead whose callback
--   time falls in the range. The screen prints the qualified set in that column. If the two
--   disagree the case says so; that is a reading for the owner, not something to smooth over
--   in the oracle.
--
-- The account question this does not solve
--   test._guard() (0082) admits the account whose username is 'qa' and no other. The four
--   O-* rows these keys serve are read by the owner account, so their generated cases will
--   reach the oracle and be refused until that is settled. The branches are written to the
--   guard as it stands; see the report.
--
-- Dependencies: 0082 (the guard, the schema and the grants), 0230 (the body carried over),
--   0081/0092 (the tables), 0119 (crm_campaign_report's definitions)
-- Reverse: re-run 0230's create-or-replace (it restores the body without the six branches);
--   the grant below stays valid because the signature does not change.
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

  else
    raise exception 'unknown scalar %', p_key;
  end if;

  return v_out;
end $function$;

grant execute on function test.test_scalar(text, jsonb) to authenticated;
revoke execute on function test.test_scalar(text, jsonb) from public, anon;

commit;
