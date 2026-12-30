-- ============================================================================
-- 0202_the_answered_count_joins_the_batch.sql
-- Status: applied on live, 2026-12-31.
-- What it does: crm_kpi_seller's `answered` was "distinct leads the seller called with
-- an outcome other than no_answer" over every attempt in the range, with no join to the
-- pulled set in the same query. A lead the seller called but was never handed cannot be
-- an answered lead of the batch, so the count could exceed `leads` and flattered anyone
-- working outside their batch. The subquery now joins `pulled` on (seller_id, lead_id),
-- which is the set M2 defines: distinct leads of the pulled set with at least one
-- non-voided attempt in the range whose outcome is not no_answer.
-- Closes: LLD-640.
-- Design references: M2, O-KPI-02.R1
-- Dependencies: 0119 (this body)
-- Behaviour changes to check before deploy: `answered` can only go down, and never above
-- `leads` for the same seller and range. `no_answer` and `qualified` in the same row keep
-- their present shape; see the note at the end of this file.
-- Reverse: 0119's definition of the same function, applied again.
-- Selects that would block it: none - a read-only function is replaced.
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
               where c.seller_id = pe.id
                 and c.lead_id not in (select c2.lead_id from calls c2
                                        where c2.seller_id = pe.id and c2.outcome <> 'no_answer')) as no_answer,
             (select count(distinct c.lead_id) from calls c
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

commit;

-- ============================================================================
-- Left alone on purpose: `no_answer` and `qualified` in the same row, and the `answered`
-- column of crm_overview's rollup (0119:2314), are built the same way and do not join the
-- pulled set either. LLD-640 names `answered` on the seller row, and the overview rollup
-- has no pulled set in its query at all, so both are a separate decision rather than a
-- line in this file.
-- ============================================================================
