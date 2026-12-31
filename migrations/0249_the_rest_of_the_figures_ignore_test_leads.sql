-- ============================================================================
-- 0249_the_rest_of_the_figures_ignore_test_leads.sql
-- Status: new, not applied
-- What it does: the second half of the is_test audit 0246 started. Six more functions count
-- leads and counted the fixtures:
--   crm_campaign_report    the campaign's leads, handed, left and per-call figures
--   crm_list_report        the list's leads, and every rate divided by them
--   crm_exceptions         the never-pulled count
--   crm_data_page          the data table's own total and rows - the screen the others are
--                          supposed to agree with
--   crm_freelancer_statement  leads brought, in total and in the period
--   close_batch            not a figure: the "leads left" guard. A fixture lead sitting in a
--                          batch would refuse the close over a lead nobody is working.
--
-- WHAT IS NOT DONE HERE, ON PURPOSE, and please leave it that way: a fixture excluded from a
-- FIGURE is a wrong number fixed; a fixture excluded from a CLAIM, a CAP or a LOCK would change
-- what the app does to real rows. So the predicate is not added to crm_claim_leads (the cap),
-- crm_pool_sweep and crm_release_leads (the releases), crm_reassign and crm_assign_lead (the
-- moves), crm_mark_no_answer and crm_save_result (the attempt rules), crm_route_by_label (the
-- split) or crm_purge_retention (the purge). "Finishing the job" by adding it there would be a
-- behaviour change wearing a consistency argument.
--
-- Closes: nothing on its own; the second half of making the database's figures agree with the
-- table the app already filters.
-- Design references: the app agent's is_test work; O-KPI-06.R1, S-PIPE-22.R1
-- Dependencies: 0246 (is_test_lead), the is_test generated column on leads
-- Behaviour changes to check before deploy: on a database with fixture rows the campaign, list,
-- freelancer and exception figures drop by the fixtures' contribution, the data table stops
-- listing them, and a batch holding only fixtures can now be closed. On one with none, nothing
-- moves.
-- Reverse: the six definitions this file replaces, applied again.
-- Selects that would block it: none - six function bodies are replaced.
--   select count(*) from public.leads where coalesce(is_test, false);
-- ============================================================================

begin;

CREATE OR REPLACE FUNCTION public.crm_campaign_report(p_label uuid, p_from date DEFAULT NULL::date, p_to date DEFAULT NULL::date)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_me uuid := auth.uid();
  v_from timestamptz := case when p_from is null then null
                             else (p_from::timestamp at time zone 'Africa/Cairo') end;
  v_to timestamptz := case when p_to is null then null
                           else ((p_to + 1)::timestamp at time zone 'Africa/Cairo') end;
  v_name text;
  v_leads integer;
  v_handed integer;
begin
  if v_me is null or not public.is_staff() then
    raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
  end if;

  select lb.name into v_name from public.labels lb where lb.id = p_label;
  if not found then
    raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
  end if;

  select count(*), count(l.owner_id) into v_leads, v_handed
    from public.leads l
   where l.source_campaign_id = p_label
     and not coalesce(l.is_test, false);

  return jsonb_build_object(
    'label_id', p_label,
    'label_name', v_name,
    'leads', v_leads,
    'handed_out', v_handed,
    'left', v_leads - v_handed,
    'calls', (select count(*) from public.attempts a
               join public.leads l on l.id = a.lead_id
              where l.source_campaign_id = p_label
                and a.voided_at is null
                and (v_from is null or a.attempted_at >= v_from)
                and (v_to is null or a.attempted_at < v_to)),
    'answered', (select count(distinct a.lead_id) from public.attempts a
                  join public.leads l on l.id = a.lead_id
                 where l.source_campaign_id = p_label
                   and a.voided_at is null and a.outcome <> 'no_answer'
                   and (v_from is null or a.attempted_at >= v_from)
                   and (v_to is null or a.attempted_at < v_to)),
    'interested', (select count(distinct a.lead_id) from public.attempts a
                    join public.leads l on l.id = a.lead_id
                   where l.source_campaign_id = p_label
                     and a.voided_at is null
                     and a.outcome in ('interested', 'meeting_set', 'future_potential')
                     and (v_from is null or a.attempted_at >= v_from)
                     and (v_to is null or a.attempted_at < v_to)),
    'meetings', (select count(*) from public.meetings m
                  join public.leads l on l.id = m.lead_id
                 where l.source_campaign_id = p_label
                   and (v_from is null or m.scheduled_at >= v_from)
                   and (v_to is null or m.scheduled_at < v_to)),
    'held', (select count(*) from public.meetings m
              join public.leads l on l.id = m.lead_id
             where l.source_campaign_id = p_label
               and coalesce(m.held, false)
               and (v_from is null or m.scheduled_at >= v_from)
               and (v_to is null or m.scheduled_at < v_to)),
    'sales', (select count(*) from public.sales sa
               join public.leads l on l.id = sa.lead_id
              where l.source_campaign_id = p_label
                and sa.voided_at is null
                and (p_from is null or sa.sale_date >= p_from)
                and (p_to is null or sa.sale_date <= p_to)),
    'range', jsonb_build_object('from', p_from, 'to', p_to));
end $function$;

CREATE OR REPLACE FUNCTION public.crm_list_report(p_list uuid, p_from date DEFAULT NULL::date, p_to date DEFAULT NULL::date)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_me uuid := auth.uid();
  v_from timestamptz := case when p_from is null then null
                             else (p_from::timestamp at time zone 'Africa/Cairo') end;
  v_to timestamptz := case when p_to is null then null
                           else ((p_to + 1)::timestamp at time zone 'Africa/Cairo') end;
  v_list record;
  v_leads integer;
  v_called integer;
  v_answered integer;
  v_interested integer;
  v_meetings integer;
  v_held integer;
  v_sales integer;
  v_price numeric;
begin
  if v_me is null or not public.is_company_wide() then
    raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
  end if;

  select l.id, l.name, l.vendor, l.price into v_list
    from public.lists l where l.id = p_list;
  if not found then
    raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
  end if;

  v_price := v_list.price;

  select count(*) into v_leads from public.leads l where l.list_id = p_list
     and not coalesce(l.is_test, false);

  select count(distinct a.lead_id) into v_called
    from public.attempts a join public.leads l on l.id = a.lead_id
   where l.list_id = p_list and a.voided_at is null
     and (v_from is null or a.attempted_at >= v_from)
     and (v_to is null or a.attempted_at < v_to);

  select count(distinct a.lead_id) into v_answered
    from public.attempts a join public.leads l on l.id = a.lead_id
   where l.list_id = p_list and a.voided_at is null and a.outcome <> 'no_answer'
     and (v_from is null or a.attempted_at >= v_from)
     and (v_to is null or a.attempted_at < v_to);

  select count(distinct a.lead_id) into v_interested
    from public.attempts a join public.leads l on l.id = a.lead_id
   where l.list_id = p_list and a.voided_at is null
     and a.outcome in ('interested', 'meeting_set', 'future_potential')
     and (v_from is null or a.attempted_at >= v_from)
     and (v_to is null or a.attempted_at < v_to);

  select count(*) into v_meetings
    from public.meetings m join public.leads l on l.id = m.lead_id
   where l.list_id = p_list
     and (v_from is null or m.scheduled_at >= v_from)
     and (v_to is null or m.scheduled_at < v_to);

  select count(*) into v_held
    from public.meetings m join public.leads l on l.id = m.lead_id
   where l.list_id = p_list and coalesce(m.held, false)
     and (v_from is null or m.scheduled_at >= v_from)
     and (v_to is null or m.scheduled_at < v_to);

  select count(*) into v_sales
    from public.sales sa join public.leads l on l.id = sa.lead_id
   where l.list_id = p_list and sa.voided_at is null
     and (p_from is null or sa.sale_date >= p_from)
     and (p_to is null or sa.sale_date <= p_to);

  return jsonb_build_object(
    'list_id', v_list.id,
    'name', v_list.name,
    'vendor', v_list.vendor,
    'price', v_price,
    'leads', v_leads,
    'called', v_called,
    'answered', v_answered,
    'interested', v_interested,
    'meetings', v_meetings,
    'held', v_held,
    'sales', v_sales,
    'cost_per_sale', case when v_sales > 0 and v_price is not null
                          then round(v_price / v_sales, 2) end,
    'per_hundred', case when v_leads > 0 then jsonb_build_object(
                      'answered', round(v_answered::numeric * 100 / v_leads, 2),
                      'interested', round(v_interested::numeric * 100 / v_leads, 2),
                      'meetings', round(v_meetings::numeric * 100 / v_leads, 2),
                      'sales', round(v_sales::numeric * 100 / v_leads, 2)) end,
    'range', jsonb_build_object('from', p_from, 'to', p_to));
end $function$;

CREATE OR REPLACE FUNCTION public.crm_exceptions(p_scope text DEFAULT 'company'::text, p_id uuid DEFAULT NULL::uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_me uuid := auth.uid();
  v_people uuid[];
  v_batch_hours integer;
  v_pool_days integer;
  v_seller uuid;
  v_cases jsonb := '[]'::jsonb;
  v_n integer;
begin
  if v_me is null then
    raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
  end if;

  if coalesce(p_scope, 'company') = 'company' then
    if not public.is_company_wide() then
      raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
    end if;
    select array_agg(p.id) into v_people from public.profiles p
     where p.role_code = 'seller' and (p_id is null or p.id = p_id);
  elsif p_scope = 'team' then
    if not public.is_team_lead() then
      raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
    end if;
    if p_id is not null and not public.same_team(p_id) then
      raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
    end if;
    select array_agg(p.id) into v_people from public.profiles p
     where p.role_code = 'seller'
       and coalesce(p.team_lead_id, p.id) = public.my_team_lead_id()
       and (p_id is null or p.id = p_id);
  else
    raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
  end if;

  select coalesce(batch_age_alert_hours, 48), coalesce(pool_alert_days, 3)
    into v_batch_hours, v_pool_days
    from public.settings where id = 1;

  select count(*) into v_n
    from public.lead_state s
    join public.leads l on l.id = s.lead_id
   where s.status_code = 'interested' and s.callback_at < now()
     and (v_people is null or l.owner_id = any (v_people));
  v_cases := v_cases || jsonb_build_object('key', 'late_followups', 'count', v_n,
    'filter', jsonb_build_object('status', 'interested'));

  select count(*) into v_n
    from public.profiles p
   where p.role_code = 'seller'
     and p.active and p.deleted_at is null
     and (v_people is null or p.id = any (v_people))
     and not exists (select 1 from public.attempts a
                      where a.seller_id = p.id
                        and a.voided_at is null
                        and a.attempted_at >= ((now() at time zone 'Africa/Cairo')::date::timestamp at time zone 'Africa/Cairo'));
  v_cases := v_cases || jsonb_build_object('key', 'no_calls_today', 'count', v_n,
    'filter', jsonb_build_object());

  select count(*) into v_n
    from public.batches b
   where b.status = 'open'
     and b.opened_at < now() - make_interval(hours => greatest(1, v_batch_hours))
     and (v_people is null or b.seller_id = any (v_people));
  v_cases := v_cases || jsonb_build_object('key', 'stale_batches', 'count', v_n,
    'filter', jsonb_build_object());

  select count(*) into v_n
    from public.meetings m
   where m.scheduled_at < now() and not coalesce(m.held, false)
     and (v_people is null or m.seller_id = any (v_people));
  v_cases := v_cases || jsonb_build_object('key', 'unheld_past_meetings', 'count', v_n,
    'filter', jsonb_build_object('has_meeting', true));

  select count(*) into v_n
    from public.leads l
   where l.owner_id is null
     and not coalesce(l.is_test, false)
     and coalesce(l.pull_count, 0) = 0
     and l.entered_at < now() - make_interval(days => greatest(0, v_pool_days));
  v_cases := v_cases || jsonb_build_object('key', 'never_pulled', 'count', v_n,
    'filter', jsonb_build_object('seller', null));

  return jsonb_build_object('scope', p_scope, 'cases', v_cases);
end $function$;

CREATE OR REPLACE FUNCTION public.crm_freelancer_statement(p_freelancer_id uuid, p_period date DEFAULT NULL::date)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_me uuid := auth.uid();
  v_f public.freelancers;
  v_month date := date_trunc('month', coalesce(p_period, (now() at time zone 'Africa/Cairo')::date))::date;
  v_next date;
  v_lines jsonb;
  v_owed numeric;
  v_adj numeric;
  v_adjs jsonb;
  v_paid numeric;
  v_payouts jsonb;
begin
  if v_me is null then raise exception 'refused:%', 'not_authenticated' using errcode = 'P0001'; end if;
  if not public.is_company_wide() then
    raise exception 'refused:%', 'payout_not_yours' using errcode = 'P0001';
  end if;
  select * into v_f from public.freelancers where id = p_freelancer_id;
  if v_f.id is null then raise exception 'refused:%', 'freelancer_not_found' using errcode = 'P0001'; end if;

  v_next := (v_month + interval '1 month')::date;

  select coalesce(jsonb_agg(x order by x->>'sale_date' desc), '[]'::jsonb) into v_lines
    from (
      select jsonb_build_object(
               'sale_id', s.id,
               'lead_id', s.lead_id,
               'lead_name', l.full_name,
               'sale_date', s.sale_date,
               'amount', s.amount,
               'freelancer_commission', s.freelancer_commission,
               'payout_id', s.freelancer_payout_id) as x
        from public.sales s
        join public.leads l on l.id = s.lead_id
       where s.freelancer_id = p_freelancer_id
         and s.voided_at is null
         and s.sale_date >= v_month and s.sale_date < v_next
    ) t;

  select coalesce(sum(s.freelancer_commission), 0) into v_owed
    from public.sales s
   where s.freelancer_id = p_freelancer_id
     and s.voided_at is null
     and s.sale_date >= v_month and s.sale_date < v_next;

  select coalesce(sum(a.amount), 0),
         coalesce(jsonb_agg(jsonb_build_object(
           'adjustment_id', a.id, 'amount', a.amount, 'reason', a.reason,
           'sale_id', a.sale_id, 'applied_payout_id', a.applied_payout_id,
           'created_at', a.created_at) order by a.created_at), '[]'::jsonb)
    into v_adj, v_adjs
    from public.freelancer_adjustments a
   where a.freelancer_id = p_freelancer_id and a.period_month = v_month;

  select coalesce(sum(p.amount), 0), coalesce(jsonb_agg(jsonb_build_object(
           'payout_id', p.id, 'seq', p.seq, 'amount', p.amount,
           'paid_at', p.paid_at, 'paid_by', p.paid_by,
           'voided_at', p.voided_at, 'void_reason', p.void_reason) order by p.seq), '[]'::jsonb)
    into v_paid, v_payouts
    from public.freelancer_payouts p
   where p.freelancer_id = p_freelancer_id and p.period_month = v_month
     and p.voided_at is null;

  return jsonb_build_object(
    'freelancer_id', v_f.id, 'name', v_f.name, 'phone_e164', v_f.phone_e164,
    'term_kind', v_f.term_kind, 'term_value', v_f.term_value, 'active', v_f.active,
    'period_month', v_month,
    'leads_brought', (select count(*) from public.leads l where l.freelancer_id = p_freelancer_id
                                     and not coalesce(l.is_test, false)),
    'leads_brought_period', (select count(*) from public.leads l
                              where l.freelancer_id = p_freelancer_id
                                and not coalesce(l.is_test, false)
                                and l.entered_at >= v_month and l.entered_at < v_next),
    'sales', v_lines,
    'adjustments', v_adjs,
    'adjustments_total', round(v_adj, 2),
    'payouts', v_payouts,
    'owed', round(v_owed + v_adj, 2), 'paid', v_paid,
    'remaining', round(v_owed + v_adj - v_paid, 2),
    'overpaid', greatest(round(v_paid - v_owed - v_adj, 2), 0));
end $function$;

CREATE OR REPLACE FUNCTION public.crm_data_page(p_filters jsonb DEFAULT '{}'::jsonb, p_sort text DEFAULT 'entered_at'::text, p_dir text DEFAULT 'desc'::text, p_cursor jsonb DEFAULT NULL::jsonb, p_limit integer DEFAULT 50)
 RETURNS jsonb
 LANGUAGE plpgsql
 SET search_path TO 'public'
AS $function$
declare
  v_me uuid := auth.uid();
  v_limit integer := greatest(1, least(coalesce(p_limit, 50), 500));
  v_sort text;
  v_dir text;
  v_col text;
  v_type text := 'timestamptz';
  v_where text[] := array['true', 'not coalesce(l.is_test, false)'];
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

  v_sort := case coalesce(p_sort, 'entered_at')
              when 'full_name' then 'full_name'
              when 'phone_e164' then 'phone_e164'
              when 'last_attempt_at' then 'last_attempt_at'
              when 'attempt_count' then 'attempt_count'
              when 'pull_count' then 'pull_count'
              else 'entered_at' end;
  v_col := 'l.' || v_sort;
  v_type := case v_sort
              when 'full_name' then 'text'
              when 'phone_e164' then 'text'
              when 'attempt_count' then 'integer'
              when 'pull_count' then 'integer'
              else 'timestamptz' end;
  v_dir := case when lower(coalesce(p_dir, 'desc')) = 'asc' then 'asc' else 'desc' end;

  if p_cursor is not null
     and jsonb_typeof(p_cursor) = 'array'
     and jsonb_array_length(p_cursor) = 2 then
    v_key := p_cursor ->> 0;
    v_id := (p_cursor ->> 1)::uuid;
  end if;

  if p_filters ? 'q' and coalesce(btrim(p_filters ->> 'q'), '') <> '' then
    v_where := v_where || format('(l.full_name ilike %1$L or l.phone_e164 ilike %1$L)',
                                 '%' || btrim(p_filters ->> 'q') || '%');
  end if;
  if p_filters ? 'seller' then
    if p_filters ->> 'seller' is null then
      v_where := v_where || 'l.owner_id is null';
    else
      v_where := v_where || format('l.owner_id = %L::uuid', p_filters ->> 'seller');
    end if;
  end if;
  if p_filters ? 'status' then
    if p_filters ->> 'status' is null then
      v_where := v_where || 's.status_code is null';
    else
      v_where := v_where || format('s.status_code = %L', p_filters ->> 'status');
    end if;
  end if;
  if p_filters ? 'label' then
    if p_filters ->> 'label' is null then
      v_where := v_where || 'not exists (select 1 from public.lead_labels ll where ll.lead_id = l.id)';
    else
      v_where := v_where || format('exists (select 1 from public.lead_labels ll where ll.lead_id = l.id and ll.label_id = %L::uuid)', p_filters ->> 'label');
    end if;
  end if;
  if p_filters ? 'project' then
    if p_filters ->> 'project' is null then
      v_where := v_where || 'l.project is null';
    else
      v_where := v_where || format('l.project = %L', p_filters ->> 'project');
    end if;
  end if;
  if p_filters ? 'list' then
    if p_filters ->> 'list' is null then
      v_where := v_where || 'l.list_id is null';
    else
      v_where := v_where || format('l.list_id = %L::uuid', p_filters ->> 'list');
    end if;
  end if;
  if p_filters ? 'campaign' then
    if p_filters ->> 'campaign' is null then
      v_where := v_where || 'l.source_campaign_id is null';
    else
      v_where := v_where || format('l.source_campaign_id = %L::uuid', p_filters ->> 'campaign');
    end if;
  end if;
  if p_filters ? 'source' then
    if p_filters ->> 'source' is null then
      v_where := v_where || 'l.source_text is null';
    else
      v_where := v_where || format('l.source_text = %L', p_filters ->> 'source');
    end if;
  end if;
  if p_filters ? 'dnd' then
    if (p_filters ->> 'dnd')::boolean then
      v_where := v_where || 'coalesce(l.is_dnc, false)';
    else
      v_where := v_where || 'not coalesce(l.is_dnc, false)';
    end if;
  end if;
  if p_filters ? 'from' and p_filters ->> 'from' is not null then
    v_where := v_where || format('l.entered_at >= (%L::date::timestamp at time zone %L)',
                                 p_filters ->> 'from', 'Africa/Cairo');
  end if;
  if p_filters ? 'to' and p_filters ->> 'to' is not null then
    v_where := v_where || format('l.entered_at < ((%L::date + 1)::timestamp at time zone %L)',
                                 p_filters ->> 'to', 'Africa/Cairo');
  end if;
  if p_filters ? 'has_meeting' then
    if (p_filters ->> 'has_meeting')::boolean then
      v_where := v_where || 'exists (select 1 from public.meetings m2 where m2.lead_id = l.id)';
    else
      v_where := v_where || 'not exists (select 1 from public.meetings m2 where m2.lead_id = l.id)';
    end if;
  end if;
  if p_filters ? 'freelancer' then
    if p_filters ->> 'freelancer' is null then
      v_where := v_where || 'l.freelancer_id is null';
    else
      v_where := v_where || format('l.freelancer_id = %L::uuid', p_filters ->> 'freelancer');
    end if;
  end if;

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
                   where %s', array_to_string(v_where, ' and ')) into v_total;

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
               l.list_id, l.source_text, l.freelancer_id,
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
  $q$, v_sort, array_to_string(v_where, ' and '), v_cur, v_col, v_dir, v_dir, v_limit) into v_rows;

  if jsonb_array_length(v_rows) = v_limit then
    v_next := jsonb_build_array((v_rows -> -1) ->> v_sort, (v_rows -> -1) ->> 'lead_id');
  end if;

  return jsonb_build_object('rows', v_rows, 'total', v_total,
                            'next_cursor', v_next, 'sort', v_sort, 'dir', v_dir);
end $function$;

CREATE OR REPLACE FUNCTION public.close_batch(p_batch uuid)
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_caller uuid := auth.uid();
  v_seller uuid;
  v_cfg public.settings;
  v_open int;
  v_names text;
  v_returned int := 0;
begin
  perform set_config('crm.internal', 'on', true);
  select seller_id into v_seller from public.batches where id = p_batch and status = 'open';
  if v_seller is null then
    -- LLD-479: the design's code for a batch that is not open; nothing in app.js reads
    -- this sentence, so it can become the code outright.
    raise exception 'refused:%', 'batch_not_open' using errcode = 'P0001';
  end if;
  if not (v_seller = v_caller or public.is_owner()
          or (public.is_team_lead() and exists (select 1 from public.profiles where id = v_seller and team_lead_id = v_caller))
          or exists (select 1 from public.profiles where id = v_caller and role_code = 'head_of_sales')) then
    raise exception 'refused:%', 'batch_not_yours' using errcode = 'P0001';
  end if;

  select * into v_cfg from public.settings where id = 1;

  select count(*) into v_open
  from public.batch_leads bl
  join public.lead_state ls on ls.lead_id = bl.lead_id
  where bl.batch_id = p_batch
    and not public.is_test_lead(bl.lead_id)
    and ls.status_code = 'new'
    and (select attempt_count from public.leads l where l.id = bl.lead_id) < v_cfg.max_attempts;

  if v_open > 0 then
    select string_agg(coalesce(nullif(btrim(l.full_name), ''), l.phone_e164), ' · ')
      into v_names
      from (
        select bl.lead_id
          from public.batch_leads bl
          join public.lead_state ls on ls.lead_id = bl.lead_id
         where bl.batch_id = p_batch
           and not public.is_test_lead(bl.lead_id)
           and ls.status_code = 'new'
           and (select attempt_count from public.leads l2 where l2.id = bl.lead_id) < v_cfg.max_attempts
         order by bl.added_at
         limit 12
      ) o
      join public.leads l on l.id = o.lead_id;

    -- LLD-463: the sentence stays exactly as it is, because app.js:3886 tests it for
    -- «لسه فيه» and paints the blocking list from it. The code and the names ride in
    -- the detail instead, so the app can match a code and read the names when it is
    -- ready to stop parsing Arabic out of a message.
    raise exception 'refused:%', 'close_open_leads'
      using errcode = 'P0001',
            detail = format('open=%s; leads=%s', v_open, coalesce(v_names, ''));
  end if;

  update public.batches set status = 'closed', closed_at = now() where id = p_batch;
  /* LLD-1042: the close writes each lead's result into batch_leads.result, the column 0139
     added and nothing filled. The result is the lead's stored status at the moment of the
     close; a lead with no lead_state row gets null, which the column allows. The app still
     groups the history by attempts.batch_id (app.js:3956) - that read is the app's and is not
     changed here. */
  update public.batch_leads bl
     set closed_at = now(),
         result = (select ls.status_code from public.lead_state ls where ls.lead_id = bl.lead_id)
   where bl.batch_id = p_batch and bl.closed_at is null;

  update public.leads l
     set owner_id = null, locked_until = null
   where l.id in (
     select bl.lead_id from public.batch_leads bl
     join public.lead_state ls on ls.lead_id = bl.lead_id
     where bl.batch_id = p_batch
       and ls.status_code not in ('interested','qualified','meeting_set','meeting_held','won','lost','future_potential')
   );
  get diagnostics v_returned = row_count;

  insert into public.lead_events (lead_id, event_type, actor_id, batch_id)
  select bl.lead_id, 'batch_closed', v_caller, p_batch
  from public.batch_leads bl where bl.batch_id = p_batch;

  perform set_config('crm.internal', 'off', true);
  return v_returned;
end $function$;

commit;
