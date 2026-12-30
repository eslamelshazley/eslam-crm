-- ============================================================================
-- 0181_the_pool_comes_in_buckets.sql
--
-- Status: applied on the scratch chain only. Not deployed, not pushed.
--
-- What it does
--   Adds the buckets tab the distribution screen reads. The design routes it through
--   crm_lead_page, so it is a tab there and not a function of its own: one bucket per
--   list that still holds an unassigned lead, one per campaign label, one «إدخال يدوي»
--   for a lead with neither, one «رجع من البول» for a lead a seller gave back, and the
--   cooling count on its own line because a cooling lead is in no bucket.
--
-- Closes
--   LLD-931  the pool is bucketed by source, in the design's order, with its counts
--
-- Design references
--   O-DIST-01.R1, O-DIST-05.R1, decision X11, 5.7 (the distribution screen)
--
-- Dependencies
--   0168 (crm_lead_page as it stands), 0081 (lists, labels, lead_labels)
--
-- Behaviour changes to check before deploy
--   1. A new p_tab value, 'buckets'. Nothing that exists today calls it, so nothing
--      changes for an existing caller; a screen that wants the buckets now has them.
--   2. A lead can be in two buckets on purpose — a returned lead that came from a list
--      is in that list's bucket and in «رجع من البول». That is how the design states
--      them, and the screen's selection is the sum of the ticks.
--   3. A cooling lead is excluded from every bucket and counted in 'cooling'.
-- ============================================================================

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

  -- LLD-612: p_scope_id narrows a company or a team scope to one seller. The team
  -- branch used to put p_scope_id where the team lead's id belongs, so a team lead
  -- asking for one seller was handed the whole team, the opposite of narrowing.
  v_scope := case coalesce(p_scope, 'mine')
    when 'mine' then format('l.owner_id = %L::uuid', v_me)
    when 'team' then format(
      '(l.owner_id in (select p.id from public.profiles p where coalesce(p.team_lead_id, p.id) = %L::uuid)%s)',
      public.my_team_lead_id(),
      case when p_scope_id is null then ''
           else format(' and l.owner_id = %L::uuid', p_scope_id) end)
    when 'company' then case
      when p_scope_id is null then 'true'
      else format('l.owner_id = %L::uuid', p_scope_id) end
    else 'false'
  end;

  -- LLD-931: the distribution screen's buckets. A bucket is a source, not an age:
  -- one per list that still holds an unassigned lead, one per campaign label, one
  -- «إدخال يدوي» for a lead with neither, and one «رجع من البول» for a lead a seller
  -- held and gave back. A cooling lead is in no bucket and is counted on its own line.
  if p_tab = 'buckets' then
    execute format($b$
      with pool as (
        select l.id, l.list_id, l.source_campaign_id,
               coalesce(l.pull_count, 0) as pull_count
          from public.leads l
         where l.owner_id is null
           and not coalesce(l.is_dnc, false)
           and not coalesce(l.is_test, false)
           and (l.pool_clock_at is null or l.pool_clock_at <= now())
      ), camp as (
        select p.id, (array_agg(lb.id order by lb.name))[1] as label_id
          from pool p
          join public.lead_labels ll on ll.lead_id = p.id
          join public.labels lb on lb.id = ll.label_id and lb.kind = 'campaign'
         group by p.id
      )
      select jsonb_build_object(
        'buckets', coalesce((select jsonb_agg(jsonb_build_object('kind', x.kind, 'id', x.id, 'name', x.x_name, 'count', x.count) order by x.x_ord, x.x_name) from (
             select 1 as x_ord, ls.name as x_name, 'list' as kind, ls.id::text as id,
                    count(p.id) as count
               from pool p join public.lists ls on ls.id = p.list_id
              group by ls.id, ls.name
             union all
             select 2, lb.name, 'campaign', lb.id::text, count(c.id)
               from camp c join public.labels lb on lb.id = c.label_id
              group by lb.id, lb.name
             union all
             select 3, 'إدخال يدوي', 'manual', null, count(*)
               from pool p
              where p.list_id is null and not exists (select 1 from camp c where c.id = p.id)
             union all
             select 4, 'رجع من البول', 'returned', null, count(*)
               from pool p where p.pull_count > 0
           ) x), '[]'::jsonb),
        'cooling', (select count(*) from public.leads l
                     where l.owner_id is null
                       and not coalesce(l.is_dnc, false)
                       and not coalesce(l.is_test, false)
                       and l.pool_clock_at is not null
                       and l.pool_clock_at > now())
      )
    $b$) into v_rows;
    return jsonb_build_object('rows', '[]'::jsonb, 'next_cursor', null,
                              'total', 0, 'buckets', v_rows -> 'buckets',
                              'cooling', v_rows -> 'cooling');
  end if;

  if p_tab = 'batches' then
    /* The scope predicate the function builds above is written against the leads
       query — `l.owner_id = ...` — and the batches query has no `l` in it, so the tab
       has never run: it fails with "missing FROM-clause entry for table l" on every
       call. This branch builds its own predicate against `b`. That is the second
       defect this file closes in the same branch. */
    if public.is_company_wide() then
      v_scope := case when p_scope_id is null then 'true'
                      else format('b.seller_id = %L::uuid', p_scope_id) end;
    elsif public.is_team_lead() then
      v_scope := format('(b.seller_id in (select p.id from public.profiles p where coalesce(p.team_lead_id, p.id) = %1$L::uuid)%2$s)',
                        v_me,
                        case when p_scope_id is null then ''
                             else format(' and b.seller_id = %L::uuid', p_scope_id) end);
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

-- ============================================================================
-- reverse
--
--   re-apply 0168:30-290, whose crm_lead_page has no 'buckets' tab.
-- ============================================================================
