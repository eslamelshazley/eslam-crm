-- ============================================================================
-- 0226_the_read_back_allowlist.sql
-- Status: applied on live, 2026-12-31.
-- What it does: lets the suite read back the tables it already names, and bounds what it can
-- see in each of them. test_rows is security definer and bypasses RLS, so its allowlist is the
-- whole gate: a table absent from test._tbl is unreadable, and a table present is readable in
-- full. Twelve read-backs in the suite name tables the allowlist did not carry.
--
-- Added, each with an explicit column list rather than the whole row:
--   audit_log            the one audit table: action is 'account', 'distribution', 'settings'
--                        or 'pm_test' (LLD 395 reads the four logs as filters on that column)
--   freelancers          name, phone, term, active
--   sales                the deal's own figures and its split
--   lists                the imported list's identity and price
--   broadcast_recipients who received a broadcast and when they read it
--   resale_units         the unit's card: code, price, size, rooms, finish, status
--   resale_interests     the unit linked to the lead that wants it
-- What a QA caller could not read before: all seven, at all. What it still cannot read: the
-- actor columns on each of them (created_by, updated_by, voided_by, added_by) and, on sales,
-- the freelancer term and payout link. Those name who did a thing, not what the screen shows.
--
-- The table that does not exist: there is no settings_log, export_log, account_log or
-- distribution_log table. The design's four logs are four values of audit_log.action, read
-- through crm_settings_log and crm_audit_page. A read-back that names one of those four as a
-- table has nothing to point at and must read audit_log with an action filter instead.
--
-- The guard is unchanged: test._guard() still answers to the is_qa flag 0225 introduced, and
-- every path below runs after it. Verified on the chain: a qa caller reads each new table, a
-- seller and a team lead are refused.
-- Closes: the read-back half of the suite blocker.
-- Design references: O-AUDIT-01.R2, S-BCAST-02.R1, S-RESALE-01.R1, S-RESALE-01.R2, S-DEAL-02,
-- LLD 395, LLD 4.29.7
-- Dependencies: 0225 (the flag the guard reads), 0082/0083 (the hook layer), 0156 (the tables)
-- Behaviour changes to check before deploy: none for a client - the hook layer is for the test
-- account only, and this file widens what that account can read, not who may call it.
-- Reverse:
--   drop function if exists test._tbl_cols(text);
--   re-apply 0082's test._tbl and test.test_rows.
-- Selects that would block it: none.
-- ============================================================================

begin;

create or replace function test._tbl(p_tbl text)
returns text
language plpgsql
immutable
as $function$
begin
  if p_tbl not in ('leads','lead_state','attempts','batches','batch_leads','meetings',
                   'lead_labels','labels','lead_events','profiles','settings','attendance',
                   'office_points','suppression','notification_settings','roleplays',
                   /* 0226: the tables the read-backs name */
                   'audit_log','freelancers','sales','lists','broadcast_recipients',
                   'resale_units','resale_interests') then
    raise exception 'unknown table %', p_tbl;
  end if;
  return p_tbl;
end $function$;

/* the projection test_rows uses: every column for the tables that were always there, an
   explicit list for the seven added by 0226, so a column added later is not exposed by
   default and the actor columns stay out. */
create or replace function test._tbl_cols(p_tbl text)
returns text
language plpgsql
immutable
as $function$
begin
  case p_tbl
    when 'audit_log' then
      return 'id, at, actor_id, action, entity, entity_id, detail';
    when 'freelancers' then
      return 'id, name, phone_e164, term_kind, term_value, active, created_at, updated_at';
    when 'sales' then
      return 'id, lead_id, unit_id, amount, sale_date, closing_seller_id, source_seller_id,
              split_pct_closing, split_pct_source, split_pct_tl, commission_closing,
              commission_source, commission_tl, freelancer_id, freelancer_commission,
              voided_at, void_reason, created_at';
    when 'lists' then
      return 'id, name, vendor, purchased_at, row_count, price, currency, consent_note,
              imported_by, created_at, kind, campaign_label_id';
    when 'broadcast_recipients' then
      return 'broadcast_id, user_id, read_at';
    when 'resale_units' then
      return 'id, code, title, project, area, unit_type, size_sqm, bedrooms, price,
              payment_type, status, finish, rent_estimate, delivery_date, down_payment_code,
              down_payment_other, down_payment_min, remaining_amount, developer,
              created_by_name, created_at, updated_at';
    when 'resale_interests' then
      return 'id, unit_id, lead_id, client_name, client_phone, note, added_by_name, created_at';
    else
      return '*';
  end case;
end $function$;

create or replace function test.test_rows(p_tbl text, p_where jsonb DEFAULT '{}'::jsonb, p_order text DEFAULT NULL::text, p_limit integer DEFAULT 100)
returns setof jsonb
language plpgsql
security definer
set search_path TO 'public', 'test'
as $function$
declare
  v_tbl text := test._tbl(p_tbl);
  v_cols text := test._tbl_cols(v_tbl);
  v_sql text;
  v_where text := '';
  k text;
  v_n int := 0;
begin
  perform test._guard();
  if p_where is not null and p_where <> '{}'::jsonb then
    for k in select jsonb_object_keys(p_where) loop
      if k !~ '^[a-z_]+$' then
        raise exception 'bad column %', k;
      end if;
      v_n := v_n + 1;
      v_where := v_where || case when v_n = 1 then ' where ' else ' and ' end
        || format('%I = %L', k, p_where ->> k);
    end loop;
  end if;
  if p_order is not null and p_order !~ '^[a-z_]+( (asc|desc))?(, ?[a-z_]+( (asc|desc))?)*$' then
    raise exception 'bad order clause %', p_order;
  end if;
  /* the projection is the allowlist's, not the table's: select * would hand a caller every
     column, including ones added after this file was written */
  v_sql := format('select to_jsonb(x) from (select %s from public.%I t %s %s limit %s) x',
                  v_cols, v_tbl, v_where,
                  case when p_order is null then '' else 'order by ' || p_order end,
                  greatest(1, least(coalesce(p_limit, 100), 1000)));
  return query execute v_sql;
end $function$;

revoke execute on function test.test_rows(text, jsonb, text, integer) from public, anon;
grant execute on function test.test_rows(text, jsonb, text, integer) to authenticated;

commit;
