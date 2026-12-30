-- ============================================================================
-- 0189_the_not_yours_family_is_split.sql
--
-- Status: applied on the scratch chain only. Not deployed, not pushed.
--
-- What it does
--   Splits the not_yours collapse of 0187/0188 into the distinct refusals it had
--   swallowed. "Not your team's" and "you may not close this batch" are not the same
--   message to the person reading them, and one dictionary line for eleven sentences
--   says nothing useful to any of them. not_yours keeps the plain ownership case.
--
-- Closes
--   LLD-015  the refusals say what they mean; the family is no longer one code
--
-- Design references
--   LLD.md 4.11, the i18n err.* dictionary
--
-- Dependencies
--   0187 and 0188 (the sweep this refines)
--
-- Behaviour changes to check before deploy
--   1. Eleven sentences now raise twelve codes instead of not_yours:
--      batch_not_yours, batch_size_not_yours, deal_not_yours, freelancer_not_yours,
--      adjustment_not_yours, payout_not_yours, owner_or_tl_only, route_to_owner,
--      reopen_not_yours, settings_log_not_yours, profile_fields_owner_only.
--      The dictionary needs a line for each; the old sentences are in the table sent
--      with this block.
--   2. not_yours is unchanged where the refusal really is "this is not yours" — the
--      lead ownership refusals in crm_save_result, crm_set_dnc and the rest.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- close_batch(uuid)
-- ----------------------------------------------------------------------------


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
  update public.batch_leads set closed_at = now() where batch_id = p_batch and closed_at is null;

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
    raise exception 'refused:%', 'deal_not_yours' using errcode = 'P0001';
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
    raise exception 'refused:%', 'adjustment_not_yours' using errcode = 'P0001';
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
    raise exception 'refused:%', 'payout_not_yours' using errcode = 'P0001';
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
    raise exception 'refused:%', 'payout_not_yours' using errcode = 'P0001';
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
    raise exception 'refused:%', 'freelancer_not_yours' using errcode = 'P0001';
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
-- crm_return_to_pool(uuid[])
-- ----------------------------------------------------------------------------


CREATE OR REPLACE FUNCTION public.crm_return_to_pool(p_leads uuid[])
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_me uuid := auth.uid();
  v_role text;
  v_ok uuid[];
  v_n int := 0;
  v_ready int := 0;
begin
  if v_me is null then raise exception 'refused:%', 'not_authenticated' using errcode = 'P0001'; end if;
  select role_code into v_role from public.profiles where id = v_me;
  if coalesce(v_role, '') not in ('owner', 'head_of_sales', 'team_lead') then
    raise exception 'refused:%', 'owner_or_tl_only' using errcode = 'P0001';
  end if;

  select array_agg(x) into v_ok from unnest(p_leads) x where public.crm_scope_ok(x, v_role, v_me);
  if v_ok is null then return jsonb_build_object('returned', 0, 'pool_ready', 0); end if;

  update public.batch_leads bl set closed_at = now()
   where bl.lead_id = any(v_ok) and bl.closed_at is null;

  update public.leads l set owner_id = null, locked_until = null, updated_at = now()
   where l.id = any(v_ok);
  get diagnostics v_n = row_count;

  select count(*) into v_ready from public.lead_pool p where p.id = any(v_ok);
  return jsonb_build_object('returned', v_n, 'pool_ready', v_ready);
end $function$;

-- ----------------------------------------------------------------------------
-- crm_route_leads(uuid[],uuid)
-- ----------------------------------------------------------------------------


CREATE OR REPLACE FUNCTION public.crm_route_leads(p_leads uuid[], p_to uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_me uuid := auth.uid();
  v_role text;
  v_target_role text;
  v_ok uuid[];
  v_batch uuid;
  v_n int := 0;
begin
  if v_me is null then raise exception 'refused:%', 'not_authenticated' using errcode = 'P0001'; end if;
  select role_code into v_role from public.profiles where id = v_me;
  if coalesce(v_role, '') not in ('owner', 'head_of_sales', 'team_lead') then
    raise exception 'refused:%', 'owner_or_tl_only' using errcode = 'P0001';
  end if;

  select role_code into v_target_role from public.profiles where id = p_to and coalesce(active, true) = true;
  if v_target_role is null then raise exception 'refused:%', 'seller_not_found' using errcode = 'P0001'; end if;
  if v_target_role = 'owner' then raise exception 'refused:%', 'route_to_owner' using errcode = 'P0001'; end if;
  if v_role = 'team_lead' then
    if not (p_to = v_me or exists (select 1 from public.profiles pr where pr.id = p_to and pr.team_lead_id = v_me)) then
      raise exception 'refused:%', 'not_my_team' using errcode = 'P0001';
    end if;
  end if;

  select array_agg(x) into v_ok from unnest(p_leads) x where public.crm_scope_ok(x, v_role, v_me);
  if v_ok is null then return jsonb_build_object('routed', 0, 'batch_id', null); end if;

  select id into v_batch from public.batches where seller_id = p_to and status = 'open' order by opened_at limit 1;
  if v_batch is null then
    insert into public.batches (seller_id, status, size, opened_at)
    values (p_to, 'open', 0, now()) returning id into v_batch;
  end if;

  update public.batch_leads bl set closed_at = now()
   where bl.lead_id = any(v_ok) and bl.closed_at is null and bl.batch_id <> v_batch;

  insert into public.batch_leads (batch_id, lead_id, added_at)
  select v_batch, x, now() from unnest(v_ok) x
   where not exists (select 1 from public.batch_leads bl2 where bl2.batch_id = v_batch and bl2.lead_id = x);

  /* LLD-001, LLD-1278: the owner write is crm_claim_leads, not an inline update, so
     routing goes through the one function the design allows it in and gets the cap
     check, the pool-flag clear and the pool clock with it. It returns the count. */
  v_n := coalesce((public.crm_claim_leads(v_ok, p_to, 'route', null) ->> 'assigned')::int, 0);

  update public.batches b
     set size = (select count(*) from public.batch_leads bl where bl.batch_id = v_batch and bl.closed_at is null)
   where b.id = v_batch;

  return jsonb_build_object('routed', v_n, 'batch_id', v_batch);
end $function$;

-- ----------------------------------------------------------------------------
-- crm_set_batch_size(integer)
-- ----------------------------------------------------------------------------


CREATE OR REPLACE FUNCTION public.crm_set_batch_size(p_size integer)
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_role text;
  v_size int := greatest(1, least(coalesce(p_size, 10), 50));
begin
  select role_code into v_role from public.profiles where id = auth.uid();
  if coalesce(v_role, '') not in ('head_of_sales', 'owner') then
    raise exception 'refused:%', 'batch_size_not_yours' using errcode = 'P0001';
  end if;
  update public.settings set batch_size = v_size, updated_at = now(), updated_by = auth.uid() where id = 1;
  return v_size;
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
    raise exception 'refused:%', 'settings_log_not_yours' using errcode = 'P0001';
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
    raise exception 'refused:%', 'reopen_not_yours' using errcode = 'P0001';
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

-- ----------------------------------------------------------------------------
-- guard_profile_update()
-- ----------------------------------------------------------------------------


CREATE OR REPLACE FUNCTION public.guard_profile_update()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin
  if auth.uid() is null or public.is_owner() then return new; end if;
  if new.role_code is distinct from old.role_code
     or new.active is distinct from old.active
     or new.team_lead_id is distinct from old.team_lead_id then
    raise exception 'refused:%', 'profile_fields_owner_only' using errcode = 'P0001';
  end if;
  return new;
end;
$function$;

-- ============================================================================
-- reverse
--
--   re-apply 0187 and 0188 for these thirteen functions.
-- ============================================================================
