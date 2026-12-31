-- ============================================================================
-- 0230_the_test_oracle_stops_naming_a_status_the_design_dropped.sql
-- Status: new, not applied
--
-- What it does
--   Replaces test.test_scalar, the test-only read-back function, so that its two result
--   lists stop naming 'showing'. Nothing else changes: same branches, same returns, same
--   grant. The function is the suite's oracle, and it is the last live object in the
--   database that still treats 'showing' as a result a lead can hold.
--
-- Why the leftover matters
--   0596 (sql/55_remove_showing.sql) deleted the lead_status row and rewrote
--   crm_lead_result_routing so only interested and meeting_set keep a lead with the seller.
--   The oracle still answers 'keep' for 'showing' at two branches, so a case that set a lead
--   to showing would read 'keep' from the oracle while the live function returns the lead to
--   the pool. An oracle that disagrees with the function it stands for is worse than none.
--
-- What is NOT changed, and why
--   0104b:39, 0105:42 and 0106:38 carry the same four-status list, but they are historical
--   copies of crm_lead_result_routing, committed verbatim from what ran, and the function has
--   been replaced since (0200, 0201, 0218, 0228 - 0228's body names no status array at all).
--   Editing an applied file in place would make the tree describe something the database
--   never ran. 0082:143 is the same case: 0108 replaced test.test_scalar wholesale, so the
--   0082 copy is not the live body. sql/53_lead_result_routing.sql is the superseded copy
--   that sql/55 replaced. None of the five is edited here.
--
-- The data check, and the owner's decision on it
--   0596 says zero leads were on showing when it ran. This file does not take that on trust:
--   it counts lead_state rows still carrying 'showing'. On 31 December 2026 the owner decided
--   what happens to any it finds: «ميتنج» - they move to meeting_set, not left where they are.
--   So a repaired lead stays with its seller: meeting_set is one of the two statuses 0596's
--   crm_lead_result_routing keeps, and the lead does not return to the pool.
--
--   The repair is not a quiet UPDATE. It writes a lead_events row with from_value 'showing',
--   to_value 'meeting_set' and a note naming this file, so the change is visible in the lead's
--   history beside its owner changes. One thing to be straight about: in this build a result
--   change is normally recorded as an attempts row (0149:271, crm_save_result), not in
--   lead_events, and this repair deliberately does not write an attempt - nobody called
--   anybody, and an attempt row would say they did. lead_events is the record it writes
--   because it carries from_value and to_value, which is exactly what happened here.
--
--   It refuses to act in bulk: above twenty rows it raises and rolls back with the count in
--   the message, so a surprise is a conversation and not a mass rewrite.
--
-- Design references
--   S-LEAD-* result set, 0596's own header, LLD 4.6 (the routing contract), sql/55.
--
-- Behaviour changes to check before deploy
--   1. The oracle stops answering 'keep' for 'showing'. Any case that asserted the old
--      answer fails after this, which is the point.
--   2. If rows are found on 'showing' they move to meeting_set. That is a judgement call,
--      named here rather than buried: a viewing was a booked appointment, and meeting_set is
--      the live result that means exactly that.
--   3. No table, column, policy, view or grant changes.
-- ============================================================================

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

  else
    raise exception 'unknown scalar %', p_key;
  end if;

  return v_out;
end $function$;

grant execute on function test.test_scalar(text, jsonb) to authenticated;

-- ============================================================================
-- The repair, guarded. Above twenty rows this raises and changes nothing.
-- ============================================================================
do $repair$
declare
  v_ids uuid[];
  v_n int;
begin
  select array_agg(s.lead_id order by s.lead_id) into v_ids
    from public.lead_state s
   where s.status_code = 'showing';

  v_n := coalesce(array_length(v_ids, 1), 0);
  raise notice 'leads still on showing: %', v_n;

  if v_n = 0 then
    return;
  end if;

  if v_n > 20 then
    raise exception 'refusing to repair % leads at once: the owner was told a handful at most, so this needs his word before it runs. ids: %',
      v_n, v_ids;
  end if;

  insert into public.lead_events (lead_id, event_type, actor_id, from_value, to_value, note, at)
  select s.lead_id, 'status_change', null, 'showing', 'meeting_set',
         '0596 repair (0230): the showing result was removed from the design and the status row was deleted; this lead was moved to meeting_set by the owner''s decision of 31 December 2026',
         now()
    from public.lead_state s
   where s.status_code = 'showing';

  update public.lead_state s
     set status_code = 'meeting_set',
         updated_at = now()
   where s.status_code = 'showing';

  raise notice 'moved % lead(s) from showing to meeting_set, each with a lead_events row: %', v_n, v_ids;
end
$repair$;
