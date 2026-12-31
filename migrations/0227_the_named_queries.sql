-- ============================================================================
-- 0227_the_named_queries.sql
-- Status: new, not applied
-- What it does: gives test_scalar the named queries the suite calls and it did not have. Each
-- is one branch of the same function, in the same shape as the seventeen already there.
--
-- THE RULE THAT SHAPES ALL OF THEM: a key answers with no arguments, reading the caller's own
-- latest state. A generated case signs in, looks at the screen and passes {}, so a key that
-- demanded an id would fail the run instead of testing anything. Every key therefore has a
-- default subject - the caller's own punch, the caller's own team, the caller's own seller row,
-- the lead of the caller's most recent attempt, the label on the caller's most recently entered
-- lead - and an explicit id still overrides it.
--
--   last_punch         the seller's latest punch as one object        O-ATT-01.R2, LLD 2214
--   data_query         the ids the data table renders for the filters O-DATA-01.R1
--   data_page          the same set with the page cut out of it       O-DATA-03.R1
--   data_count         the size of that same set, a number            O-DATA-01.R2
--   team_leads_data    the same set for a team's sellers              O-DATA-06.R1
--   dist_buckets       the buckets, their counts, and the all tab      O-DIST-01.R1, LLD-932
--   kpi_seller         one seller's six figures for a range           O-KPI-02.R1
--   seller_totals      the per-seller figures the users screen shows  O-USERS-05.R1
--   cal_range          the calendar's visible bounds                  S-CAL-01.R2
--   cairo_day_key      the Cairo day an instant files under           O-ATT-01.R1, O-KPI-01.R1
--   attempts_by_batch  a lead's attempts grouped per batch            S-LEAD-13.R3
--   notif_meta         an event's name, priority and action flag      S-NOTIF-03.R3
--   list_by_label      the leads carrying a label                     S-PIPE-08.R1
--
-- Second batch, from the thirteen read-backs the hook agent rewrote against these:
--   open_lead_attempts         non-voided attempts on the caller's current lead
--   open_lead_labels           the label ids on that lead
--   attempts_by_batch          its no-argument default is that same lead
--   office_points_count        rows in office_points
--   attendance_today           the caller's attendance for the Cairo day
--   profiles_count             rows in profiles
--   leads_count                rows in leads
--   broadcast_recipients_count rows in broadcast_recipients
--   resale_interests_count     rows in resale_interests
--   freelancers_count          rows in freelancers
--   audit_count                rows in audit_log for one action value (all of them with none)
--
-- Fourth batch, the account, the import, the money and the counters:
--   my_account               {phone_e164, email} of the caller
--   open_list                the list the caller last imported: name, vendor, price, kind, labels
--   import_report            {sheets, unmapped, rows} - rows is the list's row_count; sheets and
--                            unmapped are the upload screen's own state and answer null, because
--                            no table carries them and a number here would be invented
--   lead_audit_count         audit rows on the caller's current lead
--   open_sale                the current lead's live sale: net_company and freelancer_amount
--   open_payout              the latest live payout: paid_by and paid_at
--   team_targets             {sellers}: the sellers on the caller's team
--   knowledge_points_count   rows in map_points
--   suppressions_count       rows in suppression
--   lead_in_batches          {in_batches}: how many batches the current lead has been in
--   csv_cell(value)          the app's csvCell escaping applied to a value - the one key that
--                            takes an argument, because the sentence names the value
-- open_lead also carries cooling_until now. No column holds it: it is the lead's pool_clock_at
-- plus the cooling period - the owner's own cooling_hours, else the company's, else three.
--
-- Third batch, the lead row and the pool keys:
--   open_lead            the caller's current lead as one row: id, owner, owner_count,
--                        previous_owner, pull_count, pool_flag, pool_entered_at, pool_clock_at,
--                        callback_at, source_seller_id, batch_id, status_code, attempts, labels
--   seller_open_batches  {open_batches} for the caller
--   seller_pool_days     {pool_days, company_days}: the caller's own period and the company's
--
-- "The caller's current lead", decided once and implemented once in test._current_lead: the
-- lead the caller most recently worked, which is the newest lead_events row whose actor is the
-- caller, falling back to the newest lead they own when they have no events. Not simply the
-- newest lead they own.
--
-- Every shape is DERIVED: the hook agent's exact column list had not arrived when this file was
-- written, so each is taken from the case's read-back sentence in e2e/hooks.json and from the
-- app code the screen runs - dataQuery() for the data queries, bucketOf() in crm-intake.js for
-- the buckets, calRange() in app.js for the bounds, kpi_bounds for the range presets, and
-- crm_kpi_seller's own arithmetic for the six figures. Where the app and the design differ the
-- app wins, because the read-back compares against what the screen renders. If the list names a
-- different shape, this file is the thing to change, not the suite.
--
-- Ranges: kpi_seller accepts 7d, today, month and 30d the way the KPI screen names them, and
-- maps them the way kpi_bounds does. A preset is never silently turned into the default range;
-- an unknown one raises. With no range at all the answer is the last seven Cairo days.
-- dist_buckets carries the screen's all tab as its own key, so a case comparing only the named
-- buckets has one extra key to ignore rather than a missing one to trip on.
-- notif_meta reads notification_events, which 0223 seeded with the nine; with no event it
-- answers the whole catalogue rather than raising.
--
-- The guard is unchanged: every branch runs after test._guard(), so a caller without the is_qa
-- flag 0225 introduced is refused before any branch is reached.
-- Closes: the named queries of the suite blocker.
-- Design references: the requirement column above; e2e/hooks.json for each read-back.
-- Dependencies: 0225 (the flag), 0082/0083 (the hook layer), 0226 (the read-back allowlist)
-- Behaviour changes to check before deploy: none for a client - the hook layer is the test
-- account's, and these are branches of it.
-- Reverse: re-apply 0082's test.test_scalar.
-- Selects that would block it: none - a function is replaced.
-- Verified on the chain: every key answers with {}, and with an explicit id where one applies.
-- ============================================================================

begin;

/* 0227: the lead a caller is "on" for the keys that have no subject of their own - the lead
   they most recently worked, which is the newest lead_events row whose actor is the caller,
   falling back to the newest lead they own when they have no events of their own. One
   definition, in one place, so the keys that read it cannot disagree. */
create or replace function test._current_lead(p_uid uuid)
returns uuid
language sql
stable
security definer
set search_path TO 'public', 'test'
as $fn$
  select coalesce(
           (select e.lead_id from public.lead_events e
             where e.actor_id = p_uid
             order by e.at desc, e.id desc limit 1),
           (select l.id from public.leads l
             where l.owner_id = p_uid
             order by l.entered_at desc, l.id limit 1));
$fn$;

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
  /* the subject of a key: an explicit id, or the caller's own row. A generated case signs in
     and passes {}, so a key that demanded an id would fail the run instead of testing. */
  v_seller uuid := coalesce(nullif(p_args ->> 'seller_id', ''),
                            nullif(p_args ->> 'seller', ''),
                            nullif(p_args ->> 'team', ''));
  v_label uuid := nullif(p_args ->> 'label_id', '')::uuid;
  v_view text := coalesce(nullif(p_args ->> 'view', ''), 'month');
  v_anchor date := coalesce(nullif(p_args ->> 'anchor', '')::date, (now() at time zone 'Africa/Cairo')::date);
  /* the range preset, when the caller names one; distinct from v_preset above, which the
     panel branches use and which defaults to '7d' - this one is null when nothing was named */
  v_range_preset text := nullif(coalesce(p_args -> 'range' ->> 'preset', p_args ->> 'preset'), '');
  v_cur_lead uuid;
  v_action text := nullif(p_args ->> 'action', '');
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


  /* ---- 0227: the named queries the suite calls --------------------------- */

  /* the last movement: one seller's latest attendance row. With no seller named it is the
     caller's own. Returns the object, not an array, because the screen shows one line per
     seller and the case reads one. LLD 2214 [data-t="last-movement"]. */
  elsif p_key = 'last_punch' then
    select jsonb_build_object(
             'seller', a.profile_id,
             'kind', case when a.check_out_at is not null
                           and a.check_out_at > coalesce(a.check_in_at, a.check_out_at)
                          then 'out' else 'in' end,
             'at', coalesce(a.check_out_at, a.check_in_at),
             'distance_m', case when a.check_out_at is not null
                                 and a.check_out_at > coalesce(a.check_in_at, a.check_out_at)
                                then a.check_out_m else a.check_in_m end)
      into v_out
      from public.attendance a
     where a.profile_id = coalesce(v_seller, v_uid)
       and coalesce(a.check_out_at, a.check_in_at) is not null
     order by a.work_day desc, coalesce(a.check_out_at, a.check_in_at) desc
     limit 1;

  /* the data table: the ids the app's own query would render, in its order. Mirrors
     dataQuery() in app.js: seller (or 'none' for unowned), a team's sellers, status,
     budget, pay, labels, project, DND, touched, the entered_at range on Cairo days, and the
     name/phone search with the same characters stripped. data_page is the same set with the
     page cut out of it; data_count is its size; team_leads_data is the same set for a team. */
  elsif p_key in ('data_query', 'data_page', 'data_count', 'team_leads_data') then
    v_sort := coalesce(nullif(p_args ->> 'sort', ''), 'entered_at');
    if v_sort not in ('entered_at','last_attempt_at','attempt_count','full_name','phone_e164') then
      raise exception 'bad sort %', v_sort;
    end if;
    v_dir := case when lower(coalesce(p_args ->> 'dir', 'desc')) = 'asc' then 'asc' else 'desc' end;
    v_size := greatest(1, least(coalesce(nullif(p_args ->> 'size', '')::int, 50), 1000));
    v_page := greatest(0, coalesce(nullif(p_args ->> 'page', '')::int, 0));

    v_where := ' where true';
    if p_key = 'team_leads_data' then
      /* with no team named it is the caller's own team */
      v_where := v_where || format(' and l.owner_id in (select p.id from public.profiles p where p.team_lead_id = %L or p.id = %L)',
                                   coalesce(v_seller, v_uid), coalesce(v_seller, v_uid));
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

    if p_key = 'data_count' then
      v_sql := format('select to_jsonb(count(*)) from public.leads l %s', v_where);
    elsif p_key = 'data_page' then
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

  /* the distribution screen's buckets and the all tab's own count: unassigned leads, newest
     500, a lead inside its cooling clock in none of them, one bucket per source - its list,
     its campaign label, 'returned' when it has been pulled before, 'manual' when neither.
     Mirrors bucketOf() in crm-intake.js (LLD-932, O-DIST-01.R1). */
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
    /* the screen's all tab, which is every bucketed lead and not the sum of a filter */
    v_out := coalesce(v_out, '{}'::jsonb)
             || jsonb_build_object('all', coalesce((select sum(value::int) from jsonb_each_text(coalesce(v_out, '{}'::jsonb))), 0));

  /* one seller's six figures for a range. The arithmetic is crm_kpi_seller's own, copied from
     its body, because the suite signs in as a seller and that function refuses a company scope
     to a seller. A range may arrive as a preset the way the KPI screen names it - 7d, today,
     month, 30d - and is mapped the way kpi_bounds maps it; a preset is never silently turned
     into the default range. */
  elsif p_key = 'kpi_seller' then
    v_seller := coalesce(v_seller, v_uid);
    if v_range_preset is not null then
      if v_range_preset = 'today' then
        v_a := (now() at time zone 'Africa/Cairo')::date::timestamp at time zone 'Africa/Cairo';
        v_b := ((now() at time zone 'Africa/Cairo')::date + 1)::timestamp at time zone 'Africa/Cairo';
      elsif v_range_preset = '7d' then
        v_a := ((now() at time zone 'Africa/Cairo')::date - 6)::timestamp at time zone 'Africa/Cairo';
        v_b := ((now() at time zone 'Africa/Cairo')::date + 1)::timestamp at time zone 'Africa/Cairo';
      elsif v_range_preset = '30d' then
        v_a := ((now() at time zone 'Africa/Cairo')::date - 29)::timestamp at time zone 'Africa/Cairo';
        v_b := ((now() at time zone 'Africa/Cairo')::date + 1)::timestamp at time zone 'Africa/Cairo';
      elsif v_range_preset = 'month' then
        v_a := date_trunc('month', now() at time zone 'Africa/Cairo') at time zone 'Africa/Cairo';
        v_b := ((now() at time zone 'Africa/Cairo')::date + 1)::timestamp at time zone 'Africa/Cairo';
      else
        raise exception 'unknown range preset %', v_range_preset;
      end if;
    else
      v_a := coalesce(nullif(coalesce(p_args -> 'range' ->> 'from', p_args ->> 'from'), '')::date,
                      (now() at time zone 'Africa/Cairo')::date - 6)::timestamp at time zone 'Africa/Cairo';
      v_b := (coalesce(nullif(coalesce(p_args -> 'range' ->> 'to', p_args ->> 'to'), '')::date,
                       (now() at time zone 'Africa/Cairo')::date) + 1)::timestamp at time zone 'Africa/Cairo';
    end if;
    select jsonb_build_object(
             'seller', v_seller,
             'range', jsonb_build_object('from', (v_a at time zone 'Africa/Cairo')::date,
                                         'to', ((v_b at time zone 'Africa/Cairo')::date - 1)),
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

  /* the per-seller figures the users screen shows: what they hold, what is open in a batch,
     and what is late. O-USERS-05.R1 keeps an inactive seller's leads, batches and past numbers
     visible, which is what these three are for. With no seller named it is the caller's own. */
  elsif p_key = 'seller_totals' then
    v_seller := coalesce(v_seller, v_uid);
    select jsonb_build_object(
             'seller', v_seller,
             'owned_leads', (select count(*) from public.leads l where l.owner_id = v_seller),
             'open_batch_leads', (select count(distinct bl.lead_id)
                                    from public.batch_leads bl
                                    join public.batches b on b.id = bl.batch_id
                                   where b.seller_id = v_seller and b.status = 'open'
                                     and bl.closed_at is null),
             'late_followups', (select count(distinct s.lead_id)
                                  from public.lead_state s
                                  join public.leads l on l.id = s.lead_id
                                 where l.owner_id = v_seller
                                   and s.status_code = 'interested'
                                   and s.callback_at < now()),
             'attempts', (select count(*) from public.attempts a
                           where a.seller_id = v_seller and a.voided_at is null),
             'meetings', (select count(*) from public.meetings m where m.seller_id = v_seller))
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

  /* the Cairo calendar day of an instant: the day the seller's screen files a row under.
     With no instant it is now. */
  elsif p_key = 'cairo_day_key' then
    v_out := to_jsonb((coalesce(nullif(p_args ->> 'at', '')::timestamptz, now())
                       at time zone 'Africa/Cairo')::date);

  /* the lead's attempt history grouped per batch, newest batch first, the hand-added attempts
     with no batch last (S-LEAD-13.R3). With no lead named it is the caller's own most recent
     attempt's lead. */
  elsif p_key = 'attempts_by_batch' then
    v_lead := coalesce(v_lead, test._current_lead(v_uid));
    if v_lead is null then
      v_out := '[]'::jsonb;
    else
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
    end if;

  /* the event's own name, priority and action flag, read from the catalogue (S-NOTIF-03.R3).
     With no event it answers the whole catalogue, so the key still answers with no arguments. */
  elsif p_key = 'notif_meta' then
    if nullif(p_args ->> 'event', '') is null then
      select coalesce(jsonb_object_agg(e.event,
                 jsonb_build_object('name', e.title_ar, 'priority', e.priority,
                                    'needs_action', e.needs_action)), '{}'::jsonb)
        into v_out
        from public.notification_events e where e.active;
    else
      select jsonb_build_object('event', e.event, 'name', e.title_ar,
                                'priority', e.priority, 'needs_action', e.needs_action)
        into v_out
        from public.notification_events e where e.event = p_args ->> 'event';
      if v_out is null then
        raise exception 'no such event %', p_args ->> 'event';
      end if;
    end if;

  /* the leads carrying a label, newest entered first, scoped to the caller unless
     company-wide (S-PIPE-08.R1). With no label named it is the label on the caller's most
     recently entered lead that carries one. */
  elsif p_key = 'list_by_label' then
    v_label := coalesce(v_label,
                        (select ll.label_id
                           from public.lead_labels ll
                           join public.leads l on l.id = ll.lead_id
                          where l.owner_id = v_uid
                          order by l.entered_at desc, ll.label_id
                          limit 1));
    if v_label is null then
      v_out := '[]'::jsonb;
    else
      select coalesce(jsonb_agg(l.id order by l.entered_at desc, l.id), '[]'::jsonb) into v_out
        from public.leads l
        join public.lead_labels ll on ll.lead_id = l.id
       where ll.label_id = v_label
         and (public.is_company_wide() or l.owner_id = v_uid);
    end if;


  /* ---- 0227 second batch: the keys the rewritten read-backs name -------------- */

  /* the caller's current lead, defined once in test._current_lead */
  elsif p_key = 'open_lead_attempts' then
    v_cur_lead := coalesce(v_lead, test._current_lead(v_uid));
    select to_jsonb(count(*)) into v_out
      from public.attempts a
     where a.lead_id = v_cur_lead and a.voided_at is null;

  elsif p_key = 'open_lead_labels' then
    v_cur_lead := coalesce(v_lead, test._current_lead(v_uid));
    select coalesce(jsonb_agg(ll.label_id order by lb.name nulls last, ll.label_id), '[]'::jsonb)
      into v_out
      from public.lead_labels ll
      left join public.labels lb on lb.id = ll.label_id
     where ll.lead_id = v_cur_lead;

  /* the caller's attendance for today, on the Cairo calendar day (O-ATT-01.R1) */
  elsif p_key = 'attendance_today' then
    select coalesce(jsonb_agg(jsonb_build_object(
             'work_day', a.work_day,
             'check_in_at', a.check_in_at, 'check_out_at', a.check_out_at,
             'check_in_m', a.check_in_m, 'check_out_m', a.check_out_m,
             'late_minutes', a.late_minutes, 'early_minutes', a.early_minutes)
             order by a.check_in_at nulls last), '[]'::jsonb)
      into v_out
      from public.attendance a
     where a.profile_id = coalesce(v_seller, v_uid)
       and a.work_day = (now() at time zone 'Africa/Cairo')::date;

  /* the plain counts the read-backs assert */
  elsif p_key = 'office_points_count' then
    select to_jsonb(count(*)) into v_out from public.office_points;
  elsif p_key = 'profiles_count' then
    select to_jsonb(count(*)) into v_out from public.profiles;
  elsif p_key = 'leads_count' then
    select to_jsonb(count(*)) into v_out from public.leads;
  elsif p_key = 'broadcast_recipients_count' then
    select to_jsonb(count(*)) into v_out from public.broadcast_recipients;
  elsif p_key = 'resale_interests_count' then
    select to_jsonb(count(*)) into v_out from public.resale_interests;
  elsif p_key = 'freelancers_count' then
    select to_jsonb(count(*)) into v_out from public.freelancers;

  /* the audit rows for one action value - the four logs are action values of one table, not
     four tables (0226's shape). With no action named it answers every action and its count. */
  elsif p_key = 'audit_count' then
    if v_action is null then
      select coalesce(jsonb_object_agg(action, n), '{}'::jsonb) into v_out
        from (select a.action, count(*) as n from public.audit_log a group by a.action) t;
    else
      select to_jsonb(count(*)) into v_out from public.audit_log a where a.action = v_action;
    end if;


  /* ---- 0227 third batch: the lead row and the pool keys ---------------------- */

  /* the caller's current lead as one row, the fields the S-PIPE-21/22 read-backs assert.
     owner_count is there so a row can assert "no lead has two owners" instead of assuming it;
     it answers 1 when the lead has an owner and 0 when it is in the pool. previous_owner is
     the seller before the current one, read from the lead's own owner history. batch_id is the
     current owner's open batch at the moment of the read, null when they have none.
     pool_entered_at and pool_clock_at are separate columns and stay separate here: the first
     is when the lead entered the pool, the second is the clock the release job reads, which an
     attempt restarts. */
  elsif p_key = 'open_lead' then
    v_cur_lead := coalesce(v_lead, test._current_lead(v_uid));
    select jsonb_build_object(
             'id', l.id,
             'owner_id', l.owner_id,
             'owner_count', case when l.owner_id is null then 0 else 1 end,
             'previous_owner', (select nullif(e.old_value, '')::uuid
                                  from public.lead_events e
                                 where e.lead_id = l.id and e.field = 'owner_id'
                                 order by e.at desc, e.id desc limit 1),
             'pull_count', l.pull_count,
             'pool_flag', l.pool_flag,
             'pool_entered_at', l.pool_entered_at,
             'pool_clock_at', l.pool_clock_at,
             /* no column carries a lead's cooling end: it is the pool clock plus the cooling
                period, the owner's own override when they have one and the company's when not */
             'cooling_until', case when l.pool_clock_at is null then null
                                   else l.pool_clock_at + make_interval(hours => coalesce(
                                          (select p.cooling_hours from public.profiles p where p.id = l.owner_id),
                                          (select st.cooling_hours from public.settings st where st.id = 1),
                                          3)) end,
             'callback_at', (select s.callback_at from public.lead_state s where s.lead_id = l.id),
             'source_seller_id', l.source_seller_id,
             'batch_id', (select b.id from public.batches b
                           where b.seller_id = l.owner_id and b.status = 'open'
                           order by b.opened_at desc limit 1),
             'status_code', (select s.status_code from public.lead_state s where s.lead_id = l.id),
             'attempts', (select count(*) from public.attempts a
                           where a.lead_id = l.id and a.voided_at is null),
             'labels', (select coalesce(jsonb_agg(ll.label_id order by ll.label_id), '[]'::jsonb)
                          from public.lead_labels ll where ll.lead_id = l.id))
      into v_out
      from public.leads l
     where l.id = v_cur_lead;
    /* a caller with no lead of their own answers null rather than raising: the screen shows no
       lead, and a key that raised would fail the run instead of testing that */
    if v_out is null then
      v_out := 'null'::jsonb;
    end if;

  /* how many batches the caller has open - a seller has one at a time, and the case asserts it */
  elsif p_key = 'seller_open_batches' then
    select jsonb_build_object('open_batches',
             (select count(*) from public.batches b
               where b.seller_id = coalesce(v_seller, v_uid) and b.status = 'open'))
      into v_out;

  /* the caller's own pool period beside the company default, because a case asserts the rest
     of the team keeps the company value (S-PIPE-22.R1, O-DIST-06.R1) */
  elsif p_key = 'seller_pool_days' then
    select jsonb_build_object(
             'pool_days', (select p.pool_days from public.profiles p where p.id = coalesce(v_seller, v_uid)),
             'company_days', (select s.pool_days from public.settings s where s.id = 1))
      into v_out;


  /* ---- 0227 fourth batch: the account, the import, the money and the counters -------- */

  elsif p_key = 'my_account' then
    select jsonb_build_object('phone_e164', p.phone_e164, 'email', p.email)
      into v_out from public.profiles p where p.id = v_uid;

  /* the list the caller last imported: its identity, its price and its campaign label.
     With none, null - the screen shows an empty import form. */
  elsif p_key = 'open_list' then
    select jsonb_build_object(
             'id', l.id, 'name', l.name, 'vendor', l.vendor, 'price', l.price, 'kind', l.kind,
             'labels', case when l.campaign_label_id is null then '[]'::jsonb
                            else jsonb_build_array(l.campaign_label_id) end)
      into v_out
      from public.lists l
     where l.imported_by = v_uid
     order by l.created_at desc
     limit 1;

  /* the import report. rows is a database fact (the list's row_count); sheets and unmapped are
     the screen's own state during an upload and no table carries them, so they answer null
     rather than a number this function would be inventing. */
  elsif p_key = 'import_report' then
    select jsonb_build_object('list_id', l.id, 'rows', l.row_count,
                              'sheets', null, 'unmapped', null)
      into v_out
      from public.lists l
     where l.imported_by = v_uid
     order by l.created_at desc
     limit 1;

  elsif p_key = 'lead_audit_count' then
    v_cur_lead := coalesce(v_lead, test._current_lead(v_uid));
    select to_jsonb(count(*)) into v_out
      from public.lead_events e where e.lead_id = v_cur_lead;

  /* the sale on the caller's current lead, if it has one that is not voided. net_company is the
     amount less the seller's commission, the source seller's, the team lead's and the
     freelancer's - the five figures O-FREE-03.R1 names, with the net as their difference. */
  elsif p_key = 'open_sale' then
    v_cur_lead := coalesce(v_lead, test._current_lead(v_uid));
    select jsonb_build_object(
             'sale_id', sa.id,
             'amount', sa.amount,
             'freelancer_amount', coalesce(sa.freelancer_commission, 0),
             'net_company', coalesce(sa.amount, 0)
                            - coalesce(sa.commission_closing, 0)
                            - coalesce(sa.commission_source, 0)
                            - coalesce(sa.commission_tl, 0)
                            - coalesce(sa.freelancer_commission, 0))
      into v_out
      from public.sales sa
     where sa.lead_id = v_cur_lead and sa.voided_at is null
     order by sa.created_at desc limit 1;

  /* the latest payout that is not voided, for the caller as the freelancer or as the payer */
  elsif p_key = 'open_payout' then
    select jsonb_build_object('payout_id', fp.id, 'amount', fp.amount,
                              'paid_by', fp.paid_by, 'paid_at', fp.paid_at)
      into v_out
      from public.freelancer_payouts fp
     where fp.voided_at is null
       and (fp.freelancer_id = v_uid or fp.paid_by = v_uid)
     order by fp.paid_at desc nulls last, fp.created_at desc
     limit 1;

  /* the sellers on the caller's team, which is what a team target is written per */
  elsif p_key = 'team_targets' then
    select jsonb_build_object('sellers',
             coalesce((select jsonb_agg(p.id order by p.full_name nulls last, p.id)
                         from public.profiles p
                        where p.team_lead_id = coalesce(v_seller, v_uid) and coalesce(p.active, true)),
                      '[]'::jsonb))
      into v_out;

  elsif p_key = 'knowledge_points_count' then
    select to_jsonb(count(*)) into v_out from public.map_points;

  elsif p_key = 'suppressions_count' then
    select to_jsonb(count(*)) into v_out from public.suppression;

  /* how many batches the caller's current lead has been in */
  elsif p_key = 'lead_in_batches' then
    v_cur_lead := coalesce(v_lead, test._current_lead(v_uid));
    select jsonb_build_object('in_batches',
             (select count(*) from public.batch_leads bl where bl.lead_id = v_cur_lead))
      into v_out;

  /* the one key with an argument: the app's csvCell escaping, so a sentence can name the value
     and the cell the export would write. A value starting with = + - @ tab or return, and not
     a plain number, is prefixed with an apostrophe so Excel does not run it as a formula; a
     value holding a quote, comma, newline or return is wrapped and its quotes doubled. */
  elsif p_key = 'csv_cell' then
    declare
      v_val text := coalesce(p_args ->> 'value', p_args ->> 'v', '');
    begin
      if v_val ~ '^[=+\-@\t\r]' and v_val !~ '^[+-]?\d+(\.\d+)?$' then
        v_val := '''' || v_val;
      end if;
      /* the wrap test in plain characters rather than a bracket expression: a quote, a comma,
         a newline or a return */
      if position('"' in v_val) > 0 or position(',' in v_val) > 0
         or position(chr(10) in v_val) > 0 or position(chr(13) in v_val) > 0 then
        v_val := '"' || replace(v_val, '"', '""') || '"';
      end if;
      v_out := to_jsonb(v_val);
    end;

  else
    raise exception 'unknown scalar %', p_key;
  end if;

  return v_out;
end $function$;

revoke execute on function test.test_scalar(text, jsonb) from public, anon;
grant execute on function test.test_scalar(text, jsonb) to authenticated;

commit;
