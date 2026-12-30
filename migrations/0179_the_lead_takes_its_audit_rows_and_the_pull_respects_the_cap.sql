-- ============================================================================
-- 0179_the_lead_takes_its_audit_rows_and_the_pull_respects_the_cap.sql
--
-- Status: applied on the scratch chain only. Not deployed, not pushed.
--
-- What it does
--   1. The retention pass now deletes the audit rows that hang off a purged lead in the
--      same pass, instead of leaving them to their own clock.
--   2. The pull no longer offers a lead that has used its rolling attempt allowance.
--
-- Closes
--   LLD-333  the lead and what hangs off it are purged together, audit rows included
--   LLD-889  the pull's candidate selection respects settings.attempt_cap
--
-- Design references
--   O-OPS-04.R1, D7, S-PIPE-01.R1, S-PIPE-20.R1
--
-- Dependencies
--   0161 (crm_purge_retention), 0174 (pull_batch), 0121 (settings.attempt_cap)
--
-- Behaviour changes to check before deploy
--   1. A retention run deletes more rows than before: the distribution, export and
--      account-adjacent audit rows that name a purged lead go with it. The account and
--      settings logs, which carry no lead, keep their own clock. That is the reading of
--      LLD-333 this file takes, and it is the one that makes the pass remove the
--      personal data rather than the one that keeps a copy of it.
--   2. The pull offers fewer candidates: a lead at its attempt cap stays in the pool
--      and is not handed out, so a seller sees a smaller batch rather than a lead the
--      save will refuse.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- LLD-333 — the audit rows go with the lead
-- ----------------------------------------------------------------------------

create or replace function public.crm_purge_retention(p_dry_run boolean default false)
returns jsonb
language plpgsql
security definer
set search_path = public
as $fn$
declare
  v_pol record;
  v_col text;
  v_cut timestamptz;
  v_rows integer;
  v_total integer;
  v_out jsonb := '[]'::jsonb;
  v_children jsonb;
  v_child record;
  v_ids uuid[];
  v_batch constant integer := 200;
begin
  for v_pol in
    select rp.table_name, rp.keep_months
      from public.retention_policy rp
     where rp.enabled
     order by rp.table_name
  loop
    if to_regclass('public.' || v_pol.table_name) is null then
      v_out := v_out || jsonb_build_object('table', v_pol.table_name,
                                           'keep_months', v_pol.keep_months,
                                           'skipped', true, 'rows', 0);
      continue;
    end if;

    v_col := case v_pol.table_name
               when 'leads' then 'coalesce(last_attempt_at, updated_at, entered_at)'
               when 'audit_log' then 'at'
               when 'lead_events' then 'at'
               when 'ops_faults' then 'at'
               when 'backup_jobs' then 'created_at'
               when 'notifications' then 'created_at'
               else null end;

    if v_col is null then
      v_out := v_out || jsonb_build_object('table', v_pol.table_name,
                                           'keep_months', v_pol.keep_months,
                                           'skipped', true, 'rows', 0);
      continue;
    end if;

    v_cut := now() - make_interval(months => v_pol.keep_months);
    v_total := 0;
    v_children := '{}'::jsonb;

    -- ---- the leads pass: children first, counted, then the parent --------------
    if v_pol.table_name = 'leads' then
      if coalesce(p_dry_run, false) then
        execute format('select count(*) from public.leads where %s < %L::timestamptz', v_col, v_cut)
          into v_total;
        for v_child in
          select * from (values ('attempts'),('meetings'),('sales'),('lead_cil'),
                                ('roleplays'),('lead_events')) c(t)
        loop
          if to_regclass('public.' || v_child.t) is not null then
            execute format(
              'select count(*) from public.%I c where c.lead_id in (select id from public.leads where %s < %L::timestamptz)',
              v_child.t, v_col, v_cut) into v_rows;
            v_children := v_children || jsonb_build_object(v_child.t, v_rows);
          end if;
        end loop;
      else
        loop
          execute format(
            'select array_agg(id) from (select id from public.leads where %s < %L::timestamptz limit %s) t',
            v_col, v_cut, v_batch) into v_ids;
          exit when v_ids is null;

          for v_child in
            select * from (values ('attempts'),('meetings'),('sales'),('lead_cil'),
                                  ('roleplays'),('lead_events')) c(t)
          loop
            if to_regclass('public.' || v_child.t) is not null then
              execute format('delete from public.%I where lead_id = any(%L::uuid[])',
                             v_child.t, v_ids);
              get diagnostics v_rows = row_count;
              v_children := v_children || jsonb_build_object(
                v_child.t, coalesce((v_children ->> v_child.t)::int, 0) + v_rows);
            end if;
          end loop;

          -- LLD-333: the audit rows that hang off the lead go with it. They carry the
          -- lead's own details in `detail`, so keeping them past the lead keeps the
          -- personal data the pass exists to remove. The account and settings rows do
          -- not hang off a lead and keep their own clock.
          if to_regclass('public.audit_log') is not null then
            execute format($q$delete from public.audit_log
                             where entity = 'leads'
                               and entity_id = any(%L::text[])$q$,
                           (select array_agg(x::text) from unnest(v_ids) x));
            get diagnostics v_rows = row_count;
            v_children := v_children || jsonb_build_object(
              'audit_log', coalesce((v_children ->> 'audit_log')::int, 0) + v_rows);
          end if;

          execute format('delete from public.leads where id = any(%L::uuid[])', v_ids);
          get diagnostics v_rows = row_count;
          v_total := v_total + v_rows;
          exit when v_rows < v_batch;
        end loop;
      end if;

      v_out := v_out || jsonb_build_object('table', v_pol.table_name,
                                           'keep_months', v_pol.keep_months,
                                           'skipped', false, 'rows', v_total,
                                           'children', v_children);
      continue;
    end if;

    -- ---- every other table: unchanged from 0119 -------------------------------
    if coalesce(p_dry_run, false) then
      execute format('select count(*) from public.%I where %s < %L::timestamptz',
                     v_pol.table_name, v_col, v_cut) into v_total;
    else
      loop
        execute format('delete from public.%I where id in (select id from public.%I where %s < %L::timestamptz limit %s)',
                       v_pol.table_name, v_pol.table_name, v_col, v_cut, v_batch);
        get diagnostics v_rows = row_count;
        v_total := v_total + v_rows;
        exit when v_rows < v_batch;
      end loop;
    end if;

    v_out := v_out || jsonb_build_object('table', v_pol.table_name,
                                         'keep_months', v_pol.keep_months,
                                         'skipped', false, 'rows', v_total);
  end loop;

  return jsonb_build_object('ok', true, 'dry_run', coalesce(p_dry_run, false), 'tables', v_out);
end $fn$;

-- ----------------------------------------------------------------------------
-- LLD-889 — the pull respects the attempt cap
-- ----------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.pull_batch()
 RETURNS TABLE(lead_id uuid, full_name text, phone_e164 text, project text, status_code text)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_me uuid := auth.uid();
  v_role text;
  v_open uuid;
  v_batch uuid;
  v_ids uuid[];
  v_size int;
begin
  if v_me is null then
    raise exception 'refused:%', 'not_authenticated' using errcode = 'P0001';   -- LLD-1001
  end if;

  select role_code into v_role from public.profiles where id = v_me;
  if coalesce(v_role, '') <> 'seller' then
    raise exception 'refused:%', 'not_yours' using errcode = 'P0001';            -- LLD-1001
  end if;

  select id into v_open from public.batches where seller_id = v_me and status = 'open' limit 1;
  if v_open is not null then
    raise exception 'refused:%', 'pull_open_batch';
  end if;

  select coalesce(batch_size, 10) into v_size from public.settings where id = 1;
  v_size := greatest(1, least(coalesce(v_size, 10), 50));

  /* 0636: الليد اللي في تبريد (pool_clock_at لسه في المستقبل) مش بيتسحب */
  select array_agg(id) into v_ids from (
    select p.id
      from public.lead_pool p
      join public.leads l on l.id = p.id
     where not coalesce(l.is_test, false)
       and (l.pool_clock_at is null or l.pool_clock_at <= now())
       -- LLD-889: a lead that has used its rolling attempt allowance is not a
       -- candidate. Without this the pull hands out a lead the save would refuse.
       and (select count(*) from public.attempts a
             where a.lead_id = l.id
               and a.voided_at is null
               and a.attempted_at > now() - make_interval(days =>
                     coalesce((select coalesce(s.attempt_window_days, s.attempts_window_days, 3)
                                 from public.settings s where s.id = 1), 3)))
           < coalesce((select coalesce(s.attempt_cap, s.max_attempts, 3)
                         from public.settings s where s.id = 1), 3)
       and not exists (select 1 from public.batch_leads bl
                        where bl.lead_id = l.id and bl.closed_at is null)
     order by p.entered_at asc
     limit v_size
  ) t;

  if v_ids is null or array_length(v_ids, 1) = 0 then
    raise exception 'البول فاضي، مفيش ليدز متاحة';
  end if;

  insert into public.batches (seller_id, status, size, opened_at)
  values (v_me, 'open', array_length(v_ids, 1), now())
  returning id into v_batch;

  insert into public.batch_leads (batch_id, lead_id, added_at)
  select v_batch, unnest(v_ids), now();

  /* LLD-506, LLD-890: the owner write is crm_claim_leads, not an inline update.
     One statement moves the set or none of it, it clears pool_flag, and it sets the
     pool clock the design reads (pool_clock_at, private_pool_until) instead of
     locked_until, which the design retires (0150). */
  perform public.crm_claim_leads(v_ids, v_me, 'pull', null);

  return query
    select l.id, l.full_name, l.phone_e164, l.project, coalesce(s.status_code, 'new')
      from public.leads l
      left join public.lead_state s on s.lead_id = l.id
     where l.id = any(v_ids);
end $function$;

-- ============================================================================
-- reverse
--
--   re-apply 0161:28-200 for crm_purge_retention and 0174 for pull_batch.
-- ============================================================================
