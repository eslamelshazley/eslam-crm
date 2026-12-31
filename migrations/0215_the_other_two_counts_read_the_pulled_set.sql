-- ============================================================================
-- 0215_the_other_two_counts_read_the_pulled_set.sql
-- Status: applied on live, 2026-12-31.
-- What it does: the two shapes next to LLD-640 that were still counting the whole table.
--   1. crm_kpi_seller: no_answer and qualified get the same join to the pulled set that
--      answered got in 0202. A lead the seller called but was never handed cannot be a
--      no-answer of the batch or a qualified lead of it.
--   2. crm_overview: the rollup's answered column had no pulled set in its query at all, so
--      it counted every answered call in the window. It now builds the same pulled set
--      (batch rows plus distribution rows, restricted to the people in scope) and counts
--      answers over it, as a correlated subquery so calls and leads keep their present
--      meaning.
-- Closes: the LLD-640 adjacent shapes the owner asked to fix the same way. LLD-640 itself
-- is 0202.
-- Design references: M2, O-KPI-02.R1, O-OVER-01.R3
-- Dependencies: 0202 (crm_kpi_seller), 0119 (crm_overview)
-- Behaviour changes to check before deploy: no_answer and qualified can only go down, and
-- never above leads for the same seller and range; the overview rollup's answered drops to
-- answers on handed leads. The rollup's calls and leads columns are unchanged.
-- Reverse: 0202's crm_kpi_seller and 0119's crm_overview, applied again.
-- Selects that would block it: none - read-only functions are replaced.
-- ============================================================================

begin;

create or replace function public.crm_kpi_seller(
  p_from date,
  p_to date,
  p_scope text default 'company',
  p_id uuid default null)
returns jsonb
language plpgsql
security definer
set search_path = public
as $fn$
declare
  v_me uuid := auth.uid();
  v_from timestamptz := (p_from::timestamp at time zone 'Africa/Cairo');
  v_to timestamptz := ((p_to + 1)::timestamp at time zone 'Africa/Cairo');
  v_people uuid[];
  v_rows jsonb;
  v_totals jsonb;
  v_pool integer;
begin
  if v_me is null then
    raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
  end if;

  if coalesce(p_scope, 'company') = 'company' then
    if not public.is_company_wide() then
      raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
    end if;
    select array_agg(p.id) into v_people
      from public.profiles p
     where p.role_code = 'seller'
       and (p_id is null or p.id = p_id);
  elsif p_scope = 'team' then
    if not public.is_team_lead() then
      raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
    end if;
    if p_id is not null and not public.same_team(p_id) then
      raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
    end if;
    select array_agg(p.id) into v_people
      from public.profiles p
     where p.role_code = 'seller'
       and coalesce(p.team_lead_id, p.id) = public.my_team_lead_id()
       and (p_id is null or p.id = p_id);
  else
    raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
  end if;

  with people as (
    select p.id, p.full_name,
           case when p.active and p.deleted_at is null then 'active' else 'inactive' end as state
      from public.profiles p
     where p.id = any (coalesce(v_people, '{}'::uuid[]))
  ), pulled as (
    select l.id as lead_id, b.seller_id
      from public.batch_leads bl
      join public.batches b on b.id = bl.batch_id
      join public.leads l on l.id = bl.lead_id
     where bl.added_at >= v_from and bl.added_at < v_to
    union
    -- a distribution row is one row per move, so entity_id is null and the lead ids sit
    -- in detail.meta.leads; the receiver is detail.meta.to, not detail.to (0123).
    select l.id, (a.detail -> 'meta' ->> 'to')::uuid
      from public.audit_log a
      cross join lateral (
        select a.entity_id as lid where a.entity_id is not null
        union all
        select jsonb_array_elements_text(a.detail -> 'meta' -> 'leads')
      ) ids(lid)
      join public.leads l on l.id::text = ids.lid
     where a.action = 'distribution'
       and a.at >= v_from and a.at < v_to
       and (a.detail -> 'meta' ->> 'to') is not null
  ), calls as (
    select a.seller_id, a.lead_id, a.outcome
      from public.attempts a
     where a.attempted_at >= v_from and a.attempted_at < v_to
       and a.voided_at is null
  )
  select coalesce(jsonb_agg(row_to_json(t) order by t.full_name), '[]'::jsonb)
    into v_rows
    from (
      select pe.id as seller_id, pe.full_name, pe.state,
             (select count(*) from public.batches b
               where b.seller_id = pe.id and b.opened_at >= v_from and b.opened_at < v_to) as batches,
             (select count(distinct pu.lead_id) from pulled pu where pu.seller_id = pe.id) as leads,
             (select count(*) from calls c where c.seller_id = pe.id) as calls,
             (select count(distinct c.lead_id) from calls c
               join pulled pu on pu.seller_id = c.seller_id and pu.lead_id = c.lead_id
               where c.seller_id = pe.id and c.outcome <> 'no_answer') as answered,
             (select count(distinct c.lead_id) from calls c
               join pulled pu on pu.seller_id = c.seller_id and pu.lead_id = c.lead_id
               where c.seller_id = pe.id
                 and c.lead_id not in (select c2.lead_id from calls c2
                                        where c2.seller_id = pe.id and c2.outcome <> 'no_answer')) as no_answer,
             (select count(distinct c.lead_id) from calls c
               join pulled pu on pu.seller_id = c.seller_id and pu.lead_id = c.lead_id
               where c.seller_id = pe.id
                 and c.outcome in ('interested', 'meeting_set', 'future_potential')) as qualified,
             (select count(distinct s.lead_id) from public.lead_state s
               join public.leads l on l.id = s.lead_id
               where l.owner_id = pe.id and s.status_code = 'interested'
                 and s.callback_at >= v_from and s.callback_at < v_to) as followups,
             (select count(*) from public.meetings m
               where m.seller_id = pe.id and m.scheduled_at >= v_from and m.scheduled_at < v_to) as meetings,
             (select count(*) from public.meetings m
               where m.seller_id = pe.id and m.scheduled_at >= v_from and m.scheduled_at < v_to
                 and coalesce(m.held, false)) as held,
             (select count(*) from public.sales sa
               where sa.closing_seller_id = pe.id and sa.voided_at is null
                 and sa.sale_date >= p_from and sa.sale_date <= p_to) as sales,
             (select count(distinct bl.lead_id) from public.batch_leads bl
               join public.batches b on b.id = bl.batch_id
               where b.seller_id = pe.id and b.status = 'open') as open_batch_leads
        from people pe
    ) t;

  with calls as (
    select a.seller_id, a.lead_id, a.outcome
      from public.attempts a
     where a.attempted_at >= v_from and a.attempted_at < v_to
       and a.voided_at is null
  ), pulled as (
    select l.id as lead_id, b.seller_id
      from public.batch_leads bl
      join public.batches b on b.id = bl.batch_id
      join public.leads l on l.id = bl.lead_id
     where bl.added_at >= v_from and bl.added_at < v_to
       and b.seller_id = any (coalesce(v_people, '{}'::uuid[]))
    union
    -- same shape as crm_kpi_seller: one row per move, ids in detail.meta.leads,
    -- receiver in detail.meta.to (0123).
    select l.id, (a.detail -> 'meta' ->> 'to')::uuid
      from public.audit_log a
      cross join lateral (
        select a.entity_id as lid where a.entity_id is not null
        union all
        select jsonb_array_elements_text(a.detail -> 'meta' -> 'leads')
      ) ids(lid)
      join public.leads l on l.id::text = ids.lid
     where a.action = 'distribution'
       and a.at >= v_from and a.at < v_to
       and (a.detail -> 'meta' ->> 'to')::uuid = any (coalesce(v_people, '{}'::uuid[]))
  )
  select jsonb_build_object(
           'seller_id', null, 'full_name', null, 'state', null,
           'batches', (select count(*) from public.batches b
                        where b.seller_id = any (coalesce(v_people, '{}'::uuid[]))
                          and b.opened_at >= v_from and b.opened_at < v_to),
           'leads', (select count(distinct pu.lead_id) from pulled pu),
           'calls', (select count(*) from calls c where c.seller_id = any (coalesce(v_people, '{}'::uuid[]))),
           'answered', (select count(distinct c.lead_id) from calls c
                         where c.seller_id = any (coalesce(v_people, '{}'::uuid[]))
                           and c.outcome <> 'no_answer'),
           'no_answer', (select count(distinct c.lead_id) from calls c
                          where c.seller_id = any (coalesce(v_people, '{}'::uuid[]))
                            and c.lead_id not in (select c2.lead_id from calls c2
                                                   where c2.seller_id = any (coalesce(v_people, '{}'::uuid[]))
                                                     and c2.outcome <> 'no_answer')),
           'qualified', (select count(distinct c.lead_id) from calls c
                          where c.seller_id = any (coalesce(v_people, '{}'::uuid[]))
                            and c.outcome in ('interested', 'meeting_set', 'future_potential')),
           'followups', (select count(distinct s.lead_id) from public.lead_state s
                          join public.leads l on l.id = s.lead_id
                          where l.owner_id = any (coalesce(v_people, '{}'::uuid[]))
                            and s.status_code = 'interested'
                            and s.callback_at >= v_from and s.callback_at < v_to),
           'meetings', (select count(*) from public.meetings m
                         where m.seller_id = any (coalesce(v_people, '{}'::uuid[]))
                           and m.scheduled_at >= v_from and m.scheduled_at < v_to),
           'held', (select count(*) from public.meetings m
                     where m.seller_id = any (coalesce(v_people, '{}'::uuid[]))
                       and m.scheduled_at >= v_from and m.scheduled_at < v_to
                       and coalesce(m.held, false)),
           'sales', (select count(*) from public.sales sa
                      where sa.closing_seller_id = any (coalesce(v_people, '{}'::uuid[]))
                        and sa.voided_at is null
                        and sa.sale_date >= p_from and sa.sale_date <= p_to),
           'open_batch_leads', (select count(distinct bl.lead_id) from public.batch_leads bl
                                 join public.batches b on b.id = bl.batch_id
                                 where b.seller_id = any (coalesce(v_people, '{}'::uuid[]))
                                   and b.status = 'open'))
    into v_totals;

  select count(*) into v_pool
    from public.leads l
   where l.owner_id is null
     and coalesce(l.is_dnc, false) = false;

  return jsonb_build_object(
    'range', jsonb_build_object('from', p_from, 'to', p_to),
    'pool', jsonb_build_object('size', v_pool),
    'rows', v_rows,
    'totals', v_totals);
end $fn$;

grant execute on function public.crm_kpi_seller(date, date, text, uuid) to authenticated;
revoke execute on function public.crm_kpi_seller(date, date, text, uuid) from public, anon;

CREATE OR REPLACE FUNCTION public.crm_overview(p_scope text DEFAULT 'company'::text, p_id uuid DEFAULT NULL::uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_me uuid := auth.uid();
  v_from timestamptz := now() - interval '168 hours';
  v_to timestamptz := now();
  v_people uuid[];
  v_company boolean := false;
  v_newest jsonb;
  v_rollup jsonb;
  v_teams jsonb;
  v_late jsonb;
  v_silent jsonb;
  v_lock integer;
begin
  if v_me is null then
    raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
  end if;

  if coalesce(p_scope, 'company') = 'company' then
    if not public.is_company_wide() then
      raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
    end if;
    v_company := true;
    select array_agg(p.id) into v_people from public.profiles p
     where p.role_code = 'seller' and (p_id is null or p.id = p_id);
  elsif p_scope = 'team' then
    if not public.is_team_lead() then
      raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
    end if;
    select array_agg(p.id) into v_people from public.profiles p
     where p.role_code = 'seller'
       and coalesce(p.team_lead_id, p.id) = public.my_team_lead_id()
       and (p_id is null or p.id = p_id);
  elsif p_scope = 'mine' then
    v_people := array[v_me];
  else
    raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
  end if;

  select coalesce(jsonb_agg(jsonb_build_object(
           'lead_id', t.id, 'full_name', t.full_name, 'phone_e164', t.phone_e164,
           'project', t.project, 'owner_id', t.owner_id,
           'pool_flag', t.pool_flag, 'entered_at', t.entered_at,
           'status_code', t.status_code) order by t.entered_at desc), '[]'::jsonb)
    into v_newest
    from (
      select l.id, l.full_name, l.phone_e164, l.project, l.owner_id, l.pool_flag,
             l.entered_at, coalesce(s.status_code, 'new') as status_code
        from public.leads l
        left join public.lead_state s on s.lead_id = l.id
       where v_people is null or l.owner_id = any (v_people) or l.owner_id is null
       order by l.entered_at desc
       limit 5
    ) t;

  -- rollup: one row per seller who called this week, [name, calls, distinct leads,
  -- answered], ordered by calls, which is how the screen sorts and draws it.
  -- The pulled set, the same shape crm_kpi_seller builds: the batch rows of the window
  -- plus the distribution rows, so "answered" counts answers on leads the seller was
  -- actually handed (LLD-640).
  with pulled as (
    select l.id as lead_id, b.seller_id
      from public.batch_leads bl
      join public.batches b on b.id = bl.batch_id
      join public.leads l on l.id = bl.lead_id
     where bl.added_at >= v_from and bl.added_at < v_to
       and (v_people is null or b.seller_id = any (v_people))
    union
    select l.id, (a.detail -> 'meta' ->> 'to')::uuid
      from public.audit_log a
      cross join lateral (
        select a.entity_id as lid where a.entity_id is not null
        union all
        select jsonb_array_elements_text(a.detail -> 'meta' -> 'leads')
      ) ids(lid)
      join public.leads l on l.id::text = ids.lid
     where a.action = 'distribution'
       and a.at >= v_from and a.at < v_to
       and (a.detail -> 'meta' ->> 'to') is not null
  )
  select coalesce(jsonb_agg(jsonb_build_array(t.full_name, t.calls, t.leads, t.answered)
                            order by t.calls desc), '[]'::jsonb)
    into v_rollup
    from (
      select p.full_name,
             count(*) as calls,
             count(distinct a.lead_id) as leads,
             (select count(distinct a2.lead_id)
                from public.attempts a2
                join pulled pu on pu.seller_id = a2.seller_id and pu.lead_id = a2.lead_id
               where a2.seller_id = a.seller_id
                 and a2.attempted_at >= v_from and a2.attempted_at < v_to
                 and a2.voided_at is null
                 and a2.outcome is not null and a2.outcome <> 'no_answer') as answered
        from public.attempts a
        join public.profiles p on p.id = a.seller_id
       where a.attempted_at >= v_from and a.attempted_at < v_to
         and a.voided_at is null
         and (v_people is null or a.seller_id = any (v_people))
       group by p.full_name, a.seller_id
    ) t;

  -- teams: the company view only, [team lead name, leads, calls], with the leads that
  -- belong to nobody shown as the pool.
  if v_company then
    select coalesce(jsonb_agg(jsonb_build_array(t.name, t.leads, t.calls) order by t.leads desc), '[]'::jsonb)
      into v_teams
      from (
        select coalesce(tl.full_name, 'البول العام') as name,
               count(distinct l.id) as leads,
               (select count(*) from public.attempts a2
                  join public.profiles p2 on p2.id = a2.seller_id
                 where a2.attempted_at >= v_from and a2.attempted_at < v_to
                   and a2.voided_at is null
                   and coalesce(p2.team_lead_id, p2.id) is not distinct from tl.id) as calls
          from public.leads l
          left join public.profiles sp on sp.id = l.owner_id
          left join public.profiles tl on tl.id = coalesce(sp.team_lead_id, sp.id)
         where l.owner_id is not null
         group by tl.id, tl.full_name
      ) t;
  else
    v_teams := '[]'::jsonb;
  end if;

  -- exceptions.late: the follow-ups whose callback time has passed, [lead, seller, at].
  select coalesce(jsonb_agg(jsonb_build_array(t.full_name, t.seller_name, t.callback_at)
                            order by t.callback_at), '[]'::jsonb)
    into v_late
    from (
      select l.full_name, coalesce(p.full_name, '—') as seller_name, s.callback_at
        from public.lead_state s
        join public.leads l on l.id = s.lead_id
        left join public.profiles p on p.id = l.owner_id
       where s.callback_at is not null and s.callback_at < now()
         and (v_people is null or l.owner_id = any (v_people))
       order by s.callback_at
       limit 200
    ) t;

  -- exceptions.silent: active sellers in scope with no call today, by name.
  select coalesce(jsonb_agg(p.full_name order by p.full_name), '[]'::jsonb)
    into v_silent
    from public.profiles p
   where p.role_code = 'seller'
     and p.active
     and p.deleted_at is null
     and (v_people is null or p.id = any (v_people))
     and not exists (select 1 from public.attempts a
                      where a.seller_id = p.id
                        and a.attempted_at >= date_trunc('day', now())
                        and a.voided_at is null);

  select coalesce(s.lock_hours, 48) into v_lock from public.settings s where s.id = 1;

  return jsonb_build_object(
    'pool', (select count(*) from public.leads l
              where l.owner_id is null and coalesce(l.is_dnc, false) = false),
    'calls', (select count(*) from public.attempts a
               where a.attempted_at >= v_from and a.attempted_at < v_to
                 and a.voided_at is null
                 and (v_people is null or a.seller_id = any (v_people))),
    'qualified', (select count(distinct a.lead_id) from public.attempts a
                   where a.attempted_at >= v_from and a.attempted_at < v_to
                     and a.voided_at is null
                     and a.outcome in ('interested', 'meeting_set', 'future_potential')
                     and (v_people is null or a.seller_id = any (v_people))),
    'meetings', (select count(*) from public.meetings m
                  where m.scheduled_at >= v_from and m.scheduled_at < v_to
                    and (v_people is null or m.seller_id = any (v_people))),
    'openBatches', (select count(*) from public.batches b
                     where b.closed_at is null
                       and (v_people is null or b.seller_id = any (v_people))),
    'owned', (select count(*) from public.leads l
               where l.owner_id is not null
                 and (v_people is null or l.owner_id = any (v_people))),
    'newest', v_newest,
    'rollup', v_rollup,
    'teams', v_teams,
    'poolWait', jsonb_build_object(
      'count', (select count(*) from public.leads l
                 where l.owner_id is null and coalesce(l.is_dnc, false) = false),
      'oldest', (select coalesce(round(max(extract(epoch from (now() - coalesce(l.pool_entered_at, l.entered_at))) / 86400)::numeric, 1), 0)
                   from public.leads l
                  where l.owner_id is null and coalesce(l.is_dnc, false) = false),
      'neverPulled', (select count(*) from public.leads l
                       where l.owner_id is null and coalesce(l.pull_count, 0) = 0),
      'neverCalled', (select count(*) from public.leads l
                       where l.owner_id is null
                         and not exists (select 1 from public.attempts a where a.lead_id = l.id))),
    'exceptions', jsonb_build_object(
      'late', v_late,
      'silent', v_silent,
      'pastMeetings', (select count(*) from public.meetings m
                        where m.scheduled_at < now() and coalesce(m.held, false) = false
                          and (v_people is null or m.seller_id = any (v_people))),
      'longOpen', (select count(*) from public.batches b
                    where b.closed_at is null
                      and b.opened_at < now() - make_interval(hours => v_lock)
                      and (v_people is null or b.seller_id = any (v_people))),
      'lockHours', v_lock));
end $function$;

grant execute on function public.crm_overview(text, uuid) to authenticated;
revoke execute on function public.crm_overview(text, uuid) from public, anon;

commit;
