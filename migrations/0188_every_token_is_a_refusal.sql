-- ============================================================================
-- 0188_every_token_is_a_refusal.sql
--
-- Status: applied on the scratch chain only. Not deployed, not pushed.
--
-- What it does
--   1. The second half of the refusal sweep: the plain tokens and English sentences
--      that were still being raised as messages. After 0187 handled the Arabic ones,
--      these were the rest — 'not_authenticated', 'not_allowed', 'attempt_not_found',
--      'invalid phone: %', the four range sentences and the seven 'unknown …' ones.
--   2. crm_set_pool_days can store the company pool days. Its refusal said
--      settings.pool_days is not a live column, which stopped being true at 0121.
--
-- Closes
--   LLD-015  the rest of the sweep: no refusal reaches a caller as prose
--   LLD-018  the company pool days are storable
--
-- Design references
--   LLD.md 4.11, 2.3.2, S-PIPE-22.R1
--
-- Dependencies
--   0187 (the Arabic half), 0121 (settings.pool_days)
--
-- Behaviour changes to check before deploy
--   1. Every caller that matched on one of these strings stops matching. The new codes
--      are: not_authenticated, not_yours, attempt_not_found, lead_not_found, bad_phone,
--      load_cap_range, pool_days_range, bad_measurement, bad_patch, unknown_audience,
--      unknown_kind, unknown_log, unknown_scope, unknown_setting, unknown_tab,
--      unknown_metric.
--   2. crm_set_pool_days with scope 'company' now saves instead of refusing. That is a
--      behaviour change a settings screen will notice as success where it saw an error.
--   3. Not touched on purpose: crm_suite_status_write, which is the test harness's own
--      function and never runs on a user's path.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- crm_add_client_deal(text,text,text,text,numeric,uuid,date,text,uuid)
-- ----------------------------------------------------------------------------


CREATE OR REPLACE FUNCTION public.crm_add_client_deal(p_phone text, p_unit_no text DEFAULT NULL::text, p_project text DEFAULT NULL::text, p_developer text DEFAULT NULL::text, p_price numeric DEFAULT NULL::numeric, p_closed_by uuid DEFAULT NULL::uuid, p_closed_on date DEFAULT NULL::date, p_note text DEFAULT NULL::text, p_lead_id uuid DEFAULT NULL::uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_me uuid := auth.uid();
  v_phone text := regexp_replace(coalesce(p_phone, ''), '[^0-9+]', '', 'g');
  v_id uuid;
begin
  if v_me is null then raise exception 'refused:%', 'not_authenticated' using errcode = 'P0001'; end if;
  if not (public.is_company_wide() or public.is_team_lead()) then
    raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
  end if;
  if v_phone = '' then raise exception 'refused:%', 'phone_required' using errcode = 'P0001'; end if;
  if coalesce(p_price, 0) < 0 then raise exception 'refused:%', 'price_negative' using errcode = 'P0001'; end if;
  if coalesce(btrim(p_unit_no), '') = '' and coalesce(btrim(p_project), '') = ''
     and coalesce(btrim(p_developer), '') = '' then
    raise exception 'refused:%', 'deal_field_required' using errcode = 'P0001';
  end if;

  insert into public.client_deals (client_phone, unit_no, project, developer, price,
                                   closed_by, closed_on, note, lead_id, created_by)
  values (v_phone, nullif(btrim(p_unit_no), ''), nullif(btrim(p_project), ''),
          nullif(btrim(p_developer), ''), p_price, coalesce(p_closed_by, v_me),
          coalesce(p_closed_on, (now() at time zone 'Africa/Cairo')::date),
          nullif(btrim(p_note), ''), p_lead_id, v_me)
  returning id into v_id;

  perform public.crm_audit_write(
    p_kind         => 'account',
    p_target_table => 'client_deals',
    p_target_id    => v_id,
    p_field        => 'insert',
    p_old          => null,
    p_new          => v_phone,
    p_meta         => jsonb_build_object('unit_no', p_unit_no, 'project', p_project,
                                         'developer', p_developer, 'price', p_price));

  return jsonb_build_object('id', v_id, 'phone', v_phone);
end $function$;

-- ----------------------------------------------------------------------------
-- crm_add_lead(text,text,text,text,uuid,uuid,uuid,uuid)
-- ----------------------------------------------------------------------------


CREATE OR REPLACE FUNCTION public.crm_add_lead(p_full_name text, p_phone_e164 text, p_project text DEFAULT NULL::text, p_source_text text DEFAULT NULL::text, p_source_seller uuid DEFAULT NULL::uuid, p_source_campaign uuid DEFAULT NULL::uuid, p_list_id uuid DEFAULT NULL::uuid, p_owner uuid DEFAULT NULL::uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_me uuid := auth.uid();
  v_id uuid;
begin
  if v_me is null then raise exception 'refused:%', 'not_authenticated' using errcode = 'P0001'; end if;
  if coalesce(btrim(p_full_name), '') = '' then raise exception 'refused:%', 'name_required' using errcode = 'P0001'; end if;
  if p_phone_e164 !~ '^\+[1-9][0-9]{7,14}$' then raise exception 'refused:%', 'bad_phone' using errcode = 'P0001'; end if;

  insert into public.leads (full_name, phone_e164, phone_raw, project, owner_id, logged_by,
                            source_text, source_seller_id, source_campaign_id, list_id, pool_flag)
  values (btrim(p_full_name), p_phone_e164, p_phone_e164, p_project,
          coalesce(p_owner, v_me), v_me,
          -- LLD-1295, the same rule as the twelve-argument form: a hand add says so
          coalesce(nullif(btrim(coalesce(p_source_text, '')), ''),
                   case when p_source_seller is null and p_source_campaign is null
                        then 'إدخال يدوي' else null end),
          p_source_seller, p_source_campaign, p_list_id, false)
  returning id into v_id;

  insert into public.lead_state (lead_id, status_code, updated_by)
  values (v_id, 'new', v_me)
  on conflict (lead_id) do update set status_code = excluded.status_code, updated_by = excluded.updated_by;

  return jsonb_build_object('lead_id', v_id, 'logged_by', v_me);
end $function$;

-- ----------------------------------------------------------------------------
-- crm_add_lead(text,text,text,text,uuid,uuid,uuid,uuid[],uuid,text,timestamp with time zone,timestamp with time zone)
-- ----------------------------------------------------------------------------


CREATE OR REPLACE FUNCTION public.crm_add_lead(p_full_name text, p_phone text, p_project text DEFAULT NULL::text, p_source_text text DEFAULT NULL::text, p_source_seller uuid DEFAULT NULL::uuid, p_source_campaign uuid DEFAULT NULL::uuid, p_freelancer uuid DEFAULT NULL::uuid, p_labels uuid[] DEFAULT '{}'::uuid[], p_assign_to uuid DEFAULT NULL::uuid, p_result text DEFAULT NULL::text, p_callback_at timestamp with time zone DEFAULT NULL::timestamp with time zone, p_meeting_at timestamp with time zone DEFAULT NULL::timestamp with time zone)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_me uuid := auth.uid();
  v_phone text := public.crm_normalize_phone(p_phone);
  v_role text;
  v_id uuid;
  v_assigned boolean := false;
  v_owner uuid;
begin
  if v_me is null then
    raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
  end if;

  select p.role_code into v_role
    from public.profiles p
   where p.id = v_me
     and p.active
     and p.deleted_at is null;

  if not found then
    raise exception 'refused:%', 'inactive' using errcode = 'P0001';
  end if;

  if v_phone is null then
    raise exception 'refused:%', 'bad_phone' using errcode = 'P0001';
  end if;

  if exists (select 1 from public.leads l where l.phone_e164 = v_phone)
     or exists (select 1 from public.suppression s where s.phone_e164 = v_phone) then
    raise exception 'refused:%', 'dup_phone' using errcode = 'P0001';
  end if;

  if p_result = 'interested' and p_callback_at is null then
    raise exception 'refused:%', 'callback_required' using errcode = 'P0001';
  end if;

  if p_result = 'meeting_set' and p_meeting_at is null then
    raise exception 'refused:%', 'meeting_required' using errcode = 'P0001';
  end if;

  if p_assign_to is not null then
    if not public.is_staff() then
      raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
    end if;
  end if;

  v_owner := case when p_assign_to is null and coalesce(v_role, '') = 'seller' then v_me else null end;

  insert into public.leads (full_name, phone_e164, phone_raw, project, source_text,
                            source_seller_id, source_campaign_id, freelancer_id,
                            logged_by, owner_id, entered_at)
  values (btrim(p_full_name), v_phone, p_phone,
          nullif(btrim(coalesce(p_project, '')), ''),
          -- LLD-1295: a hand add carries the system string, not a null. The bucket
          -- screen and the source filter both read this column, and a null there is
          -- indistinguishable from a row nobody can explain.
          coalesce(nullif(btrim(coalesce(p_source_text, '')), ''),
                   case when p_source_seller is null and p_source_campaign is null
                        then 'إدخال يدوي' else null end),
          p_source_seller, p_source_campaign, p_freelancer,
          v_me, v_owner, now())
  returning id into v_id;

  if p_labels is not null and coalesce(array_length(p_labels, 1), 0) > 0 then
    insert into public.lead_labels (lead_id, label_id)
    select v_id, unnest(p_labels)
    on conflict do nothing;
  end if;

  if p_assign_to is not null then
    perform public.crm_assign_lead(v_id, p_assign_to, 'distribute', 'add');
    v_assigned := true;
  end if;

  if p_result is not null then
    insert into public.lead_state (lead_id, status_code, callback_at, updated_at, updated_by)
    values (v_id, p_result, p_callback_at, now(), v_me)
    on conflict (lead_id) do update
      set status_code = excluded.status_code,
          callback_at = excluded.callback_at,
          updated_at = now(),
          updated_by = v_me;

    insert into public.attempts (lead_id, seller_id, batch_id, channel, outcome, attempted_at)
    values (v_id, coalesce(p_assign_to, v_me), null, 'call', p_result, now());

    if p_meeting_at is not null then
      insert into public.meetings (lead_id, seller_id, scheduled_at)
      values (v_id, coalesce(p_assign_to, v_me), p_meeting_at)
      on conflict (lead_id) do update set scheduled_at = excluded.scheduled_at;
    end if;
  end if;

  return jsonb_build_object('ok', true, 'lead_id', v_id, 'assigned', v_assigned,
                            'logged_by', v_me, 'source_text', p_source_text);
end $function$;

-- ----------------------------------------------------------------------------
-- crm_audit_page(text,jsonb,integer,uuid,date,date)
-- ----------------------------------------------------------------------------


CREATE OR REPLACE FUNCTION public.crm_audit_page(p_action text, p_cursor jsonb DEFAULT NULL::jsonb, p_limit integer DEFAULT 50, p_actor uuid DEFAULT NULL::uuid, p_from date DEFAULT NULL::date, p_to date DEFAULT NULL::date)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_me uuid := auth.uid();
  v_limit integer := greatest(1, least(coalesce(p_limit, 50), 500));
  v_from timestamptz := case when p_from is null then null
                             else (p_from::timestamp at time zone 'Africa/Cairo') end;
  v_to timestamptz := case when p_to is null then null
                           else ((p_to + 1)::timestamp at time zone 'Africa/Cairo') end;
  v_where text;
  v_key text;
  v_id bigint;
  v_cur text := '';
  v_rows jsonb;
  v_total integer;
  v_next jsonb;
begin
  if v_me is null then
    raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
  end if;

  if p_action = 'account' then
    if not public.is_owner() then
      raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
    end if;
  elsif p_action in ('export', 'settings') then
    if not public.is_company_wide() then
      raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
    end if;
  elsif p_action = 'distribution' then
    if not public.is_staff() then
      raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
    end if;
  else
    raise exception 'refused:%', 'unknown_log' using errcode = 'P0001';
  end if;

  v_where := format('a.action = %L', p_action);
  if p_actor is not null then
    v_where := v_where || format(' and a.actor_id = %L::uuid', p_actor);
  end if;
  if v_from is not null then
    v_where := v_where || format(' and a.at >= %L::timestamptz', v_from);
  end if;
  if v_to is not null then
    v_where := v_where || format(' and a.at < %L::timestamptz', v_to);
  end if;
  if p_action = 'distribution' and public.is_team_lead() and not public.is_company_wide() then
    -- the receiver is written under detail.meta (crm_audit_write nests the meta object),
    -- so the scope test reads meta.to; reading detail.to made this filter null and hid
    -- every distribution row from a team lead (0123).
    v_where := v_where || format(
      ' and exists (select 1 from public.profiles p where p.id = (a.detail -> ''meta'' ->> %L)::uuid
                     and coalesce(p.team_lead_id, p.id) = %L::uuid)', 'to', public.my_team_lead_id());
  end if;

  if p_cursor is not null and jsonb_typeof(p_cursor) = 'array' and jsonb_array_length(p_cursor) = 2 then
    v_key := p_cursor ->> 0;
    v_id := (p_cursor ->> 1)::bigint;
    v_cur := format(' and (a.at < %L::timestamptz or (a.at = %L::timestamptz and a.id < %L::bigint))',
                    v_key, v_key, v_id);
  end if;

  execute format('select count(*) from public.audit_log a where %s', v_where) into v_total;

  execute format($q$
    select coalesce(jsonb_agg(jsonb_build_object(
             'id', t.id, 'at', t.at, 'action', t.action, 'entity', t.entity,
             'entity_id', t.entity_id, 'actor_id', t.actor_id, 'actor_name', t.actor_name,
             'field', t.detail ->> 'field', 'old_value', t.detail ->> 'old_value',
             'new_value', t.detail ->> 'new_value', 'meta', t.detail -> 'meta')
           order by t.at desc, t.id desc), '[]'::jsonb)
      from (select a.id, a.at, a.action, a.entity, a.entity_id, a.actor_id,
                   a.detail, p.full_name as actor_name
              from public.audit_log a
              left join public.profiles p on p.id = a.actor_id
             where %s %s
             order by a.at desc, a.id desc
             limit %s) t
  $q$, v_where, v_cur, v_limit) into v_rows;

  if jsonb_array_length(v_rows) = v_limit then
    v_next := jsonb_build_array((v_rows -> -1) ->> 'at', (v_rows -> -1) ->> 'id');
  end if;

  return jsonb_build_object('rows', v_rows, 'next_cursor', v_next, 'total', v_total);
end $function$;

-- ----------------------------------------------------------------------------
-- crm_audit_write(text,text,uuid,text,text,text,jsonb)
-- ----------------------------------------------------------------------------


CREATE OR REPLACE FUNCTION public.crm_audit_write(p_kind text, p_target_table text, p_target_id uuid, p_field text DEFAULT NULL::text, p_old text DEFAULT NULL::text, p_new text DEFAULT NULL::text, p_meta jsonb DEFAULT '{}'::jsonb)
 RETURNS bigint
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare v_id bigint; v_me uuid := auth.uid();
begin
  if v_me is null then raise exception 'refused:%', 'not_authenticated' using errcode = 'P0001'; end if;
  insert into public.audit_log (actor_id, action, entity, entity_id, detail)
  values (v_me, p_kind, p_target_table, p_target_id::text,
          jsonb_build_object('field', p_field, 'old_value', p_old, 'new_value', p_new,
                             'meta', coalesce(p_meta, '{}'::jsonb)))
  returning id into v_id;
  return v_id;
end $function$;

-- ----------------------------------------------------------------------------
-- crm_create_sale(uuid,numeric,numeric,uuid,uuid,date,numeric)
-- ----------------------------------------------------------------------------


CREATE OR REPLACE FUNCTION public.crm_create_sale(p_lead_id uuid, p_amount numeric, p_split_pct_closing numeric DEFAULT NULL::numeric, p_unit_id uuid DEFAULT NULL::uuid, p_freelancer_id uuid DEFAULT NULL::uuid, p_sale_date date DEFAULT NULL::date, p_split_pct_tl numeric DEFAULT NULL::numeric)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_me uuid := auth.uid();
  v_lead public.leads;
  v_fl public.freelancers;
  v_fl_id uuid;
  v_id uuid;
  v_set public.settings;
  v_close numeric;
  v_tl numeric;
  v_cc numeric; v_ct numeric; v_flc numeric := 0;
begin
  if v_me is null then raise exception 'refused:%', 'not_authenticated' using errcode = 'P0001'; end if;
  select * into v_lead from public.leads where id = p_lead_id;
  if v_lead.id is null then raise exception 'refused:%', 'lead_not_found' using errcode = 'P0001'; end if;
  if not public.can_view_lead(p_lead_id) then raise exception 'refused:%', 'not_yours' using errcode = 'P0001'; end if;
  if v_lead.closed_at is not null then
    raise exception 'refused:%', 'second_sale' using errcode = 'P0001';
  end if;
  if coalesce(p_amount,0) <= 0 then raise exception 'refused:%', 'amount_not_positive' using errcode = 'P0001'; end if;
  if exists (select 1 from public.sales where lead_id = p_lead_id and voided_at is null) then
    raise exception 'refused:%', 'second_sale' using errcode = 'P0001';
  end if;

  select * into v_set from public.settings where id = 1;
  v_close := coalesce(p_split_pct_closing, v_set.sale_rate_closing, 0.5);
  v_tl    := coalesce(p_split_pct_tl,      v_set.sale_rate_tl, 0.2);
  if v_close < 0 or v_close > 100 then raise exception 'refused:%', 'rate_out_of_range' using errcode = 'P0001'; end if;
  if v_tl    < 0 or v_tl    > 100 then raise exception 'refused:%', 'rate_out_of_range' using errcode = 'P0001'; end if;

  v_fl_id := p_freelancer_id;
  if v_fl_id is null then v_fl_id := v_lead.freelancer_id; end if;

  v_cc := public.crm_sale_commission(p_amount, v_close);
  v_ct := public.crm_sale_commission(p_amount, v_tl);

  if v_fl_id is not null then
    select * into v_fl from public.freelancers where id = v_fl_id and active;
    if v_fl.id is null then raise exception 'refused:%', 'freelancer_not_active' using errcode = 'P0001'; end if;
    v_flc := case when v_fl.term_kind = 'pct'
                  then public.crm_sale_commission(p_amount, v_fl.term_value)
                  else round(v_fl.term_value, 2) end;
  end if;

  insert into public.sales (
    lead_id, unit_id, amount, sale_date, closing_seller_id, source_seller_id,
    split_pct_closing, split_pct_source, commission_closing, commission_source,
    split_pct_tl, commission_tl,
    freelancer_id, freelancer_term_kind, freelancer_term_value, freelancer_commission, created_by)
  values (p_lead_id, p_unit_id, p_amount, coalesce(p_sale_date, (now() at time zone 'Africa/Cairo')::date),
          coalesce(v_lead.owner_id, v_me), v_lead.source_seller_id,
          v_close, 0, v_cc, 0,
          v_tl, v_ct,
          v_fl_id, v_fl.term_kind, v_fl.term_value, v_flc, v_me)
  returning id into v_id;

  update public.leads
     set closed_at = now(),
         closed_by = v_me,
         closed_sale_id = v_id,
         freelancer_id = coalesce(freelancer_id, v_fl_id),
         pool_flag = false,
         private_pool_until = null,
         locked_until = null,
         updated_at = now()
   where id = p_lead_id;

  insert into public.lead_events (lead_id, event_type, actor_id, note, meta, at)
  values (p_lead_id, 'sale_recorded', v_me, null,
          jsonb_build_object('sale_id', v_id, 'amount', p_amount, 'closed', true,
                             'freelancer_id', v_fl_id, 'pct_closing', v_close, 'pct_tl', v_tl), now());

  return jsonb_build_object('sale_id', v_id, 'amount', p_amount,
                            'split_pct_closing', v_close, 'commission_closing', v_cc,
                            'split_pct_tl', v_tl, 'commission_tl', v_ct,
                            'split_pct_source', 0, 'commission_source', 0,
                            'freelancer_id', v_fl_id, 'freelancer_commission', v_flc,
                            'net_to_company', round(p_amount - v_cc - v_ct - v_flc, 2),
                            'lead_closed', true);
end $function$;

-- ----------------------------------------------------------------------------
-- crm_fault(text,text,jsonb,text,text)
-- ----------------------------------------------------------------------------


CREATE OR REPLACE FUNCTION public.crm_fault(p_kind text, p_message text DEFAULT NULL::text, p_context jsonb DEFAULT '{}'::jsonb, p_build text DEFAULT NULL::text, p_severity text DEFAULT 'info'::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_me uuid := auth.uid();
  v_sev text := case when p_severity in ('info', 'warn', 'fault') then p_severity else 'info' end;
  v_id uuid;
begin
  if p_kind not in ('save', 'pull', 'close', 'export', 'import', 'job', 'screen') then
    raise exception 'refused:%', 'unknown_kind' using errcode = 'P0001';
  end if;

  -- the severity is stored, not only used for the notification: without it every fault
  -- landed as 'info' whatever happened. ops_faults.severity comes from 0121, so the
  -- apply order (0121 before 0119) is what makes this column exist when the body runs.
  insert into public.ops_faults (kind, message, context, build, actor_id, severity)
  values (p_kind, p_message, coalesce(p_context, '{}'::jsonb), p_build, v_me, v_sev)
  returning id into v_id;

  if v_sev = 'fault' then
    insert into public.notifications (user_id, event, title, body)
    select p.id, 'ops_fault', 'خطأ محتاج مراجعة', coalesce(p_message, p_kind)
      from public.profiles p
     where p.active
       and p.deleted_at is null
       and p.role_code in ('owner', 'head_of_sales');
  end if;

  return jsonb_build_object('ok', true, 'fault_id', v_id, 'severity', v_sev);
end $function$;

-- ----------------------------------------------------------------------------
-- crm_freelancer_adjustment_add(uuid,numeric,text,date)
-- ----------------------------------------------------------------------------


CREATE OR REPLACE FUNCTION public.crm_freelancer_adjustment_add(p_freelancer_id uuid, p_amount numeric, p_reason text DEFAULT NULL::text, p_period date DEFAULT NULL::date)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_me uuid := auth.uid();
  v_month date := date_trunc('month', coalesce(p_period, (now() at time zone 'Africa/Cairo')::date))::date;
  v_id uuid;
begin
  if v_me is null then raise exception 'refused:%', 'not_authenticated' using errcode = 'P0001'; end if;
  if not public.is_company_wide() then
    raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
  end if;
  if coalesce(p_amount, 0) = 0 then
    raise exception 'refused:%', 'adjustment_zero' using errcode = 'P0001';
  end if;
  if not exists (select 1 from public.freelancers where id = p_freelancer_id) then
    raise exception 'refused:%', 'freelancer_not_found' using errcode = 'P0001';
  end if;

  insert into public.freelancer_adjustments (freelancer_id, period_month, amount, reason, created_by)
  values (p_freelancer_id, v_month, round(p_amount, 2), p_reason, v_me)
  returning id into v_id;

  perform public.crm_audit_write('account', 'freelancer_adjustments', v_id, 'created', null, round(p_amount,2)::text,
    jsonb_build_object('freelancer_id', p_freelancer_id, 'period_month', v_month, 'reason', p_reason));

  return jsonb_build_object('adjustment_id', v_id, 'freelancer_id', p_freelancer_id,
                            'period_month', v_month, 'amount', round(p_amount, 2));
end $function$;

-- ----------------------------------------------------------------------------
-- crm_freelancer_payout(uuid,date)
-- ----------------------------------------------------------------------------


CREATE OR REPLACE FUNCTION public.crm_freelancer_payout(p_freelancer_id uuid, p_period date DEFAULT NULL::date)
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
  v_sum numeric;
  v_n integer;
  v_adj numeric;
  v_nadj integer;
  v_seq integer;
  v_id uuid;
begin
  if v_me is null then raise exception 'refused:%', 'not_authenticated' using errcode = 'P0001'; end if;
  if not public.is_company_wide() then
    raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
  end if;
  select * into v_f from public.freelancers where id = p_freelancer_id;
  if v_f.id is null then raise exception 'refused:%', 'freelancer_not_found' using errcode = 'P0001'; end if;
  v_next := (v_month + interval '1 month')::date;

  select coalesce(sum(s.freelancer_commission), 0), count(*) into v_sum, v_n
    from public.sales s
   where s.freelancer_id = p_freelancer_id
     and s.voided_at is null
     and s.sale_date >= v_month and s.sale_date < v_next
     and s.freelancer_payout_id is null;

  select coalesce(sum(a.amount), 0), count(*) into v_adj, v_nadj
    from public.freelancer_adjustments a
   where a.freelancer_id = p_freelancer_id
     and a.applied_payout_id is null
     and a.period_month <= v_month;

  if v_n = 0 and v_nadj = 0 then
    raise exception 'refused:%', 'nothing_due' using errcode = 'P0001';
  end if;
  if round(v_sum + v_adj, 2) <= 0 then
    raise exception 'refused:%', 'net_not_positive'
      using errcode = 'P0001',
            detail = format('net=%s', round(v_sum + v_adj, 2));
  end if;

  select coalesce(max(p.seq), 0) + 1 into v_seq
    from public.freelancer_payouts p
   where p.freelancer_id = p_freelancer_id and p.period_month = v_month;

  insert into public.freelancer_payouts (freelancer_id, period_month, seq, amount, created_by)
  values (p_freelancer_id, v_month, v_seq, round(v_sum + v_adj, 2), v_me)
  returning id into v_id;

  update public.sales
     set freelancer_payout_id = v_id, updated_at = now(), updated_by = v_me
   where freelancer_id = p_freelancer_id
     and voided_at is null
     and sale_date >= v_month and sale_date < v_next
     and freelancer_payout_id is null;

  update public.freelancer_adjustments
     set applied_payout_id = v_id
   where freelancer_id = p_freelancer_id
     and applied_payout_id is null
     and period_month <= v_month;

  perform public.crm_audit_write('account', 'freelancer_payouts', v_id, 'created', null, round(v_sum + v_adj,2)::text,
    jsonb_build_object('freelancer_id', p_freelancer_id, 'period_month', v_month, 'seq', v_seq,
                       'lines', v_n, 'sales_total', round(v_sum,2), 'adjustments', round(v_adj,2), 'adjustment_lines', v_nadj));

  return jsonb_build_object('payout_id', v_id, 'freelancer_id', p_freelancer_id,
                            'period_month', v_month, 'seq', v_seq,
                            'amount', round(v_sum + v_adj, 2), 'lines', v_n,
                            'sales_total', round(v_sum, 2), 'adjustments', round(v_adj, 2),
                            'adjustment_lines', v_nadj);
end $function$;

-- ----------------------------------------------------------------------------
-- crm_freelancer_payout_paid(uuid)
-- ----------------------------------------------------------------------------


CREATE OR REPLACE FUNCTION public.crm_freelancer_payout_paid(p_payout_id uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_me uuid := auth.uid();
  v_p public.freelancer_payouts;
begin
  if v_me is null then raise exception 'refused:%', 'not_authenticated' using errcode = 'P0001'; end if;
  if not public.is_company_wide() then
    raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
  end if;

  select * into v_p from public.freelancer_payouts where id = p_payout_id for update;
  if v_p.id is null then raise exception 'refused:%', 'payout_not_found' using errcode = 'P0001'; end if;
  if v_p.voided_at is not null then
    raise exception 'refused:%', 'payout_voided' using errcode = 'P0001';
  end if;
  if v_p.paid_at is not null then
    raise exception 'refused:%', 'second_decision' using errcode = 'P0001';
  end if;

  update public.freelancer_payouts set paid_at = now(), paid_by = v_me where id = p_payout_id;

  perform public.crm_audit_write('account', 'freelancer_payouts', p_payout_id, 'paid_at',
    null, now()::text, jsonb_build_object('amount', v_p.amount));

  return jsonb_build_object('payout_id', p_payout_id, 'paid_at', now(), 'paid_by', v_me);
end $function$;

-- ----------------------------------------------------------------------------
-- crm_freelancer_payout_reverse(uuid,text)
-- ----------------------------------------------------------------------------


CREATE OR REPLACE FUNCTION public.crm_freelancer_payout_reverse(p_payout_id uuid, p_reason text DEFAULT NULL::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_me uuid := auth.uid();
  v_p public.freelancer_payouts;
  v_n integer;
begin
  if v_me is null then raise exception 'refused:%', 'not_authenticated' using errcode = 'P0001'; end if;
  if not public.is_company_wide() then
    raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
  end if;
  select * into v_p from public.freelancer_payouts where id = p_payout_id;
  if v_p.id is null then raise exception 'refused:%', 'payout_not_found' using errcode = 'P0001'; end if;
  if v_p.voided_at is not null then
    raise exception 'refused:%', 'payout_voided' using errcode = 'P0001';
  end if;
  if v_p.paid_at is not null then
    raise exception 'refused:%', 'payout_paid' using errcode = 'P0001';
  end if;

  update public.sales
     set freelancer_payout_id = null, updated_at = now(), updated_by = v_me
   where freelancer_payout_id = p_payout_id
     and voided_at is null;
  get diagnostics v_n = row_count;

  update public.freelancer_payouts
     set voided_at = now(), void_reason = p_reason
   where id = p_payout_id;

  perform public.crm_audit_write('account', 'freelancer_payouts', p_payout_id, 'voided_at', null, now()::text,
    jsonb_build_object('freelancer_id', v_p.freelancer_id, 'period_month', v_p.period_month,
                       'seq', v_p.seq, 'amount', v_p.amount, 'released_sales', v_n, 'reason', p_reason));

  return jsonb_build_object('payout_id', p_payout_id, 'voided', true, 'released_sales', v_n);
end $function$;

-- ----------------------------------------------------------------------------
-- crm_freelancer_save(uuid,text,text,text,numeric,boolean)
-- ----------------------------------------------------------------------------


CREATE OR REPLACE FUNCTION public.crm_freelancer_save(p_id uuid DEFAULT NULL::uuid, p_name text DEFAULT NULL::text, p_phone text DEFAULT NULL::text, p_term_kind text DEFAULT NULL::text, p_term_value numeric DEFAULT NULL::numeric, p_active boolean DEFAULT true)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_me uuid := auth.uid();
  v_phone text;
  v_id uuid;
begin
  if v_me is null then raise exception 'refused:%', 'not_authenticated' using errcode = 'P0001'; end if;
  if not public.is_company_wide() then
    raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
  end if;

  if coalesce(btrim(p_name), '') = '' then raise exception 'refused:%', 'name_required' using errcode = 'P0001'; end if;
  v_phone := public.crm_normalize_phone(p_phone);
  if v_phone !~ '^\+[1-9][0-9]{7,14}$' then raise exception 'refused:%', 'bad_phone' using errcode = 'P0001'; end if;
  if p_term_kind not in ('pct','fixed') then raise exception 'refused:%', 'rate_kind' using errcode = 'P0001'; end if;
  if coalesce(p_term_value, 0) <= 0 then raise exception 'refused:%', 'rate_not_positive' using errcode = 'P0001'; end if;
  if p_term_kind = 'pct' and p_term_value > 100 then raise exception 'refused:%', 'rate_out_of_range' using errcode = 'P0001'; end if;

  -- LLD-473, LLD-1259: a phone that belongs to a user account is not a freelancer.
  if exists (select 1 from public.profiles p
              where p.phone_e164 = v_phone
                and p.deleted_at is null) then
    raise exception 'refused:%', 'freelancer_is_user' using errcode = 'P0001';
  end if;

  if exists (select 1 from public.freelancers f
              where f.phone_e164 = v_phone and (p_id is null or f.id <> p_id)) then
    raise exception 'refused:%', 'freelancer_dup_phone' using errcode = 'P0001';
  end if;

  if p_id is null then
    insert into public.freelancers (name, phone_e164, term_kind, term_value, active, created_by)
    values (btrim(p_name), v_phone, p_term_kind, p_term_value, coalesce(p_active, true), v_me)
    returning id into v_id;
  else
    update public.freelancers
       set name = btrim(p_name), phone_e164 = v_phone, term_kind = p_term_kind,
           term_value = p_term_value, active = coalesce(p_active, true),
           updated_by = v_me, updated_at = now()
     where id = p_id
     returning id into v_id;
    if v_id is null then raise exception 'refused:%', 'freelancer_not_found' using errcode = 'P0001'; end if;
  end if;

  /* LLD-1253: the money table and the rate table are both read by the reports, and a
     change to either is an account-log entry like every other one (0113 calls the same
     writer for the payouts). The row records which of the two writes happened. */
  perform public.crm_audit_write(
    'account', 'freelancers', v_id,
    case when coalesce(p_id, null) is null then 'created' else 'record' end,
    null, btrim(p_name),
    jsonb_build_object('phone_e164', v_phone, 'term_kind', p_term_kind,
                       'term_value', p_term_value, 'active', p_active));

  return jsonb_build_object('freelancer_id', v_id, 'phone_e164', v_phone);
end $function$;

-- ----------------------------------------------------------------------------
-- crm_freelancer_statement(uuid,date)
-- ----------------------------------------------------------------------------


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
    raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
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
    'leads_brought', (select count(*) from public.leads l where l.freelancer_id = p_freelancer_id),
    'leads_brought_period', (select count(*) from public.leads l
                              where l.freelancer_id = p_freelancer_id
                                and l.entered_at >= v_month and l.entered_at < v_next),
    'sales', v_lines,
    'adjustments', v_adjs,
    'adjustments_total', round(v_adj, 2),
    'payouts', v_payouts,
    'owed', round(v_owed + v_adj, 2), 'paid', v_paid,
    'remaining', round(v_owed + v_adj - v_paid, 2),
    'overpaid', greatest(round(v_paid - v_owed - v_adj, 2), 0));
end $function$;

-- ----------------------------------------------------------------------------
-- crm_lead_page(text,text,uuid,uuid,jsonb,integer)
-- ----------------------------------------------------------------------------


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

-- ----------------------------------------------------------------------------
-- crm_lead_result_routing(uuid,text)
-- ----------------------------------------------------------------------------


CREATE OR REPLACE FUNCTION public.crm_lead_result_routing(p_lead_id uuid, p_new_status text)
 RETURNS boolean
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_owner uuid;
  v_role text;
  v_phone text;
  v_hours int;
  v_beh text;
  v_new text := coalesce(p_new_status, '');
begin
  select l.owner_id, l.phone_e164 into v_owner, v_phone
    from public.leads l where l.id = p_lead_id;
  if v_owner is null then
    return false;
  end if;

  select p.role_code into v_role from public.profiles p where p.id = auth.uid();
  if v_owner <> auth.uid() and coalesce(v_role, '') not in ('owner', 'team_lead', 'head_of_sales') then
    raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
  end if;

  /* مردش: يرجع البول جديد، من غير صاحب، وبساعة تبريد */
  if v_new = 'no_answer' then
    update public.lead_state
       set status_code = 'new', updated_at = now()
     where lead_id = p_lead_id;
    if not found then
      insert into public.lead_state (lead_id, status_code, updated_at)
      values (p_lead_id, 'new', now());
    end if;

    select coalesce(pr.cooling_hours, st.lock_hours, 48) into v_hours
      from public.profiles pr
      left join public.settings st on st.id = 1
     where pr.id = v_owner;

    update public.leads
       set owner_id = null,
           locked_until = null,
           pool_flag = true,
           pool_entered_at = coalesce(pool_entered_at, now()),
           pool_clock_at = now() + make_interval(hours => greatest(0, coalesce(v_hours, 48))),
           updated_at = now()
     where id = p_lead_id;
    return true;
  end if;

  select coalesce(ls.behaviour, 'return') into v_beh
    from public.lead_status ls where ls.code = v_new;

  /* نتيجة بتفضل مع البياع */
  if v_beh = 'keep' then
    return false;
  end if;

  /* نتيجة بتحظر الرقم */
  if v_beh = 'block' and v_phone is not null then
    insert into public.suppression (phone_e164, reason, blocked_by, blocked_at)
    values (v_phone, v_new, auth.uid(), now())
    on conflict (phone_e164) do nothing;

    update public.leads
       set is_dnc = true,
           dnc_reason = coalesce(dnc_reason, v_new)
     where id = p_lead_id;
  end if;

  update public.leads
     set owner_id = null, locked_until = null, updated_at = now()
   where id = p_lead_id;
  return true;
end $function$;

-- ----------------------------------------------------------------------------
-- crm_lead_set_freelancer(uuid,uuid)
-- ----------------------------------------------------------------------------


CREATE OR REPLACE FUNCTION public.crm_lead_set_freelancer(p_lead_id uuid, p_freelancer_id uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_me uuid := auth.uid();
  v_lead public.leads;
  v_fl public.freelancers;
  v_old uuid;
begin
  if v_me is null then raise exception 'refused:%', 'not_authenticated' using errcode = 'P0001'; end if;
  select * into v_lead from public.leads where id = p_lead_id;
  if v_lead.id is null then raise exception 'refused:%', 'lead_not_found' using errcode = 'P0001'; end if;
  if not public.can_view_lead(p_lead_id) then raise exception 'refused:%', 'not_yours' using errcode = 'P0001'; end if;

  -- O-FREE-02.R1: nobody edits the freelancer on a lead after a sale exists.
  if exists (select 1 from public.sales s where s.lead_id = p_lead_id) then
    raise exception 'refused:%', 'sale_recorded' using errcode = 'P0001';
  end if;

  if p_freelancer_id is not null then
    select * into v_fl from public.freelancers where id = p_freelancer_id and active;
    if v_fl.id is null then raise exception 'refused:%', 'freelancer_not_active' using errcode = 'P0001'; end if;
  end if;

  v_old := v_lead.freelancer_id;
  update public.leads set freelancer_id = p_freelancer_id where id = p_lead_id;

  if v_old is distinct from p_freelancer_id then
    perform public.crm_audit_write('account', 'leads', p_lead_id, 'freelancer_id',
      v_old::text, p_freelancer_id::text, jsonb_build_object('freelancer_name', v_fl.name));
  end if;

  return jsonb_build_object('lead_id', p_lead_id, 'freelancer_id', p_freelancer_id,
                            'freelancer_name', v_fl.name);
end $function$;

-- ----------------------------------------------------------------------------
-- crm_lift_block(text)
-- ----------------------------------------------------------------------------


CREATE OR REPLACE FUNCTION public.crm_lift_block(p_phone text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_me uuid := auth.uid();
  v_phone text := public.crm_normalize_phone(p_phone);
  v_lifted integer := 0;
  r record;
begin
  if v_me is null then
    raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
  end if;

  if not public.is_company_wide() then
    raise exception 'refused:%', 'seller_cannot_lift' using errcode = 'P0001';
  end if;

  if v_phone is null then
    raise exception 'refused:%', 'bad_phone' using errcode = 'P0001';
  end if;

  delete from public.suppression where phone_e164 = v_phone;

  for r in
    update public.leads l
       set is_dnc = false,
           dnc_reason = null,
           updated_at = now()
     where l.phone_e164 = v_phone
     returning l.id
  loop
    v_lifted := v_lifted + 1;
    insert into public.lead_events (lead_id, event_type, actor_id, note)
    values (r.id, 'dnc_lifted', v_me, 'block lifted');
  end loop;

  perform public.crm_audit_write('settings', 'suppression', null, 'phone_e164',
    v_phone, null, jsonb_build_object('lifted_leads', v_lifted));

  return jsonb_build_object('ok', true, 'phone_e164', v_phone, 'lifted', v_lifted);
end $function$;

-- ----------------------------------------------------------------------------
-- crm_save_result(uuid,text,timestamp with time zone,text,text,text,text,text,text,text,text,text,timestamp with time zone,boolean,text,uuid,text,timestamp with time zone)
-- ----------------------------------------------------------------------------


CREATE OR REPLACE FUNCTION public.crm_save_result(p_lead_id uuid, p_status text, p_callback_at timestamp with time zone DEFAULT NULL::timestamp with time zone, p_budget text DEFAULT NULL::text, p_budget_other text DEFAULT NULL::text, p_pay text DEFAULT NULL::text, p_dp text DEFAULT NULL::text, p_dp_other text DEFAULT NULL::text, p_type text DEFAULT NULL::text, p_area text DEFAULT NULL::text, p_note text DEFAULT NULL::text, p_future_note text DEFAULT NULL::text, p_mtg_at timestamp with time zone DEFAULT NULL::timestamp with time zone, p_dnc boolean DEFAULT false, p_dnc_reason text DEFAULT NULL::text, p_batch_id uuid DEFAULT NULL::uuid, p_channel text DEFAULT 'call'::text, p_expected_updated_at timestamp with time zone DEFAULT NULL::timestamp with time zone)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_uid uuid := auth.uid();
  v_owner uuid;
  v_role text;
  v_attempt bigint;   -- attempts.id is bigint
  v_meeting uuid;
  v_returned boolean := false;
  v_phone text;
  -- the stored state, read before anything is written (LLD-434)
  v_st_updated timestamptz;
  v_lead_future_note text;
  v_lead_is_dnc boolean;
  v_lead_dnc_reason text;
  v_unchanged boolean := false;
  v_mtg_at timestamptz;
  -- the cap (LLD-466)
  v_cap int;
  v_window int;
  v_count int;
  v_cool timestamptz;
begin
  if v_uid is null then
    raise exception 'refused:%', 'not_authenticated' using errcode = 'P0001';
  end if;

  select l.owner_id, l.phone_e164, l.future_note, l.is_dnc, l.dnc_reason
    into v_owner, v_phone, v_lead_future_note, v_lead_is_dnc, v_lead_dnc_reason
    from public.leads l
   where l.id = p_lead_id;
  if v_owner is null then
    raise exception 'refused:%', 'lead_not_found' using errcode = 'P0001';
  end if;

  select p.role_code into v_role from public.profiles p where p.id = v_uid;
  if v_owner <> v_uid and coalesce(v_role, '') not in ('owner', 'team_lead') then
    raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
  end if;

  -- the stored result and the meeting, for the stale check and the no-op check
  select s.updated_at into v_st_updated
    from public.lead_state s
   where s.lead_id = p_lead_id;

  select m.scheduled_at into v_mtg_at
    from public.meetings m
   where m.lead_id = p_lead_id
   order by m.created_at desc
   limit 1;

  -- ---- LLD-025 / LLD-434 / LLD-471: a save over a newer change is refused ------
  -- p_expected_updated_at is the stamp the caller read. A caller that sends nothing
  -- keeps today's behaviour: no stamp, no check.
  if p_expected_updated_at is not null
     and v_st_updated is not null
     and v_st_updated > p_expected_updated_at then
    raise exception 'refused:%', 'stale_save' using errcode = 'P0001';
  end if;

  -- ---- LLD-513: a save that changes nothing writes nothing ---------------------
  -- Compared against the stored lead_state, the lead fields this save writes, and
  -- the meeting. p_future_note is only written when it is not null, so a null one is
  -- not a change. The comparison is one statement so that a lead with no lead_state
  -- row yet is a change, not a null that reads as "equal".
  select coalesce(bool_and(
           s.status_code is not distinct from p_status
           and s.callback_at is not distinct from p_callback_at
           and s.budget_band is not distinct from p_budget
           and s.budget_other is not distinct from p_budget_other
           and s.payment_type is not distinct from p_pay
           and s.down_payment_code is not distinct from p_dp
           and s.down_payment_other is not distinct from p_dp_other
           and s.interest_type is not distinct from p_type
           and s.interest_area is not distinct from p_area
           and s.note is not distinct from p_note
           and (p_future_note is null or v_lead_future_note is not distinct from p_future_note)
           and coalesce(v_lead_is_dnc, false) = coalesce(p_dnc, false)
           and (
             not coalesce(p_dnc, false)
             or p_dnc_reason is null
             or v_lead_dnc_reason is not distinct from coalesce(p_dnc_reason, p_status)
           )
           and (
             p_status <> 'meeting_set'
             or p_mtg_at is null
             or v_mtg_at is not distinct from p_mtg_at
           )), false)
    into v_unchanged
    from public.lead_state s
   where s.lead_id = p_lead_id;

  if v_unchanged then
    return jsonb_build_object(
      'ok', true,
      'unchanged', true,
      'attempt_id', null,
      'meeting_id', v_meeting,
      'returned_to_pool', false,
      'status', p_status,
      'stale_check', true
    );
  end if;

  -- ---- LLD-466: the rolling attempt cap ---------------------------------------
  -- The count is the lead's non-voided attempts inside the window, across sellers,
  -- which is what the design's "rolling count" is (D2, S-PIPE-18.R1). attempts carries
  -- voided_at and not voided (0121's closing note), so the filter is voided_at is null.
  select coalesce(s.attempt_cap, 3), coalesce(s.attempt_window_days, 3)
    into v_cap, v_window
    from public.settings s
   where s.id = 1;

  select count(*) into v_count
    from public.attempts a
   where a.lead_id = p_lead_id
     and a.voided_at is null
     and a.attempted_at >= now() - make_interval(days => greatest(0, coalesce(v_window, 3)));

  if v_count >= coalesce(v_cap, 3) then
    raise exception 'refused:%', 'attempt_cap' using errcode = 'P0001';
  end if;

  -- the attempt this save is about to write is the one that reaches the cap: the lead
  -- takes the cooling clock now, so the next save on it is the refused one
  if v_count + 1 >= coalesce(v_cap, 3) then
    v_cool := public.crm_cooling_until(v_owner);
  end if;

  -- نفس قاعدة 53 بالظبط، بننده عليها بدل ما نكررها هنا
  v_returned := public.crm_lead_result_routing(p_lead_id, p_status);

  update lead_state set
    status_code = p_status,
    callback_at = p_callback_at,
    budget_band = p_budget,
    budget_other = p_budget_other,
    payment_type = p_pay,
    down_payment_code = p_dp,
    down_payment_other = p_dp_other,
    interest_type = p_type,
    interest_area = p_area,
    note = p_note,
    updated_by = v_uid,
    updated_at = now()
  where lead_id = p_lead_id;

  if not found then
    insert into lead_state (lead_id, status_code, callback_at, budget_band, budget_other,
                            payment_type, down_payment_code, down_payment_other,
                            interest_type, interest_area, note, updated_by, updated_at)
    values (p_lead_id, p_status, p_callback_at, p_budget, p_budget_other,
            p_pay, p_dp, p_dp_other, p_type, p_area, p_note, v_uid, now());
  end if;

  /* 0637: نفس علامة 64 — من غيرها guard_lead_update بيرفض أي كتابة على leads
     من السيلز، فالحفظ كله كان بيرجع للطريق القديم و«DND» عمره ما اتسجل */
  perform set_config('crm.internal', 'on', true);

  if p_future_note is not null then
    update leads set future_note = p_future_note where id = p_lead_id;
  end if;

  if p_dnc then
    update leads set is_dnc = true, dnc_reason = coalesce(p_dnc_reason, p_status) where id = p_lead_id;
  else
    update leads set is_dnc = false, dnc_reason = null where id = p_lead_id and is_dnc;
    if v_phone is not null then
      delete from suppression where phone_e164 = v_phone and source = 'lead';
    end if;
  end if;

  if p_status = 'meeting_set' and p_mtg_at is not null then
    select m.id into v_meeting from meetings m where m.lead_id = p_lead_id order by m.created_at desc limit 1;
    if v_meeting is null then
      insert into meetings (lead_id, seller_id, scheduled_at, kind)
      values (p_lead_id, v_uid, p_mtg_at, 'visit')
      returning id into v_meeting;
    else
      update meetings set scheduled_at = p_mtg_at, seller_id = v_uid where id = v_meeting;
    end if;
  end if;

  -- LLD-466: the clock the cap sets, on the attempt that reaches it
  if v_cool is not null then
    update leads set pool_clock_at = v_cool where id = p_lead_id;
  end if;

  perform set_config('crm.internal', 'off', true);

  insert into attempts (lead_id, seller_id, batch_id, channel, outcome, note)
  values (p_lead_id, v_uid, p_batch_id, coalesce(p_channel, 'call'), p_status, p_note)
  returning id into v_attempt;

  return jsonb_build_object(
    'ok', true,
    'attempt_id', v_attempt,
    'meeting_id', v_meeting,
    'returned_to_pool', v_returned,
    'status', p_status,
    'cooling_until', v_cool,
    'stale_check', true
  );
end $function$;

-- ----------------------------------------------------------------------------
-- crm_send_broadcast(text,text,uuid[])
-- ----------------------------------------------------------------------------


CREATE OR REPLACE FUNCTION public.crm_send_broadcast(p_audience text, p_body text, p_user_ids uuid[] DEFAULT NULL::uuid[])
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_me uuid := auth.uid();
  v_role text;
  v_team uuid;
  v_bcast uuid;
  v_n integer := 0;
  v_sender text;
begin
  if v_me is null then
    raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
  end if;

  select p.role_code, p.full_name into v_role, v_sender from public.profiles p where p.id = v_me;

  if coalesce(v_role, 'seller') = 'seller' then
    raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
  end if;

  if coalesce(btrim(p_body), '') = '' then
    raise exception 'refused:%', 'bcast_empty' using errcode = 'P0001';
  end if;

  if p_audience = 'pick' and coalesce(array_length(p_user_ids, 1), 0) = 0 then
    raise exception 'refused:%', 'bcast_no_pick' using errcode = 'P0001';
  end if;

  if p_audience not in ('all', 'team', 'pick') then
    raise exception 'refused:%', 'unknown_audience' using errcode = 'P0001';
  end if;

  if p_audience = 'all' and not public.is_company_wide() then
    raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
  end if;

  if p_audience = 'pick' and public.is_team_lead() and not public.is_company_wide() then
    if exists (select 1 from unnest(p_user_ids) u
                where not public.same_team(u)) then
      raise exception 'refused:%', 'not_my_team' using errcode = 'P0001';
    end if;
  end if;

  v_team := public.my_team_lead_id();

  insert into public.broadcasts (sender_id, sender_name, body, audience, recipient_count)
  values (v_me, v_sender, btrim(p_body), p_audience, 0)
  returning id into v_bcast;

  with targets as (
    select p.id
      from public.profiles p
     where p.active
       and p.deleted_at is null
       and p.id <> v_me
       and case
             when p_audience = 'pick' then p.id = any (p_user_ids)
             when p_audience = 'team' then coalesce(p.team_lead_id, p.id) = v_team
             else true
           end
  ), made as (
    insert into public.broadcast_recipients (broadcast_id, user_id)
    select v_bcast, t.id from targets t
    returning user_id
  ), noted as (
    insert into public.notifications (user_id, event, title, body)
    select m.user_id, 'broadcast', 'رسالة من الإدارة', btrim(p_body) from made m
    returning 1
  )
  select count(*) into v_n from made;

  update public.broadcasts set recipient_count = v_n where id = v_bcast;

  return jsonb_build_object('ok', true, 'broadcast_id', v_bcast, 'recipients', v_n);
end $function$;

-- ----------------------------------------------------------------------------
-- crm_set_dnc(uuid,boolean,text)
-- ----------------------------------------------------------------------------


CREATE OR REPLACE FUNCTION public.crm_set_dnc(p_lead_id uuid, p_dnc boolean, p_reason text DEFAULT NULL::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_uid uuid := auth.uid();
  v_owner uuid;
  v_role text;
  v_phone text;
begin
  if v_uid is null then
    raise exception 'refused:%', 'not_authenticated' using errcode = 'P0001';
  end if;

  select l.owner_id, l.phone_e164 into v_owner, v_phone from public.leads l where l.id = p_lead_id;
  if v_owner is null then
    raise exception 'refused:%', 'lead_not_found' using errcode = 'P0001';
  end if;

  select p.role_code into v_role from public.profiles p where p.id = v_uid;
  if v_owner <> v_uid and coalesce(v_role, '') not in ('owner', 'team_lead', 'head_of_sales') then
    raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
  end if;

  perform set_config('crm.internal', 'on', true);

  if coalesce(p_dnc, false) then
    update public.leads
       set is_dnc = true,
           dnc_reason = coalesce(p_reason, 'DND'),
           updated_at = now()
     where id = p_lead_id;
  else
    update public.leads
       set is_dnc = false,
           dnc_reason = null,
           updated_at = now()
     where id = p_lead_id and is_dnc;
    if v_phone is not null then
      delete from public.suppression where phone_e164 = v_phone and source = 'lead';
    end if;
  end if;

  perform set_config('crm.internal', 'off', true);

  return jsonb_build_object('ok', true, 'is_dnc', coalesce(p_dnc, false));
end $function$;

-- ----------------------------------------------------------------------------
-- crm_set_load_cap(uuid,integer)
-- ----------------------------------------------------------------------------


CREATE OR REPLACE FUNCTION public.crm_set_load_cap(p_seller uuid, p_cap integer)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_me uuid := auth.uid();
  v_old integer;
begin
  if v_me is null then
    raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
  end if;

  if not public.is_company_wide() then
    if not public.is_team_lead() then
      raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
    end if;
    if not public.same_team(p_seller) then
      raise exception 'refused:%', 'not_my_team' using errcode = 'P0001';
    end if;
  end if;

  if p_cap is not null and (p_cap < 1 or p_cap > 1000) then
    raise exception 'refused:%', 'load_cap_range' using errcode = 'P0001';
  end if;

  select p.load_cap into v_old from public.profiles p where p.id = p_seller;
  if not found then
    raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
  end if;

  update public.profiles set load_cap = p_cap where id = p_seller;

  perform public.crm_audit_write('settings', 'profiles', p_seller, 'load_cap',
    v_old::text, p_cap::text,
    jsonb_build_object('reason', 'load cap', 'scope', 'seller'));

  return jsonb_build_object('ok', true, 'seller_id', p_seller, 'load_cap', p_cap);
end $function$;

-- ----------------------------------------------------------------------------
-- crm_set_pool_days(text,uuid,integer)
-- ----------------------------------------------------------------------------


CREATE OR REPLACE FUNCTION public.crm_set_pool_days(p_scope text, p_id uuid, p_days integer)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_me uuid := auth.uid();
  v_target uuid;
  v_old integer;
begin
  if v_me is null then
    raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
  end if;

  if p_days is null or p_days < 1 or p_days > 365 then
    raise exception 'refused:%', 'pool_days_range' using errcode = 'P0001';
  end if;

  if p_scope = 'company' then
    if not public.is_company_wide() then
      raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
    end if;
    -- 0121 added settings.pool_days, so the company step is storable now; the refusal
    -- that stood here was written when the column did not exist.
    select s.pool_days into v_old from public.settings s where s.id = 1;
    update public.settings set pool_days = p_days, updated_at = now() where id = 1;
    perform public.crm_audit_write('settings', 'settings', null, 'pool_days',
      v_old::text, p_days::text, jsonb_build_object('scope', 'company'));
    return jsonb_build_object('ok', true, 'scope', 'company', 'pool_days', p_days);
  end if;

  if p_scope = 'seller' then
    v_target := p_id;
  elsif p_scope = 'team' then
    v_target := coalesce(
      (select p.team_lead_id from public.profiles p where p.id = p_id),
      p_id);
  else
    raise exception 'refused:%', 'unknown_scope' using errcode = 'P0001';
  end if;

  if not public.is_company_wide() then
    if not public.is_team_lead() then
      raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
    end if;
    if not public.same_team(v_target) then
      raise exception 'refused:%', 'not_my_team' using errcode = 'P0001';
    end if;
  end if;

  select p.pool_days into v_old from public.profiles p where p.id = v_target;
  if not found then
    raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
  end if;

  update public.profiles set pool_days = p_days where id = v_target;

  perform public.crm_audit_write('settings', 'profiles', v_target, 'pool_days',
    v_old::text, p_days::text,
    jsonb_build_object('scope', p_scope, 'team_lead', public.my_team_lead_id()));

  return jsonb_build_object('ok', true, 'scope', p_scope, 'id', v_target, 'pool_days', p_days);
end $function$;

-- ----------------------------------------------------------------------------
-- crm_set_sale_split(uuid,numeric,numeric)
-- ----------------------------------------------------------------------------


CREATE OR REPLACE FUNCTION public.crm_set_sale_split(p_sale_id uuid, p_split_pct_closing numeric DEFAULT NULL::numeric, p_split_pct_tl numeric DEFAULT NULL::numeric)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_me uuid := auth.uid();
  v_s public.sales;
  v_close numeric;
  v_tl numeric;
  v_cc numeric; v_ct numeric;
begin
  if v_me is null then raise exception 'refused:%', 'not_authenticated' using errcode = 'P0001'; end if;
  if not public.is_company_wide() then raise exception 'refused:%', 'rate_not_yours' using errcode = 'P0001'; end if;
  select * into v_s from public.sales where id = p_sale_id;
  if v_s.id is null then raise exception 'refused:%', 'sale_not_found' using errcode = 'P0001'; end if;

  v_close := coalesce(p_split_pct_closing, v_s.split_pct_closing);
  v_tl    := coalesce(p_split_pct_tl,      v_s.split_pct_tl);
  if v_close < 0 or v_close > 100 then raise exception 'refused:%', 'rate_out_of_range' using errcode = 'P0001'; end if;
  if v_tl    < 0 or v_tl    > 100 then raise exception 'refused:%', 'rate_out_of_range' using errcode = 'P0001'; end if;

  v_cc := public.crm_sale_commission(v_s.amount, v_close);
  v_ct := public.crm_sale_commission(v_s.amount, v_tl);

  insert into public.sale_split_history (sale_id, changed_by,
      old_pct_closing, new_pct_closing, old_commission_closing, new_commission_closing,
      old_commission_source, new_commission_source)
  values (p_sale_id, v_me, v_s.split_pct_closing, v_close,
          v_s.commission_closing, v_cc, v_s.commission_source, v_ct);

  update public.sales
     set split_pct_closing = v_close, commission_closing = v_cc,
         split_pct_tl = v_tl, commission_tl = v_ct,
         split_pct_source = 0, commission_source = 0,
         updated_at = now(), updated_by = v_me
   where id = p_sale_id;

  return jsonb_build_object('sale_id', p_sale_id,
                            'split_pct_closing', v_close, 'commission_closing', v_cc,
                            'split_pct_tl', v_tl, 'commission_tl', v_ct,
                            'split_pct_source', 0, 'commission_source', 0);
end $function$;

-- ----------------------------------------------------------------------------
-- crm_settings_log(date,date,integer)
-- ----------------------------------------------------------------------------


CREATE OR REPLACE FUNCTION public.crm_settings_log(p_from date DEFAULT NULL::date, p_to date DEFAULT NULL::date, p_limit integer DEFAULT 200)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_me uuid := auth.uid();
  v_from timestamptz;
  v_to timestamptz;
  v_rows jsonb;
begin
  if v_me is null then raise exception 'refused:%', 'not_authenticated' using errcode = 'P0001'; end if;
  if not public.is_company_wide() then
    raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
  end if;

  v_from := case when p_from is null then null
                 else (p_from::timestamp at time zone 'Africa/Cairo') end;
  v_to := case when p_to is null then null
               else ((p_to + 1)::timestamp at time zone 'Africa/Cairo') end;

  select coalesce(jsonb_agg(x order by x->>'at' desc), '[]'::jsonb) into v_rows
    from (
      select jsonb_build_object(
               'id', a.id,
               'at', a.at,
               'actor_id', a.actor_id,
               'actor_name', coalesce(p.full_name, p.username, '—'),
               'entity', a.entity,
               'entity_id', a.entity_id,
               'field', a.detail ->> 'field',
               'old_value', a.detail ->> 'old_value',
               'new_value', a.detail ->> 'new_value') as x
        from public.audit_log a
        left join public.profiles p on p.id = a.actor_id
       where a.action = 'settings'
         and (v_from is null or a.at >= v_from)
         and (v_to is null or a.at < v_to)
       order by a.at desc
       limit greatest(1, least(coalesce(p_limit, 200), 1000))
    ) t;

  return jsonb_build_object('rows', v_rows,
                            'count', jsonb_array_length(v_rows));
end $function$;

-- ----------------------------------------------------------------------------
-- crm_settings_update(jsonb)
-- ----------------------------------------------------------------------------


CREATE OR REPLACE FUNCTION public.crm_settings_update(p_patch jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_me uuid := auth.uid();
  v_key text;
  v_val jsonb;
  v_old text;
  v_new text;
  v_changed text[] := '{}';
begin
  if v_me is null then
    raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
  end if;

  if p_patch is null or jsonb_typeof(p_patch) <> 'object' then
    raise exception 'refused:%', 'bad_patch' using errcode = 'P0001';
  end if;

  for v_key, v_val in select key, value from jsonb_each(p_patch) loop
    if not exists (select 1
                     from information_schema.columns c
                    where c.table_schema = 'public'
                      and c.table_name = 'settings'
                      and c.column_name = v_key) then
      raise exception 'refused:%', 'unknown_setting' using errcode = 'P0001';
    end if;

    if v_key in ('office_label', 'office_lat', 'office_lng', 'office_radius_m') then
      if not public.is_owner() then
        raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
      end if;
    elsif v_key in ('batch_size', 'notification_defaults', 'work_start', 'work_end',
                    'attempt_cap', 'cooling_hours', 'pool_days') then
      if not public.is_company_wide() then
        raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
      end if;
    else
      if not public.is_owner() then
        raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
      end if;
    end if;

    execute format('select (%I)::text from public.settings where id = 1', v_key) into v_old;
    execute format('update public.settings set %I = %L where id = 1', v_key, v_val #>> '{}');
    execute format('select (%I)::text from public.settings where id = 1', v_key) into v_new;

    if v_old is distinct from v_new then
      v_changed := v_changed || v_key;
      perform public.crm_audit_write('settings', 'settings', null, v_key, v_old, v_new, '{}'::jsonb);
    end if;
  end loop;

  return jsonb_build_object('ok', true, 'changed', to_jsonb(v_changed));
end $function$;

-- ----------------------------------------------------------------------------
-- crm_suite_status_write(jsonb)
-- ----------------------------------------------------------------------------


CREATE OR REPLACE FUNCTION public.crm_suite_status_write(p jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_me   uuid := auth.uid();
  v_user text;
  n_reqs_total  integer := nullif(p->>'reqs_total','')::integer;
  n_reqs_impl   integer := nullif(p->>'reqs_implemented','')::integer;
  n_reqs_tested integer := nullif(p->>'reqs_tested','')::integer;
  n_reqs_passed integer := nullif(p->>'reqs_passed','')::integer;
  n_cases_total integer := nullif(p->>'cases_total','')::integer;
  n_cases_exec  integer := nullif(p->>'cases_executed','')::integer;
  n_cases_pass  integer := nullif(p->>'cases_passed','')::integer;
  n_cases_fail  integer := nullif(p->>'cases_failed','')::integer;
  v_build text := nullif(btrim(coalesce(p->>'build','')), '');
begin
  if v_me is null then raise exception 'refused:%', 'not_authenticated' using errcode = 'P0001'; end if;
  select pr.username into v_user from public.profiles pr where pr.id = v_me;
  if coalesce(v_user, '') <> 'qa' then
    raise exception 'the status row is written by the test account only';
  end if;

  if least(coalesce(n_reqs_total,0), coalesce(n_reqs_impl,0), coalesce(n_reqs_tested,0),
           coalesce(n_reqs_passed,0), coalesce(n_cases_total,0), coalesce(n_cases_exec,0),
           coalesce(n_cases_pass,0), coalesce(n_cases_fail,0)) < 0 then
    raise exception 'refused:%', 'bad_measurement' using errcode = 'P0001';
  end if;
  if n_reqs_tested is not null and n_reqs_total is not null and n_reqs_tested > n_reqs_total then
    raise exception 'tested requirements cannot exceed the total';
  end if;
  if n_reqs_impl is not null and n_reqs_total is not null and n_reqs_impl > n_reqs_total then
    raise exception 'implemented requirements cannot exceed the total';
  end if;
  if n_cases_exec is not null and n_cases_total is not null and n_cases_exec > n_cases_total then
    raise exception 'refused:%', 'bad_measurement' using errcode = 'P0001';
  end if;
  if n_cases_pass is not null and n_cases_exec is not null and n_cases_pass > n_cases_exec then
    raise exception 'passed cases cannot exceed the executed cases';
  end if;
  if n_cases_fail is not null and n_cases_exec is not null
     and coalesce(n_cases_pass,0) + n_cases_fail > n_cases_exec then
    raise exception 'passed plus failed cannot exceed the executed cases';
  end if;

  insert into public.suite_status as s (
    id, implemented, can_run, passed,
    reqs_total, reqs_implemented, reqs_tested, reqs_passed,
    cases_total, cases_executed, cases_passed, cases_failed,
    build, run_at, updated_at, updated_by)
  values (
    1, coalesce(n_reqs_impl,0), coalesce(n_reqs_tested,0), coalesce(n_reqs_passed,0),
    n_reqs_total, n_reqs_impl, n_reqs_tested, n_reqs_passed,
    n_cases_total, n_cases_exec, n_cases_pass, n_cases_fail,
    v_build, now(), now(), v_me)
  on conflict (id) do update set
    implemented      = excluded.implemented,
    can_run          = excluded.can_run,
    passed           = excluded.passed,
    reqs_total       = excluded.reqs_total,
    reqs_implemented = excluded.reqs_implemented,
    reqs_tested      = excluded.reqs_tested,
    reqs_passed      = excluded.reqs_passed,
    cases_total      = excluded.cases_total,
    cases_executed   = excluded.cases_executed,
    cases_passed     = excluded.cases_passed,
    cases_failed     = excluded.cases_failed,
    build            = excluded.build,
    run_at           = excluded.run_at,
    updated_at       = excluded.updated_at,
    updated_by       = excluded.updated_by;

  return jsonb_build_object(
    'reqs_total', n_reqs_total, 'reqs_implemented', n_reqs_impl,
    'reqs_tested', n_reqs_tested, 'reqs_passed', n_reqs_passed,
    'cases_total', n_cases_total, 'cases_executed', n_cases_exec,
    'cases_passed', n_cases_pass, 'cases_failed', n_cases_fail,
    'build', v_build, 'run_at', now());
end $function$;

-- ----------------------------------------------------------------------------
-- crm_sweep_test_leads()
-- ----------------------------------------------------------------------------


CREATE OR REPLACE FUNCTION public.crm_sweep_test_leads()
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_uid uuid := auth.uid();
  v_ids uuid[];
  v_n int := 0;
begin
  if v_uid is null then
    raise exception 'refused:%', 'not_authenticated' using errcode = 'P0001';
  end if;

  select array_agg(id) into v_ids
    from public.leads
   where coalesce(is_test, false)
     and owner_id is null;

  if v_ids is null then
    return 0;
  end if;

  delete from public.attempts where lead_id = any(v_ids);
  delete from public.meetings where lead_id = any(v_ids);
  delete from public.lead_labels where lead_id = any(v_ids);
  delete from public.lead_events where lead_id = any(v_ids);
  delete from public.batch_leads where lead_id = any(v_ids);
  delete from public.lead_state where lead_id = any(v_ids);
  delete from public.leads where id = any(v_ids);
  get diagnostics v_n = row_count;

  return v_n;
end $function$;

-- ----------------------------------------------------------------------------
-- crm_target_upsert(date,text,uuid,text,numeric)
-- ----------------------------------------------------------------------------


CREATE OR REPLACE FUNCTION public.crm_target_upsert(p_period date, p_scope text, p_seller_id uuid, p_metric text, p_value numeric)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_me uuid := auth.uid();
  v_month date := date_trunc('month', p_period)::date;
  v_id uuid;
  v_old numeric;
begin
  if v_me is null then
    raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
  end if;

  if p_scope not in ('company', 'seller', 'team') then
    raise exception 'refused:%', 'unknown_scope' using errcode = 'P0001';
  end if;

  -- LLD-684: a team's target is the row whose seller is the team lead, because a team
  -- is its team lead (the same resolution decision 2 uses for pool_days). A caller that
  -- names a team passes its lead; the row is stored against that profile.
  if p_scope = 'team' then
    if p_seller_id is null or not exists (select 1 from public.profiles p
                                           where p.id = p_seller_id and p.role_code = 'team_lead') then
      raise exception 'refused:%', 'not_my_team' using errcode = 'P0001';
    end if;
  end if;

  if p_metric not in ('calls', 'qualified', 'meetings', 'held', 'sales', 'units', 'revenue') then
    raise exception 'refused:%', 'unknown_metric' using errcode = 'P0001';
  end if;

  if not public.is_company_wide() then
    if not public.is_team_lead() then
      raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
    end if;
    if p_seller_id is null or not public.same_team(p_seller_id) then
      raise exception 'refused:%', 'not_my_team' using errcode = 'P0001';
    end if;
  end if;

  -- targets_unique_idx is an expression index (scope, coalesce(seller_id, zero), ...),
  -- so the upsert is a read then an insert or an update rather than ON CONFLICT.
  select t.id, t.target_value into v_id, v_old
    from public.targets t
   where t.period_month = v_month
     and t.scope = p_scope
     and t.metric = p_metric
     and t.seller_id is not distinct from p_seller_id;

  if v_id is null then
    insert into public.targets (scope, seller_id, period_month, metric, target_value, created_by)
    values (p_scope, p_seller_id, v_month, p_metric, p_value, v_me)
    returning id into v_id;
  else
    update public.targets
       set target_value = p_value,
           updated_at = now()
     where id = v_id;
  end if;

  perform public.crm_audit_write('settings', 'targets', v_id, p_metric,
    v_old::text, p_value::text,
    jsonb_build_object('scope', p_scope, 'seller_id', p_seller_id, 'period', v_month));

  return jsonb_build_object('ok', true, 'target_id', v_id, 'scope', p_scope,
                            'seller_id', p_seller_id, 'period_month', v_month,
                            'metric', p_metric, 'target_value', p_value);
end $function$;

-- ----------------------------------------------------------------------------
-- crm_update_sale(uuid,numeric,uuid,date,uuid,text)
-- ----------------------------------------------------------------------------


CREATE OR REPLACE FUNCTION public.crm_update_sale(p_sale_id uuid, p_amount numeric DEFAULT NULL::numeric, p_unit_id uuid DEFAULT NULL::uuid, p_sale_date date DEFAULT NULL::date, p_closing_seller uuid DEFAULT NULL::uuid, p_client_name text DEFAULT NULL::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_me uuid := auth.uid();
  v_s public.sales;
  v_lead public.leads;
  v_p public.freelancer_payouts;
  v_amount numeric;
  v_cc numeric; v_cs numeric;
begin
  if v_me is null then raise exception 'refused:%', 'not_authenticated' using errcode = 'P0001'; end if;
  select * into v_s from public.sales where id = p_sale_id;
  if v_s.id is null then raise exception 'refused:%', 'sale_not_found' using errcode = 'P0001'; end if;
  select * into v_lead from public.leads where id = v_s.lead_id;

  if not (public.is_company_wide() or v_s.closing_seller_id = v_me or v_lead.owner_id = v_me) then
    raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
  end if;

  if p_sale_date is not null and p_sale_date <> v_s.sale_date and v_s.freelancer_payout_id is not null then
    select * into v_p from public.freelancer_payouts where id = v_s.freelancer_payout_id;
    if v_p.id is not null then
      if v_p.paid_at is not null then
        raise exception 'refused:%', 'sale_in_paid_payout' using errcode = 'P0001';
      end if;
      if date_trunc('month', p_sale_date)::date <> v_p.period_month then
        raise exception 'refused:%', 'sale_in_payout_month'
          using errcode = 'P0001',
                detail = format('period=%s', v_p.period_month);
      end if;
    end if;
  end if;

  v_amount := coalesce(p_amount, v_s.amount);
  if v_amount <= 0 then raise exception 'refused:%', 'amount_not_positive' using errcode = 'P0001'; end if;
  v_cc := public.crm_sale_commission(v_amount, v_s.split_pct_closing);
  v_cs := public.crm_sale_commission(v_amount, v_s.split_pct_source);

  if p_closing_seller is not null and p_closing_seller <> v_s.closing_seller_id then
    if not exists (select 1 from public.profiles p where p.id = p_closing_seller) then
      raise exception 'refused:%', 'seller_not_found' using errcode = 'P0001';
    end if;
  end if;

  update public.sales
     set amount = v_amount,
         unit_id = coalesce(p_unit_id, unit_id),
         sale_date = coalesce(p_sale_date, sale_date),
         closing_seller_id = coalesce(p_closing_seller, closing_seller_id),
         commission_closing = v_cc,
         commission_source = v_cs,
         updated_at = now(), updated_by = v_me
   where id = p_sale_id;

  if v_amount <> v_s.amount then
    perform public.crm_audit_write('account', 'sales', p_sale_id, 'amount',
      v_s.amount::text, v_amount::text, '{}'::jsonb);
  end if;
  if p_unit_id is not null and p_unit_id is distinct from v_s.unit_id then
    perform public.crm_audit_write('account', 'sales', p_sale_id, 'unit_id',
      v_s.unit_id::text, p_unit_id::text, '{}'::jsonb);
  end if;
  if p_sale_date is not null and p_sale_date <> v_s.sale_date then
    perform public.crm_audit_write('account', 'sales', p_sale_id, 'sale_date',
      v_s.sale_date::text, p_sale_date::text, '{}'::jsonb);
  end if;
  if p_closing_seller is not null and p_closing_seller <> v_s.closing_seller_id then
    perform public.crm_audit_write('account', 'sales', p_sale_id, 'closing_seller_id',
      v_s.closing_seller_id::text, p_closing_seller::text, '{}'::jsonb);
  end if;
  if coalesce(btrim(p_client_name), '') <> '' and btrim(p_client_name) <> coalesce(v_lead.full_name, '') then
    update public.leads set full_name = btrim(p_client_name) where id = v_s.lead_id;
    perform public.crm_audit_write('account', 'leads', v_s.lead_id, 'full_name',
      v_lead.full_name, btrim(p_client_name), jsonb_build_object('via', 'sale_correction'));
  end if;

  return jsonb_build_object('sale_id', p_sale_id, 'amount', v_amount,
                            'split_pct_closing', v_s.split_pct_closing,
                            'split_pct_source', v_s.split_pct_source,
                            'commission_closing', v_cc, 'commission_source', v_cs,
                            'freelancer_id', v_s.freelancer_id,
                            'freelancer_commission', v_s.freelancer_commission,
                            'net_to_company', round(v_amount - v_cc - v_cs - coalesce(v_s.freelancer_commission, 0), 2));
end $function$;

-- ----------------------------------------------------------------------------
-- crm_void_attempt(bigint,text)
-- ----------------------------------------------------------------------------


CREATE OR REPLACE FUNCTION public.crm_void_attempt(p_attempt_id bigint, p_prev_status text DEFAULT NULL::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_uid uuid := auth.uid();
  v_row record;
  v_owner uuid;
  v_status text;
  v_restored boolean := false;
  v_conflict boolean := false;
begin
  if v_uid is null then
    raise exception 'refused:%', 'not_authenticated' using errcode = 'P0001';
  end if;

  select a.id, a.seller_id, a.attempted_at, a.voided_at, a.lead_id
    into v_row
    from public.attempts a
   where a.id = p_attempt_id;

  if v_row.id is null then
    raise exception 'refused:%', 'attempt_not_found' using errcode = 'P0001';
  end if;
  if v_row.seller_id <> v_uid then
    raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
  end if;
  if v_row.voided_at is null
     and v_row.attempted_at < now() - interval '2 minutes' then
    raise exception 'refused:%', 'undo_window' using errcode = 'P0001';
  end if;

  if v_row.voided_at is null then
    update public.attempts set voided_at = now() where id = p_attempt_id;
    update public.leads
       set attempt_count = greatest(0, coalesce(attempt_count, 0) - 1)
     where id = v_row.lead_id;
  end if;

  v_status := nullif(btrim(coalesce(p_prev_status, '')), '');

  if v_status is not null then
    select l.owner_id into v_owner from public.leads l where l.id = v_row.lead_id;

    /* لو الليد رجع للبول بسبب الطلب اللي بنلغيه، أو لسه مع اللي بيتراجع،
       بنرجّع حالته زي ما كانت. لو بقى مع سيلز تاني، بنلغي المحاولة بس
       ومانلمسش ليد حد تاني. */
    if v_owner is null or v_owner = v_uid then
      update public.lead_state
         set status_code = v_status, updated_by = v_uid, updated_at = now()
       where lead_id = v_row.lead_id;
      if not found then
        insert into public.lead_state (lead_id, status_code, updated_by, updated_at)
        values (v_row.lead_id, v_status, v_uid, now());
      end if;
      v_restored := true;
    else
      v_conflict := true;
    end if;
  end if;

  return jsonb_build_object(
    'ok', true,
    'voided', true,
    'restored', v_restored,
    'owner_conflict', v_conflict,
    'status', v_status
  );
end $function$;

-- ----------------------------------------------------------------------------
-- crm_void_sale(uuid,text)
-- ----------------------------------------------------------------------------


CREATE OR REPLACE FUNCTION public.crm_void_sale(p_sale_id uuid, p_reason text DEFAULT NULL::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_me uuid := auth.uid();
  v_s public.sales;
  v_p public.freelancer_payouts;
  v_rest numeric;
  /* the clawback belongs to the NEXT month: this month's statement already shows
     the overpayment, and next month's payout is what absorbs it */
  v_month date := (date_trunc('month', (now() at time zone 'Africa/Cairo')::date) + interval '1 month')::date;
  v_adj uuid;
begin
  if v_me is null then raise exception 'refused:%', 'not_authenticated' using errcode = 'P0001'; end if;
  if not public.is_company_wide() then
    raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
  end if;
  select * into v_s from public.sales where id = p_sale_id and voided_at is null;
  if v_s.id is null then raise exception 'refused:%', 'sale_not_found' using errcode = 'P0001'; end if;

  if v_s.freelancer_payout_id is not null then
    select * into v_p from public.freelancer_payouts where id = v_s.freelancer_payout_id;
    if v_p.id is not null and v_p.paid_at is not null then
      /* the money already left: recover it in the next payout instead of
         stranding the sale or rewriting a paid month */
      insert into public.freelancer_adjustments (freelancer_id, sale_id, payout_id, period_month, amount, reason, created_by)
      values (v_p.freelancer_id, v_s.id, v_p.id, v_month,
              -1 * coalesce(v_s.freelancer_commission, 0),
              coalesce(nullif(btrim(p_reason), ''), 'بيعة ملغية بعد ما المستخلص اتدفع'), v_me)
      returning id into v_adj;
    elsif v_p.id is not null then
      v_rest := round(v_p.amount - coalesce(v_s.freelancer_commission, 0), 2);
      if v_rest <= 0 then
        update public.freelancer_payouts
           set voided_at = now(), void_reason = 'كل بنود المستخلص اتلغت'
         where id = v_p.id;
      else
        update public.freelancer_payouts set amount = v_rest where id = v_p.id;
      end if;
    end if;
  end if;

  update public.sales
     set voided_at = now(), voided_by = v_me, void_reason = p_reason,
         freelancer_payout_id = null, updated_at = now(), updated_by = v_me
   where id = p_sale_id;

  update public.leads
     set closed_at = null, closed_by = null, closed_sale_id = null, updated_at = now()
   where id = v_s.lead_id;

  insert into public.lead_events (lead_id, event_type, actor_id, note, meta, at)
  values (v_s.lead_id, 'sale_voided', v_me, p_reason,
          jsonb_build_object('sale_id', v_s.id, 'amount', v_s.amount), now());
  insert into public.lead_events (lead_id, event_type, actor_id, note, meta, at)
  values (v_s.lead_id, 'lead_reopened', v_me, 'sale voided',
          jsonb_build_object('sale_id', v_s.id), now());

  perform public.crm_audit_write(
    p_kind         => 'account',
    p_target_table => 'sales',
    p_target_id    => v_s.id,
    p_field        => 'voided_at',
    p_old          => null,
    p_new          => now()::text,
    p_meta         => jsonb_build_object(
                        'sale_id', v_s.id, 'lead_id', v_s.lead_id,
                        'amount', v_s.amount, 'reason', p_reason, 'voided_by', v_me,
                        'payout_detached', v_s.freelancer_payout_id,
                        'clawback_adjustment_id', v_adj));

  return jsonb_build_object('sale_id', v_s.id, 'lead_id', v_s.lead_id, 'reopened', true,
                            'clawback_adjustment_id', v_adj);
end $function$;

-- ============================================================================
-- reverse
--
--   re-apply the current definitions from the files named in the map for each function
--   above, and 0119:1069-1148 for crm_set_pool_days' company refusal.
-- ============================================================================
