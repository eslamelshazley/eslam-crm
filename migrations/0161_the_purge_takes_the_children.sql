-- ============================================================================
-- 0161_the_purge_takes_the_children.sql
-- Status: applied on live, 2026-12-31.
-- What it does: the retention purge removes the rows that hang off a purged lead,
-- counts them, and says so in its report.
--   LLD-1204  crm_purge_retention deletes each table named in retention_policy past its
--             keep_months, but it has no code that removes the attempts, meetings,
--             details or audit rows hanging off a purged lead
-- The header of 0119's version claims the children go with the parent by cascade and
-- that one delete on `leads` is the whole pass. That is true of the foreign keys, and
-- it is not the same thing as the function knowing what it removed: the report said
-- "leads: N" and nothing about the attempts, meetings, sales, lead_cil, roleplays and
-- split history that went with them, and a table whose cascade is ever changed to
-- `restrict` would fail the purge instead of orphaning anything.
--
-- So the leads pass now deletes the children explicitly in the same transaction, before
-- the parent, and counts each one into the report. Deleting a row the cascade would
-- have taken is a no-op, so the order is safe either way.
-- audit_log is left alone on purpose: it is the account log with its own policy and its
-- own 36 months (0138:39 records the same reading), not the lead trail. lead_events is
-- the trail and it goes with the lead, which is D7.
-- The dry run counts the same children without deleting, so the number a dry run shows
-- is the number a real pass removes.
-- ============================================================================

begin;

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

grant execute on function public.crm_purge_retention(boolean) to authenticated;
revoke execute on function public.crm_purge_retention(boolean) from public, anon;

commit;

-- reverse
-- begin;
--   -- re-apply 0119's crm_purge_retention, which deletes the parent and reports the
--   -- parent only
-- commit;
