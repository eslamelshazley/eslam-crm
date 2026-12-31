-- ============================================================================
-- 0241_the_batch_tab_admits_a_handed_over_lead.sql
-- Status: new, not applied
-- What it does: widens the seller's batch tab in crm_lead_page so it admits a lead the seller
-- owns that sits in no open batch row. Until now the tab admitted a lead only if it was in a
-- row of the seller's open batch, or owned by the seller with no lead_state row at all.
--
-- Why it has to change (LLD-761): a lead handed over by a team lead opens no batch (0240) and
-- always has a lead_state row, because it existed before it was handed over. Under the old
-- predicate the design's own version hides every handed-over lead from the only screen the
-- seller works from.
--
-- What it still refuses, which is the risk of any widening here:
--   - a lead owned by someone else: the arm tests l.owner_id = the caller
--   - a lead sitting in another seller's open batch: that row is open, so the subquery finds it
--     and the arm is false
--   - a lead in the caller's own open batch is admitted by the first arm, as before
--
-- Closes: LLD-761 (the screen half).
-- Design references: LLD-761, LLD-931 (the tab), S-PIPE-16.R2
-- Dependencies: 0188 (this body), 0240 (the handover that makes it necessary)
-- Behaviour changes to check before deploy
--   1. A seller's batch tab now shows the leads handed over to them. That is the point.
--   2. A lead the seller still owns after one of their own batches closed also qualifies - it
--      sits in a closed row, not an open one. close_batch releases the leads it does not keep
--      (owner_id = null), so what remains are the worked ones it keeps: interested, meeting_set,
--      won and the rest of that list. They will now appear on the batch tab next to the open
--      batch. If that is not wanted, the narrower arm is one clause - also require that the lead
--      was never in a batch of this seller's own:
--        and not exists (select 1 from public.batch_leads bl3
--                          join public.batches b3 on b3.id = bl3.batch_id
--                         where bl3.lead_id = l.id and b3.seller_id = %L::uuid)
--      It is not in this file because the ruling was "a lead the seller owns that sits in no open
--      batch row", and this note is the measurement, not a second reading of it.
-- Reverse:
--   drop function if exists public.crm_lead_in_open_batch(uuid);
--   -- and 0188's definition of crm_lead_page, applied again.
-- Selects that would block it: none - a function body is replaced. To see the difference for one
-- seller before deploying:
--   select count(*) filter (where exists (select 1 from public.batch_leads bl
--                                           join public.batches b on b.id = bl.batch_id
--                                          where bl.lead_id = l.id and bl.closed_at is null
--                                            and b.status = 'open'))
--        + count(*) filter (where not exists (select 1 from public.lead_state s where s.lead_id = l.id))
--          as today,
--          count(*) as widened
--     from public.leads l where l.owner_id = '<seller uuid>';
-- ============================================================================

begin;

-- ----------------------------------------------------------------------------
-- the fact the widened arm turns on, asked where the caller's RLS cannot change the answer
--
-- crm_lead_page is not security definer: it runs as the seller. A subquery over batch_leads and
-- batches therefore only sees the seller's own batch, so "not exists (open row)" is true for a
-- lead sitting in somebody else's open batch - measured, not supposed. This helper asks the same
-- question as the definer, which is the table owner and so is not subject to those policies.
-- ----------------------------------------------------------------------------

create or replace function public.crm_lead_in_open_batch(p_lead uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $fn$
  select exists (select 1
                   from public.batch_leads bl
                   join public.batches b on b.id = bl.batch_id
                  where bl.lead_id = p_lead
                    and bl.closed_at is null
                    and b.status = 'open');
$fn$;

revoke execute on function public.crm_lead_in_open_batch(uuid) from public, anon;
grant execute on function public.crm_lead_in_open_batch(uuid) to authenticated;

CREATE OR REPLACE FUNCTION public.crm_lead_page(p_tab text, p_scope text DEFAULT 'mine'::text, p_scope_id uuid DEFAULT NULL::uuid, p_ref uuid DEFAULT NULL::uuid, p_cursor jsonb DEFAULT NULL::jsonb, p_limit integer DEFAULT 300)
 RETURNS jsonb
 LANGUAGE plpgsql
 SET search_path TO 'public'
AS $function$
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
        /* LLD-761: a handed-over lead is in the seller's list, not in a batch, and it always
           has a lead_state row because it existed before it was handed over. The old second arm
           asked for the opposite - no lead_state row at all, which only a hand-added lead has -
           so the design's own version would have hidden every handed-over lead from the only
           screen the seller works from.
           The arm now admits a lead the seller owns that sits in no OPEN batch row, and the
           question is asked through crm_lead_in_open_batch, not as a subquery here. This
           function runs with the caller's rights, so a subquery over batch_leads and batches
           answers "in no open batch row THAT I CAN SEE" - and a seller cannot see another
           seller's batch. Measured on the chain: written as a subquery, a lead owned by a4 and
           sitting in a6's open batch was admitted to a4's tab, which is exactly what must not
           happen. The definer helper sees the row and refuses it.
           What the arm still refuses: a lead owned by someone else (l.owner_id is the seller),
           and a lead sitting in any open batch row, whose own or another seller's. */
        v_pred := format($q$((l.id in (select bl.lead_id from public.batch_leads bl
                                        join public.batches b on b.id = bl.batch_id
                                       where b.status = 'open' and b.seller_id = %L::uuid
                                         and bl.closed_at is null))
                              or (l.owner_id = %L::uuid
                                  and not public.crm_lead_in_open_batch(l.id)))$q$,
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
      raise exception 'refused:%', 'unknown_tab' using errcode = 'P0001';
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
end $function$;

commit;
