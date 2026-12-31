-- ============================================================================
-- 0227_the_ten_named_queries.sql
-- Status: new, not applied
-- What it does: gives test_scalar the ten named queries the suite calls and it did not have.
-- Each is one branch of the same function, in the same shape as the seventeen already there,
-- and each returns the one value the case's read-back compares against the screen.
--
--   last_punch         each seller's latest punch, newest first        O-ATT-01.R2, LLD 2214
--   data_query         the ids the data table renders for the filters  O-DATA-01.R1
--   data_page          the same set with the page cut out of it        O-DATA-03.R1
--   team_leads_data    the same set for a team's sellers               O-DATA-06.R1
--   dist_buckets       the distribution buckets and their counts       O-DIST-01.R1, LLD-932
--   kpi_seller         one seller's six figures for a range            O-KPI-02.R1
--   cal_range          the calendar's visible bounds                   S-CAL-01.R2
--   attempts_by_batch  a lead's attempts grouped per batch             S-LEAD-13.R3
--   notif_meta         an event's name, priority and action flag       S-NOTIF-03.R3
--   list_by_label      the leads carrying a label                      S-PIPE-08.R1
--
-- Every one of the ten is DERIVED, not given: the exact column list the hook agent is producing
-- had not arrived when this file was written, so each shape is taken from the case's own
-- read-back sentence in e2e/hooks.json and from the app code the screen runs - dataQuery() for
-- the three data queries, bucketOf() in crm-intake.js for the buckets, calRange() in app.js for
-- the bounds, and crm_kpi_seller's own arithmetic for the six figures. Where the app and the
-- design differ, the app wins, because the read-back compares against what the screen renders.
-- If the hook agent's list names a different shape, this file is the thing to change, not the
-- suite.
--
-- The guard is unchanged: every branch runs after test._guard(), so a caller without the is_qa
-- flag 0225 introduced is refused before any branch is reached.
-- Closes: the ten named queries of the suite blocker.
-- Design references: the requirement column above; e2e/hooks.json for each read-back.
-- Dependencies: 0225 (the flag), 0082/0083 (the hook layer), 0226 (the read-back allowlist)
-- Behaviour changes to check before deploy: none for a client - the hook layer is the test
-- account's, and these are branches of it.
-- Reverse: re-apply 0082's test.test_scalar.
-- Selects that would block it: none - a function is replaced.
-- Verified on the chain: each of the ten answers as qa, and a seller is refused before any of
-- them runs.
-- ============================================================================

begin;

CREATE OR REPLACE FUNCTION test.test_scalar(p_key text, p_args jsonb DEFAULT '{}'::jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'test'
AS $function$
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
  /* 0227 */
  v_sort text;
  v_dir text;
  v_size int;
  v_page int;
  v_where text;
  v_sql text;
  /* the read-backs name args as {seller} and as {seller_id}; accept either */
  v_seller uuid := coalesce(nullif(p_args ->> 'seller_id', ''), nullif(p_args ->> 'seller', ''))::uuid;
  v_label uuid := nullif(p_args ->> 'label_id', '')::uuid;
  v_view text := coalesce(nullif(p_args ->> 'view', ''), 'month');
  v_anchor date := coalesce(nullif(p_args ->> 'anchor', '')::date, (now() at time zone 'Africa/Cairo')::date);
  v_a timestamptz;
  v_b timestamptz;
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
       and coalesce(s.status_code, 'new') not in ('interested','meeting_set','future_potential','showing');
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

  /* crm_lead_result_routing's keep list is the app's rule: those four stay with the seller,
     everything else returns the lead to the pool, and a result that blocks the number
     returns it carrying the block (the block itself lives on leads.is_dnc). */
  elsif p_key = 'final_state' then
    if v_result is null then raise exception 'final_state needs args.result'; end if;
    if v_result = '__sale' then
      v_out := to_jsonb('keep'::text);
    elsif v_result in ('interested','meeting_set','showing','future_potential') then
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


  /* ---- 0227: the ten named queries the suite calls ------------------------ */

  /* the last movement per seller: each seller's latest attendance row, newest first.
     LLD 2214 [data-t="last-movement"] - "each seller's latest punch". */
  elsif p_key = 'last_punch' then
    select coalesce(jsonb_agg(x order by x ->> 'at' desc), '[]'::jsonb) into v_out
      from (
        select distinct on (a.profile_id)
               jsonb_build_object(
                 'seller', a.profile_id,
                 'kind', case when a.check_out_at is not null
                               and a.check_out_at > coalesce(a.check_in_at, a.check_out_at)
                              then 'out' else 'in' end,
                 'at', coalesce(a.check_out_at, a.check_in_at),
                 'distance_m', case when a.check_out_at is not null
                                     and a.check_out_at > coalesce(a.check_in_at, a.check_out_at)
                                    then a.check_out_m else a.check_in_m end) as x
          from public.attendance a
         where (v_seller is null or a.profile_id = v_seller)
           and coalesce(a.check_out_at, a.check_in_at) is not null
         order by a.profile_id, a.work_day desc,
                  coalesce(a.check_out_at, a.check_in_at) desc
      ) t;

  /* the data table: the ids the app's own query would render, in its order.
     Mirrors dataQuery() in app.js: seller (or 'none' for unowned), a team's sellers,
     status/budget/pay through lead_state, labels through lead_labels, project, DND,
     touched, the entered_at range on Cairo days, and the name/phone search with the
     same characters stripped. data_page is the same set with the page cut out of it;
     team_leads_data is the same set for a team's sellers. */
  elsif p_key in ('data_query', 'data_page', 'team_leads_data') then
    v_sort := coalesce(nullif(p_args ->> 'sort', ''), 'entered_at');
    if v_sort not in ('entered_at','last_attempt_at','attempt_count','full_name','phone_e164') then
      raise exception 'bad sort %', v_sort;
    end if;
    v_dir := case when lower(coalesce(p_args ->> 'dir', 'desc')) = 'asc' then 'asc' else 'desc' end;
    v_size := greatest(1, least(coalesce(nullif(p_args ->> 'size', '')::int, 50), 1000));
    v_page := greatest(0, coalesce(nullif(p_args ->> 'page', '')::int, 0));

    v_where := ' where true';
    if p_key = 'team_leads_data' then
      if v_seller is null then raise exception 'team_leads_data needs args.seller_id (the team lead)'; end if;
      v_where := v_where || format(' and l.owner_id in (select p.id from public.profiles p where p.team_lead_id = %L or p.id = %L)', v_seller, v_seller);
    else
      if coalesce(p_args ->> 'seller', 'all') = 'none' then
        v_where := v_where || ' and l.owner_id is null';
      elsif coalesce(p_args ->> 'seller', 'all') <> 'all' then
        v_where := v_where || format(' and l.owner_id = %L', (p_args ->> 'seller')::uuid);
      end if;
    end if;
    if p_args ? 'team_ids' and jsonb_array_length(p_args -> 'team_ids') > 0 then
      v_where := v_where || format(' and l.owner_id = any(%L::uuid[])',
                    (select array_agg(x::uuid) from jsonb_array_elements_text(p_args -> 'team_ids') x));
    end if;
    if coalesce(p_args ->> 'status', 'all') <> 'all' then
      v_where := v_where || format(' and exists (select 1 from public.lead_state s where s.lead_id = l.id and s.status_code = %L)', p_args ->> 'status');
    end if;
    if coalesce(p_args ->> 'budget', 'all') <> 'all' then
      v_where := v_where || format(' and exists (select 1 from public.lead_state s where s.lead_id = l.id and s.budget_band = %L)', p_args ->> 'budget');
    end if;
    if coalesce(p_args ->> 'pay', 'all') <> 'all' then
      v_where := v_where || format(' and exists (select 1 from public.lead_state s where s.lead_id = l.id and s.payment_type = %L)', p_args ->> 'pay');
    end if;
    if p_args ? 'lbls' and jsonb_array_length(p_args -> 'lbls') > 0 then
      v_where := v_where || format(' and exists (select 1 from public.lead_labels ll where ll.lead_id = l.id and ll.label_id = any(%L::uuid[]))',
                    (select array_agg(x::uuid) from jsonb_array_elements_text(p_args -> 'lbls') x));
    end if;
    if coalesce(p_args ->> 'project', 'all') <> 'all' then
      v_where := v_where || format(' and l.project = %L', p_args ->> 'project');
    end if;
    if coalesce(p_args ->> 'dnd', 'all') = 'yes' then
      v_where := v_where || ' and l.is_dnc = true';
    elsif coalesce(p_args ->> 'dnd', 'all') = 'no' then
      v_where := v_where || ' and l.is_dnc = false';
    end if;
    if coalesce(p_args ->> 'touched', 'all') = 'yes' then
      v_where := v_where || ' and coalesce(l.attempt_count, 0) > 0';
    elsif coalesce(p_args ->> 'touched', 'all') = 'no' then
      v_where := v_where || ' and coalesce(l.attempt_count, 0) = 0';
    end if;
    if nullif(p_args ->> 'from', '') is not null then
      v_where := v_where || format(' and l.entered_at >= %L', ((p_args ->> 'from')::date)::timestamp at time zone 'Africa/Cairo');
    end if;
    if nullif(p_args ->> 'to', '') is not null then
      v_where := v_where || format(' and l.entered_at <= %L', (((p_args ->> 'to')::date + 1)::timestamp at time zone 'Africa/Cairo'));
    end if;
    if nullif(btrim(coalesce(p_args ->> 'q', '')), '') is not null then
      v_where := v_where || format(' and (l.full_name ilike %L or l.phone_e164 ilike %L)',
                    '%' || regexp_replace(p_args ->> 'q', '[%,()]', '', 'g') || '%',
                    '%' || regexp_replace(p_args ->> 'q', '[%,()]', '', 'g') || '%');
    end if;

    if p_key = 'data_page' then
      v_sql := format(
        'select coalesce(jsonb_agg(id order by ord), ''[]''::jsonb) from ('
        '  select l.id, row_number() over (order by l.%I %s nulls last, l.id) as ord'
        '    from public.leads l %s order by l.%I %s nulls last, l.id limit %s offset %s) z',
        v_sort, v_dir, v_where, v_sort, v_dir, v_size, v_page * v_size);
    else
      v_sql := format(
        'select coalesce(jsonb_agg(id order by ord), ''[]''::jsonb) from ('
        '  select l.id, row_number() over (order by l.%I %s nulls last, l.id) as ord'
        '    from public.leads l %s order by l.%I %s nulls last, l.id) z',
        v_sort, v_dir, v_where, v_sort, v_dir);
    end if;
    execute v_sql into v_out;

  /* the distribution screen's buckets: unassigned leads, newest 500, a lead inside its
     cooling clock in none of them, one bucket per source - its list, its campaign label,
     'returned' when it has been pulled before, 'manual' when it has neither. Mirrors
     bucketOf() in crm-intake.js (LLD-932, O-DIST-01.R1). */
  elsif p_key = 'dist_buckets' then
    select coalesce(jsonb_object_agg(k, n order by n desc, k), '{}'::jsonb) into v_out
      from (
        select case when l.list_id is not null then 'list:' || l.list_id
                    when camp.name is not null then 'camp:' || camp.name
                    when coalesce(l.pull_count, 0) > 0 then 'returned'
                    else 'manual' end as k,
               count(*) as n
          from (select * from public.leads l0
                 where l0.owner_id is null
                 order by l0.entered_at desc limit 500) l
          left join lateral (
            select lb.name
              from public.lead_labels ll
              join public.labels lb on lb.id = ll.label_id
             where ll.lead_id = l.id and lb.kind = 'campaign'
             limit 1) camp on true
         where not coalesce(l.pool_clock_at > now(), false)
         group by 1
      ) t;

  /* one seller's KPI figures for a range, the six the read-back names. The arithmetic is
     crm_kpi_seller's own, copied from its body: the suite signs in as a seller, and that
     function refuses a company scope to a seller. */
  elsif p_key = 'kpi_seller' then
    if v_seller is null then raise exception 'kpi_seller needs args.seller_id'; end if;
    /* the read-back names a {range}; a bare from/to is the same thing, and with neither the
       branch answers for the last seven Cairo days */
    v_a := coalesce(nullif(coalesce(p_args -> 'range' ->> 'from', p_args ->> 'from'), '')::date,
                    (now() at time zone 'Africa/Cairo')::date - 6)::timestamp at time zone 'Africa/Cairo';
    v_b := (coalesce(nullif(coalesce(p_args -> 'range' ->> 'to', p_args ->> 'to'), '')::date,
                     (now() at time zone 'Africa/Cairo')::date) + 1)::timestamp at time zone 'Africa/Cairo';
    select jsonb_build_object(
             'seller', v_seller,
             'batches', (select count(*) from public.batches b
                          where b.seller_id = v_seller
                            and b.opened_at >= v_a and b.opened_at < v_b),
             'leads', (select count(distinct a.lead_id) from public.attempts a
                        where a.seller_id = v_seller and a.voided_at is null
                          and a.attempted_at >= v_a and a.attempted_at < v_b),
             'answered', (select count(distinct a.lead_id) from public.attempts a
                           where a.seller_id = v_seller and a.voided_at is null
                             and a.outcome <> 'no_answer'
                             and a.attempted_at >= v_a and a.attempted_at < v_b),
             'qualified', (select count(distinct a.lead_id) from public.attempts a
                            where a.seller_id = v_seller and a.voided_at is null
                              and a.outcome in ('interested','meeting_set','future_potential')
                              and a.attempted_at >= v_a and a.attempted_at < v_b),
             'followups', (select count(distinct s.lead_id) from public.lead_state s
                             join public.leads l on l.id = s.lead_id
                            where l.owner_id = v_seller and s.status_code = 'interested'
                              and s.callback_at >= v_a and s.callback_at < v_b),
             'meetings', (select count(*) from public.meetings m
                           where m.seller_id = v_seller
                             and m.scheduled_at >= v_a and m.scheduled_at < v_b))
      into v_out;

  /* the calendar's request bounds: the visible month or week, Cairo days, the week starting
     Monday. Mirrors calRange() in app.js (S-CAL-01.R2). */
  elsif p_key = 'cal_range' then
    if v_view = 'week' then
      v_a := (date_trunc('week', v_anchor::timestamp)) at time zone 'Africa/Cairo';
      v_b := ((date_trunc('week', v_anchor::timestamp) + interval '7 days') - interval '1 millisecond') at time zone 'Africa/Cairo';
    else
      v_a := (date_trunc('month', v_anchor::timestamp)) at time zone 'Africa/Cairo';
      v_b := ((date_trunc('month', v_anchor::timestamp) + interval '1 month') - interval '1 millisecond') at time zone 'Africa/Cairo';
    end if;
    v_out := jsonb_build_object('view', v_view, 'start', v_a, 'end', v_b);

  /* the lead's attempt history grouped per batch, newest batch first, the hand-added
     attempts with no batch last (S-LEAD-13.R3). */
  elsif p_key = 'attempts_by_batch' then
    if v_lead is null then raise exception 'attempts_by_batch needs args.lead_id'; end if;
    select coalesce(jsonb_agg(jsonb_build_object('batch_id', g.batch_id,
                                                 'count', g.n,
                                                 'last_attempt_at', g.last_at)
                              order by g.opened_at desc nulls last, g.batch_id), '[]'::jsonb)
      into v_out
      from (
        select a.batch_id, count(*) as n, max(a.attempted_at) as last_at, b.opened_at
          from public.attempts a
          left join public.batches b on b.id = a.batch_id
         where a.lead_id = v_lead and a.voided_at is null
         group by a.batch_id, b.opened_at
      ) g;

  /* the event's own name, priority and action flag, from the catalogue (S-NOTIF-03.R3) */
  elsif p_key = 'notif_meta' then
    if nullif(p_args ->> 'event', '') is null then raise exception 'notif_meta needs args.event'; end if;
    select jsonb_build_object('event', e.event, 'name', e.title_ar,
                              'priority', e.priority, 'needs_action', e.needs_action)
      into v_out
      from public.notification_events e where e.event = p_args ->> 'event';
    if v_out is null then
      raise exception 'no such event %', p_args ->> 'event';
    end if;

  /* the leads carrying a label, in the list's own order: newest entered first. A caller who
     is not company-wide sees only their own (S-PIPE-08.R1). */
  elsif p_key = 'list_by_label' then
    if v_label is null then raise exception 'list_by_label needs args.label_id'; end if;
    select coalesce(jsonb_agg(l.id order by l.entered_at desc, l.id), '[]'::jsonb) into v_out
      from public.leads l
      join public.lead_labels ll on ll.lead_id = l.id
     where ll.label_id = v_label
       and (public.is_company_wide() or l.owner_id = v_uid);

  else
    raise exception 'unknown scalar %', p_key;
  end if;

  return v_out;
end $function$;

revoke execute on function test.test_scalar(text, jsonb) from public, anon;
grant execute on function test.test_scalar(text, jsonb) to authenticated;

commit;
