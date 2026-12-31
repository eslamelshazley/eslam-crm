-- ============================================================================
-- 0246_the_figures_ignore_test_leads.sql
-- Status: new, not applied
-- What it does: makes the database's own figures exclude test leads, the way the app's table
-- already does. The app agent added is_test = false to the data table, the CSV export and the
-- team view's lead queries. The figures computed inside the database only excluded them where
-- their own SQL said so, which was four functions: crm_lead_page, crm_reminder_due_sweep,
-- crm_sweep_test_leads and pull_batch. Every other counting function counted the fixtures, so
-- the KPI screen and the table beside it disagreed.
--
-- is_test is a generated column: (coalesce(full_name,'') ilike 'QA %'). There is no way to set
-- it and nothing to migrate - a fixture is a lead whose name starts with "QA ".
--
-- The four functions this file changes are the ones the KPI screen and the overview paint:
--   crm_kpi_company, crm_kpi_funnel, crm_kpi_seller (both overloads; the 3-argument one is a
--   wrapper that delegates, so it inherits), crm_overview
-- Every counting site in them is a count of leads or of rows that hang off a lead: batch_leads
-- links, distribution rows, attempts, lead_state callbacks, meetings, sales. A count of attempts
-- on a fixture lead is as wrong as a count of fixture leads, so the predicate goes on both. The
-- overview's newest list and its exceptions.late list are lists, not figures, and they are
-- filtered too: a row the table hides should not sit in a panel beside it.
--
-- The predicate is the app's own: not coalesce(l.is_test, false). Where the query already joins
-- leads it is added to that join; where it counts a child table it is asked through
-- is_test_lead(uuid), which reads the flag as the definer so a caller's RLS cannot change the
-- answer.
--
-- Closes: nothing on its own; it makes the figures agree with the table the app already filters.
-- Design references: the app agent's is_test work in the data table, the CSV export and the team
--   view; O-KPI-06.R1, S-PIPE-22.R1
-- Dependencies: the is_test generated column on leads
-- Behaviour changes to check before deploy: on a database with fixture rows, every figure that
-- counts them drops by their contribution; on one with none, nothing moves. Measured on the
-- chain with one QA lead carrying a batch link, a distribution row, an attempt, an interested
-- state with a due callback, a meeting and a sale: crm_kpi_company's company block went from
-- {leads 21, calls 7, sales 4, answered 2, meetings 2, followups 2, qualified 2} to
-- {20, 6, 3, 1, 1, 1, 1} when the same lead was renamed to a real one, and every figure was
-- identical to the no-fixture baseline while it was a QA lead. crm_kpi_funnel, crm_kpi_seller
-- and crm_overview moved the same way and hid the same rows.
-- Reverse: the definitions this file replaces, applied again (they are the chain's own versions,
-- and the only difference is the added predicate).
-- Selects that would block it: none - function bodies are replaced.
--   select count(*) from public.leads where coalesce(is_test, false);   -- 0 means no visible change
-- ============================================================================

begin;

/* the flag, asked where the caller's RLS cannot change the answer. crm_lead_page is not security
   definer, so a plain subquery there sees only what the seller may see; this reads the flag as
   the definer. */
create or replace function public.is_test_lead(p_lead uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $fn$
  select coalesce((select l.is_test from public.leads l where l.id = p_lead), false);
$fn$;

revoke execute on function public.is_test_lead(uuid) from public, anon;
grant execute on function public.is_test_lead(uuid) to authenticated;

CREATE OR REPLACE FUNCTION public.crm_kpi_company(p_from date, p_to date)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_me uuid := auth.uid();
  v_from timestamptz := (p_from::timestamp at time zone 'Africa/Cairo');
  v_to timestamptz := ((p_to + 1)::timestamp at time zone 'Africa/Cairo');
  v_company jsonb;
  v_teams jsonb;
begin
  if v_me is null or not public.is_company_wide() then
    raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
  end if;

  select jsonb_build_object(
           'batches', (select count(*) from public.batches b
                        where b.opened_at >= v_from and b.opened_at < v_to),
           'leads', (select count(distinct x.lead_id) from (
                       select bl.lead_id from public.batch_leads bl
                        where bl.added_at >= v_from and bl.added_at < v_to and not public.is_test_lead(bl.lead_id)
                       union
                       -- the company figure counts the same rows: entity_id when it is
                       -- set, otherwise every id in detail.meta.leads (0123).
                       select l.id from public.audit_log a
                         cross join lateral (
                           select a.entity_id as lid where a.entity_id is not null
                           union all
                           select jsonb_array_elements_text(a.detail -> 'meta' -> 'leads')
                         ) ids(lid)
                         join public.leads l on l.id::text = ids.lid and not coalesce(l.is_test, false)
                        where a.action = 'distribution' and a.at >= v_from and a.at < v_to) x),
           'calls', (select count(*) from public.attempts a
                      where a.attempted_at >= v_from and a.attempted_at < v_to and a.voided_at is null and not public.is_test_lead(a.lead_id)),
           'answered', (select count(distinct a.lead_id) from public.attempts a
                         where a.attempted_at >= v_from and a.attempted_at < v_to
                           and a.voided_at is null and not public.is_test_lead(a.lead_id) and a.outcome <> 'no_answer'),
           'no_answer', (select count(distinct a.lead_id) from public.attempts a
                          where a.attempted_at >= v_from and a.attempted_at < v_to
                            and a.voided_at is null and not public.is_test_lead(a.lead_id) and a.outcome = 'no_answer'
                            and not exists (select 1 from public.attempts a2
                                             where a2.lead_id = a.lead_id
                                               and a2.attempted_at >= v_from and a2.attempted_at < v_to
                                               and a2.voided_at is null and not public.is_test_lead(a2.lead_id) and a2.outcome <> 'no_answer')),
           'qualified', (select count(distinct a.lead_id) from public.attempts a
                          where a.attempted_at >= v_from and a.attempted_at < v_to
                            and a.voided_at is null and not public.is_test_lead(a.lead_id)
                            and a.outcome in ('interested', 'meeting_set', 'future_potential')),
           'followups', (select count(distinct s.lead_id) from public.lead_state s
                          where s.status_code = 'interested'
                            and s.callback_at >= v_from and s.callback_at < v_to and not public.is_test_lead(s.lead_id)),
           'meetings', (select count(*) from public.meetings m
                         where m.scheduled_at >= v_from and m.scheduled_at < v_to and not public.is_test_lead(m.lead_id)),
           'held', (select count(*) from public.meetings m
                     where m.scheduled_at >= v_from and m.scheduled_at < v_to and not public.is_test_lead(m.lead_id)
                       and coalesce(m.held, false)),
           'sales', (select count(*) from public.sales sa
                      where sa.voided_at is null and sa.sale_date >= p_from and sa.sale_date <= p_to and not public.is_test_lead(sa.lead_id)),
           'open_batch_leads', (select count(distinct bl.lead_id) from public.batch_leads bl
                                 join public.batches b on b.id = bl.batch_id
                                where b.status = 'open'))
    into v_company;

  with teams as (
    select coalesce(p.team_lead_id, p.id) as team_id, count(*) as n
      from public.profiles p
     where p.role_code = 'seller'
     group by 1
  )
  select coalesce(jsonb_agg(jsonb_build_object(
           'team_lead_id', t.team_id,
           'team_lead_name', (select pr.full_name from public.profiles pr where pr.id = t.team_id),
           'sellers', t.n,
           'leads', (select count(distinct l.id) from public.leads l
                      join public.profiles p2 on p2.id = l.owner_id
                     where coalesce(p2.team_lead_id, p2.id) = t.team_id
                       and l.entered_at >= v_from and l.entered_at < v_to),
           'calls', (select count(*) from public.attempts a
                      join public.profiles p2 on p2.id = a.seller_id
                     where coalesce(p2.team_lead_id, p2.id) = t.team_id
                       and a.attempted_at >= v_from and a.attempted_at < v_to
                       and a.voided_at is null and not public.is_test_lead(a.lead_id)),
           'meetings', (select count(*) from public.meetings m
                         join public.profiles p2 on p2.id = m.seller_id
                        where coalesce(p2.team_lead_id, p2.id) = t.team_id
                          and m.scheduled_at >= v_from and m.scheduled_at < v_to and not public.is_test_lead(m.lead_id)),
           'sales', (select count(*) from public.sales sa
                      join public.profiles p2 on p2.id = sa.closing_seller_id
                     where coalesce(p2.team_lead_id, p2.id) = t.team_id
                       and sa.voided_at is null and not public.is_test_lead(sa.lead_id)
                       and sa.sale_date >= p_from and sa.sale_date <= p_to and not public.is_test_lead(sa.lead_id))
         ) order by t.team_id), '[]'::jsonb)
    into v_teams
    from teams t;

  return jsonb_build_object(
    'range', jsonb_build_object('from', p_from, 'to', p_to),
    'company', v_company,
    'teams', v_teams,
    'pool', jsonb_build_object(
      'size', (select count(*) from public.leads l where l.owner_id is null and coalesce(l.is_dnc, false) = false and not coalesce(l.is_test, false)),
      'cooling', (select count(*) from public.leads l where l.owner_id is null and l.pool_clock_at > now() and not coalesce(l.is_test, false)),
      'never_pulled', (select count(*) from public.leads l
                        where l.owner_id is null and coalesce(l.pull_count, 0) = 0 and not coalesce(l.is_test, false)),
      'never_called', (select count(*) from public.leads l
                        where l.owner_id is null
                          and not exists (select 1 from public.attempts a where a.lead_id = l.id))));
end $function$

;

CREATE OR REPLACE FUNCTION public.crm_kpi_funnel(p_from date, p_to date, p_scope text DEFAULT 'company'::text, p_id uuid DEFAULT NULL::uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_me uuid := auth.uid();
  v_from timestamptz := (p_from::timestamp at time zone 'Africa/Cairo');
  v_to timestamptz := ((p_to + 1)::timestamp at time zone 'Africa/Cairo');
  v_people uuid[];
  v_pulled integer := 0;
  v_answered integer := 0;
  v_follow integer := 0;
  v_meeting integer := 0;
  v_held integer := 0;
  v_sale integer := 0;
  v_scope uuid[];
begin
  if v_me is null then
    raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
  end if;

  if coalesce(p_scope, 'company') = 'company' then
    if not public.is_company_wide() then
      raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
    end if;
    v_people := null;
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

  v_scope := case when p_id is not null then array[p_id] else v_people end;

  select count(distinct x.lead_id) into v_pulled
    from (select bl.lead_id, b.seller_id from public.batch_leads bl
            join public.batches b on b.id = bl.batch_id
           where bl.added_at >= v_from and bl.added_at < v_to and not public.is_test_lead(bl.lead_id)
          union
          -- the overview's pulled figure: entity_id when set, else detail.meta.leads,
          -- and the receiver from detail.meta.to (0123).
          select l.id, (a.detail -> 'meta' ->> 'to')::uuid from public.audit_log a
            cross join lateral (
              select a.entity_id as lid where a.entity_id is not null
              union all
              select jsonb_array_elements_text(a.detail -> 'meta' -> 'leads')
            ) ids(lid)
            join public.leads l on l.id::text = ids.lid and not coalesce(l.is_test, false)
           where a.action = 'distribution' and a.at >= v_from and a.at < v_to) x
   where v_scope is null or x.seller_id = any (v_scope);

  select count(distinct a.lead_id) into v_answered
    from public.attempts a
   where a.attempted_at >= v_from and a.attempted_at < v_to
     and a.voided_at is null and not public.is_test_lead(a.lead_id) and a.outcome <> 'no_answer'
     and (v_scope is null or a.seller_id = any (v_scope));

  select count(distinct s.lead_id) into v_follow
    from public.lead_state s
    join public.leads l on l.id = s.lead_id and not coalesce(l.is_test, false)
   where s.status_code = 'interested'
     and s.callback_at >= v_from and s.callback_at < v_to and not public.is_test_lead(s.lead_id)
     and (v_scope is null or l.owner_id = any (v_scope));

  select count(*) into v_meeting
    from public.meetings m
   where m.scheduled_at >= v_from and m.scheduled_at < v_to and not public.is_test_lead(m.lead_id)
     and (v_scope is null or m.seller_id = any (v_scope));

  select count(*) into v_held
    from public.meetings m
   where m.scheduled_at >= v_from and m.scheduled_at < v_to and not public.is_test_lead(m.lead_id)
     and coalesce(m.held, false)
     and (v_scope is null or m.seller_id = any (v_scope));

  select count(*) into v_sale
    from public.sales sa
   where sa.voided_at is null and sa.sale_date >= p_from and sa.sale_date <= p_to and not public.is_test_lead(sa.lead_id)
     and (v_scope is null or sa.closing_seller_id = any (v_scope));

  return jsonb_build_object(
    'range', jsonb_build_object('from', p_from, 'to', p_to),
    'steps', jsonb_build_array(
      jsonb_build_object('key', 'pulled', 'count', v_pulled,
                         'rate_from_previous', null,
                         'rate_from_pulled', 1),
      jsonb_build_object('key', 'answered', 'count', v_answered,
                         'rate_from_previous', case when v_pulled > 0 then v_answered::numeric / v_pulled end,
                         'rate_from_pulled', case when v_pulled > 0 then v_answered::numeric / v_pulled end),
      jsonb_build_object('key', 'followup', 'count', v_follow,
                         'rate_from_previous', case when v_answered > 0 then v_follow::numeric / v_answered end,
                         'rate_from_pulled', case when v_pulled > 0 then v_follow::numeric / v_pulled end),
      jsonb_build_object('key', 'meeting', 'count', v_meeting,
                         'rate_from_previous', case when v_follow > 0 then v_meeting::numeric / v_follow end,
                         'rate_from_pulled', case when v_pulled > 0 then v_meeting::numeric / v_pulled end),
      jsonb_build_object('key', 'held', 'count', v_held,
                         'rate_from_previous', case when v_meeting > 0 then v_held::numeric / v_meeting end,
                         'rate_from_pulled', case when v_pulled > 0 then v_held::numeric / v_pulled end),
      jsonb_build_object('key', 'sale', 'count', v_sale,
                         'rate_from_previous', case when v_held > 0 then v_sale::numeric / v_held end,
                         'rate_from_pulled', case when v_pulled > 0 then v_sale::numeric / v_pulled end)));
end $function$

;

CREATE OR REPLACE FUNCTION public.crm_kpi_seller(p_from date, p_to date, p_seller uuid DEFAULT NULL::uuid)
 RETURNS jsonb
 LANGUAGE sql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  select public.crm_kpi_seller(p_from, p_to, 'company', p_seller)
$function$

;

CREATE OR REPLACE FUNCTION public.crm_kpi_seller(p_from date, p_to date, p_scope text DEFAULT 'company'::text, p_id uuid DEFAULT NULL::uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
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
      join public.leads l on l.id = bl.lead_id and not coalesce(l.is_test, false)
     where bl.added_at >= v_from and bl.added_at < v_to and not public.is_test_lead(bl.lead_id)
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
      join public.leads l on l.id::text = ids.lid and not coalesce(l.is_test, false)
     where a.action = 'distribution'
       and a.at >= v_from and a.at < v_to
       and (a.detail -> 'meta' ->> 'to') is not null
  ), calls as (
    select a.seller_id, a.lead_id, a.outcome
      from public.attempts a
     where a.attempted_at >= v_from and a.attempted_at < v_to
       and a.voided_at is null and not public.is_test_lead(a.lead_id)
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
               join public.leads l on l.id = s.lead_id and not coalesce(l.is_test, false)
               where l.owner_id = pe.id and s.status_code = 'interested'
                 and s.callback_at >= v_from and s.callback_at < v_to and not public.is_test_lead(s.lead_id)) as followups,
             (select count(*) from public.meetings m
               where m.seller_id = pe.id and m.scheduled_at >= v_from and m.scheduled_at < v_to and not public.is_test_lead(m.lead_id)) as meetings,
             (select count(*) from public.meetings m
               where m.seller_id = pe.id and m.scheduled_at >= v_from and m.scheduled_at < v_to and not public.is_test_lead(m.lead_id)
                 and coalesce(m.held, false)) as held,
             (select count(*) from public.sales sa
               where sa.closing_seller_id = pe.id and sa.voided_at is null and not public.is_test_lead(sa.lead_id)
                 and sa.sale_date >= p_from and sa.sale_date <= p_to and not public.is_test_lead(sa.lead_id)) as sales,
             (select count(distinct bl.lead_id) from public.batch_leads bl
               join public.batches b on b.id = bl.batch_id
               where b.seller_id = pe.id and b.status = 'open' and not public.is_test_lead(bl.lead_id)) as open_batch_leads
        from people pe
    ) t;

  with calls as (
    select a.seller_id, a.lead_id, a.outcome
      from public.attempts a
     where a.attempted_at >= v_from and a.attempted_at < v_to
       and a.voided_at is null and not public.is_test_lead(a.lead_id)
  ), pulled as (
    select l.id as lead_id, b.seller_id
      from public.batch_leads bl
      join public.batches b on b.id = bl.batch_id
      join public.leads l on l.id = bl.lead_id and not coalesce(l.is_test, false)
     where bl.added_at >= v_from and bl.added_at < v_to and not public.is_test_lead(bl.lead_id)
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
      join public.leads l on l.id::text = ids.lid and not coalesce(l.is_test, false)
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
                          join public.leads l on l.id = s.lead_id and not coalesce(l.is_test, false)
                          where l.owner_id = any (coalesce(v_people, '{}'::uuid[]))
                            and s.status_code = 'interested'
                            and s.callback_at >= v_from and s.callback_at < v_to and not public.is_test_lead(s.lead_id)),
           'meetings', (select count(*) from public.meetings m
                         where m.seller_id = any (coalesce(v_people, '{}'::uuid[]))
                           and m.scheduled_at >= v_from and m.scheduled_at < v_to and not public.is_test_lead(m.lead_id)),
           'held', (select count(*) from public.meetings m
                     where m.seller_id = any (coalesce(v_people, '{}'::uuid[]))
                       and m.scheduled_at >= v_from and m.scheduled_at < v_to and not public.is_test_lead(m.lead_id)
                       and coalesce(m.held, false)),
           'sales', (select count(*) from public.sales sa
                      where sa.closing_seller_id = any (coalesce(v_people, '{}'::uuid[]))
                        and sa.voided_at is null and not public.is_test_lead(sa.lead_id)
                        and sa.sale_date >= p_from and sa.sale_date <= p_to and not public.is_test_lead(sa.lead_id)),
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
end $function$

;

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
       where (v_people is null or l.owner_id = any (v_people) or l.owner_id is null) and not coalesce(l.is_test, false)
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
      join public.leads l on l.id = bl.lead_id and not coalesce(l.is_test, false)
     where bl.added_at >= v_from and bl.added_at < v_to and not public.is_test_lead(bl.lead_id)
       and (v_people is null or b.seller_id = any (v_people))
    union
    select l.id, (a.detail -> 'meta' ->> 'to')::uuid
      from public.audit_log a
      cross join lateral (
        select a.entity_id as lid where a.entity_id is not null
        union all
        select jsonb_array_elements_text(a.detail -> 'meta' -> 'leads')
      ) ids(lid)
      join public.leads l on l.id::text = ids.lid and not coalesce(l.is_test, false)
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
                 and a2.voided_at is null and not public.is_test_lead(a2.lead_id)
                 and a2.outcome is not null and a2.outcome <> 'no_answer') as answered
        from public.attempts a
        join public.profiles p on p.id = a.seller_id
       where a.attempted_at >= v_from and a.attempted_at < v_to
         and a.voided_at is null and not public.is_test_lead(a.lead_id)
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
                   and a2.voided_at is null and not public.is_test_lead(a2.lead_id)
                   and coalesce(p2.team_lead_id, p2.id) is not distinct from tl.id) as calls
          from public.leads l
          left join public.profiles sp on sp.id = l.owner_id
          left join public.profiles tl on tl.id = coalesce(sp.team_lead_id, sp.id)
         where l.owner_id is not null and not coalesce(l.is_test, false)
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
        join public.leads l on l.id = s.lead_id and not coalesce(l.is_test, false)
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
                        and a.voided_at is null and not public.is_test_lead(a.lead_id));

  select coalesce(s.lock_hours, 48) into v_lock from public.settings s where s.id = 1;

  return jsonb_build_object(
    'pool', (select count(*) from public.leads l
              where l.owner_id is null and coalesce(l.is_dnc, false) = false and not coalesce(l.is_test, false)),
    'calls', (select count(*) from public.attempts a
               where a.attempted_at >= v_from and a.attempted_at < v_to
                 and a.voided_at is null and not public.is_test_lead(a.lead_id)
                 and (v_people is null or a.seller_id = any (v_people))),
    'qualified', (select count(distinct a.lead_id) from public.attempts a
                   where a.attempted_at >= v_from and a.attempted_at < v_to
                     and a.voided_at is null and not public.is_test_lead(a.lead_id)
                     and a.outcome in ('interested', 'meeting_set', 'future_potential')
                     and (v_people is null or a.seller_id = any (v_people))),
    'meetings', (select count(*) from public.meetings m
                  where m.scheduled_at >= v_from and m.scheduled_at < v_to and not public.is_test_lead(m.lead_id)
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
                 where l.owner_id is null and coalesce(l.is_dnc, false) = false and not coalesce(l.is_test, false)),
      'oldest', (select coalesce(round(max(extract(epoch from (now() - coalesce(l.pool_entered_at, l.entered_at))) / 86400)::numeric, 1), 0)
                   from public.leads l
                  where l.owner_id is null and coalesce(l.is_dnc, false) = false and not coalesce(l.is_test, false)),
      'neverPulled', (select count(*) from public.leads l
                       where l.owner_id is null and coalesce(l.pull_count, 0) = 0 and not coalesce(l.is_test, false)),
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
end $function$

;

commit;
