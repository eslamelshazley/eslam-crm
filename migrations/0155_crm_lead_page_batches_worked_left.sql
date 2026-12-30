-- ============================================================================
-- 0155_crm_lead_page_batches_worked_left.sql
-- Status: applied on live, 2026-12-31.
-- What it does: the worked and left figures on the manager's batches tab, computed
-- from the joins the rule names instead of from batch_leads.closed_at alone.
--   LLD-505  a batch's pool count is its leads joined to `suppression` and
--            `lead_state`, so a blocked number or a lead already worked leaves the
--            count the admin sees for that batch
-- The row points at app.js:5129-5138, which is the screen's own count. The design's
-- reader for that screen is crm_lead_page(p_tab => 'batches') (LLD.md 5.7.1), and
-- 0119:1340-1358 builds the same two figures the same way — closed_at and nothing
-- else — so fixing only the screen would leave the function disagreeing with it, which
-- is the disagreement LLD-573 forbids. This file fixes the function; the screen's half
-- is then one line, calling this tab instead of the three table reads it does today.
--
-- worked = the link is closed, or the lead carries a non-voided attempt, or its
--          lead_state has moved off 'new' (5.7.1: "leads with a result or a non-voided
--          attempt")
-- left   = the link is open, the number is not in suppression, and the lead has no
--          non-voided attempt and no result yet
-- A suppressed lead with no attempt lands in neither column, which is the rule's own
-- wording: a blocked number leaves the count.
--
-- The same branch carries a second defect, found by running it: the scope predicate the
-- function builds for the leads tabs is written against `l.owner_id`, and the batches
-- query has no `l` alias, so `crm_lead_page(p_tab => 'batches')` fails on every call
-- with "missing FROM-clause entry for table l". The branch now builds its own predicate
-- against `b.seller_id`. The tab has never worked, so nothing that works today changes.
--
-- The body is 0119:1289-1450 verbatim apart from those two subqueries. Every other tab
-- — batch, mine, team, follow, meeting, campaign — is untouched, and the pagination
-- tail is untouched.
-- ============================================================================

begin;

create or replace function public.crm_lead_page(
  p_tab text,
  p_scope text default 'mine',
  p_scope_id uuid default null,
  p_ref uuid default null,
  p_cursor jsonb default null,
  p_limit int default 300)
returns jsonb
language plpgsql
security invoker
set search_path = public
as $fn$
declare
  v_me uuid := auth.uid();
  v_limit integer := greatest(1, least(coalesce(p_limit, 300), 500));
  v_scope text;
  v_pred text;
  v_col text;
  v_out text;
  v_type text := 'timestamptz';
  v_dir text := 'desc';
  v_key text;
  v_id uuid;
  v_cur text := '';
  v_sql text;
  v_rows jsonb := '[]'::jsonb;
  v_total integer := 0;
  v_next jsonb;
begin
  if v_me is null then
    raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
  end if;

  if p_cursor is not null
     and jsonb_typeof(p_cursor) = 'array'
     and jsonb_array_length(p_cursor) = 2 then
    v_key := p_cursor ->> 0;
    v_id := (p_cursor ->> 1)::uuid;
  end if;

  v_scope := case coalesce(p_scope, 'mine')
    when 'mine' then format('l.owner_id = %L::uuid', v_me)
    when 'team' then format(
      '(l.owner_id = %L::uuid or l.owner_id in (select p.id from public.profiles p where coalesce(p.team_lead_id, p.id) = %L::uuid))',
      coalesce(p_scope_id, v_me), public.my_team_lead_id())
    when 'company' then case
      when p_scope_id is null then 'true'
      else format('l.owner_id = %L::uuid', p_scope_id) end
    else 'false'
  end;

  if p_tab = 'batches' then
    /* The scope predicate the function builds above is written against the leads
       query — `l.owner_id = ...` — and the batches query has no `l` in it, so the tab
       has never run: it fails with "missing FROM-clause entry for table l" on every
       call. This branch builds its own predicate against `b`. That is the second
       defect this file closes in the same branch. */
    if public.is_company_wide() then
      v_scope := 'true';
    elsif public.is_team_lead() then
      v_scope := format('(b.seller_id = %1$L::uuid or b.seller_id in (select p.id from public.profiles p where coalesce(p.team_lead_id, p.id) = %1$L::uuid))', v_me);
    else
      v_scope := format('b.seller_id = %L::uuid', v_me);
    end if;

    execute format($q$
      select coalesce(jsonb_agg(row_to_json(t) order by t.opened_at desc), '[]'::jsonb)
        from (
          select b.id as batch_id, b.seller_id, p.full_name as seller_name,
                 coalesce(b.size, 0) as size, b.status as state, b.opened_at, b.closed_at,
                 (select count(*)
                    from public.batch_leads bl
                    join public.leads l on l.id = bl.lead_id
                   where bl.batch_id = b.id
                     and (bl.closed_at is not null
                          or exists (select 1 from public.attempts a
                                      where a.lead_id = l.id and a.voided_at is null)
                          or exists (select 1 from public.lead_state s
                                      where s.lead_id = l.id and s.status_code <> 'new'))) as worked,
                 (select count(*)
                    from public.batch_leads bl
                    join public.leads l on l.id = bl.lead_id
                   where bl.batch_id = b.id
                     and bl.closed_at is null
                     and not exists (select 1 from public.suppression sp
                                      where sp.phone_e164 = l.phone_e164)
                     and not exists (select 1 from public.attempts a
                                      where a.lead_id = l.id and a.voided_at is null)
                     and not exists (select 1 from public.lead_state s
                                      where s.lead_id = l.id and s.status_code <> 'new')) as left
            from public.batches b
            left join public.profiles p on p.id = b.seller_id
           where %s
           order by b.opened_at desc
           limit %s
        ) t
    $q$, v_scope, v_limit) into v_rows;

    return jsonb_build_object('rows', v_rows, 'next_cursor', null,
                              'total', coalesce(jsonb_array_length(v_rows), 0));
  end if;

  case p_tab
    when 'batch' then
      if p_ref is not null then
        v_pred := format('l.id in (select bl.lead_id from public.batch_leads bl where bl.batch_id = %L::uuid)', p_ref);
      else
        v_pred := format($q$((l.id in (select bl.lead_id from public.batch_leads bl
                                        join public.batches b on b.id = bl.batch_id
                                       where b.status = 'open' and b.seller_id = %L::uuid
                                         and bl.closed_at is null))
                              or (l.owner_id = %L::uuid
                                  and not exists (select 1 from public.lead_state s2 where s2.lead_id = l.id)))$q$,
                           v_me, v_me);
      end if;
      v_col := 'l.entered_at';
      v_dir := 'desc';
    when 'owned' then
      v_pred := v_scope;
      v_col := 'l.entered_at';
      v_dir := 'desc';
    when 'follow' then
      v_pred := format('(%s) and s.status_code = %L and s.callback_at is not null', v_scope, 'interested');
      v_col := 's.callback_at';
      v_dir := 'asc';
    when 'meeting' then
      v_pred := format('(%s) and s.status_code = %L', v_scope, 'meeting_set');
      v_col := 'm.scheduled_at';
      v_dir := 'asc';
    when 'held' then
      v_pred := format('(%s) and coalesce(m.held, false)', v_scope);
      v_col := 'm.scheduled_at';
      v_dir := 'desc';
    when 'future' then
      v_pred := format('(%s) and s.status_code = %L', v_scope, 'future_potential');
      v_col := 'l.entered_at';
      v_dir := 'desc';
    when 'campaign' then
      v_pred := format($q$(%s) and exists (select 1 from public.lead_labels ll
                                             join public.labels lb on lb.id = ll.label_id
                                            where ll.lead_id = l.id and lb.kind = 'campaign')$q$, v_scope);
      v_col := 'l.entered_at';
      v_dir := 'desc';
    else
      raise exception 'unknown tab: %', p_tab;
  end case;

  v_out := case v_col
             when 's.callback_at' then 'callback_at'
             when 'm.scheduled_at' then 'meeting_at'
             else 'entered_at' end;

  if v_id is not null then
    if v_dir = 'desc' then
      v_cur := format(
        $c$ and ((%1$s is null and %2$L is null and l.id < %3$L::uuid)
                 or (%1$s is null and %2$L is not null and false)
                 or (%1$s is not null and (%2$L is null
                      or %1$s < %2$L::%4$s
                      or (%1$s = %2$L::%4$s and l.id < %3$L::uuid))))$c$,
        v_col, v_key, v_id, v_type);
    else
      v_cur := format(
        $c$ and ((%1$s is null and %2$L is null and l.id > %3$L::uuid)
                 or (%1$s is null and %2$L is not null and false)
                 or (%1$s is not null and (%2$L is null
                      or %1$s > %2$L::%4$s
                      or (%1$s = %2$L::%4$s and l.id > %3$L::uuid))))$c$,
        v_col, v_key, v_id, v_type);
    end if;
  end if;

  execute format('select count(*) from public.leads l
                    left join public.lead_state s on s.lead_id = l.id
                    left join public.meetings m on m.lead_id = l.id
                   where %s', v_pred) into v_total;

  execute format($q$
    select coalesce(jsonb_agg(row_to_json(t) order by %s), '[]'::jsonb)
      from (
        select l.id as lead_id, l.full_name, l.phone_e164, l.project, l.owner_id,
               pr.full_name as owner_name,
               coalesce(s.status_code, 'new') as status_code,
               s.callback_at, m.scheduled_at as meeting_at,
               coalesce(m.held, false) as meeting_held,
               coalesce(l.attempt_count, 0) as attempt_count,
               coalesce(l.pull_count, 0) as pull_count,
               l.last_attempt_at, l.entered_at,
               coalesce(l.is_dnc, false) as is_dnc,
               coalesce(greatest(extract(epoch from (now() - s.callback_at)), 0), 0)::integer as late_seconds,
               coalesce((select jsonb_agg(lb.name order by lb.name)
                           from public.lead_labels ll
                           join public.labels lb on lb.id = ll.label_id
                          where ll.lead_id = l.id), '[]'::jsonb) as labels
          from public.leads l
          left join public.lead_state s on s.lead_id = l.id
          left join public.meetings m on m.lead_id = l.id
          left join public.profiles pr on pr.id = l.owner_id
         where %s %s
         order by %s %s nulls last, l.id %s
         limit %s
      ) t
  $q$, v_out, v_pred, v_cur, v_col, v_dir, v_dir, v_limit) into v_rows;

  if jsonb_array_length(v_rows) = v_limit then
    v_next := jsonb_build_array((v_rows -> -1) ->> v_out, (v_rows -> -1) ->> 'lead_id');
  end if;

  return jsonb_build_object('rows', v_rows, 'next_cursor', v_next, 'total', v_total);
end $fn$;

commit;

-- reverse
-- begin;
--   -- re-apply 0119's crm_lead_page, which counts batch_leads.closed_at only
-- commit;
