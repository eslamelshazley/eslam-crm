-- ============================================================================
-- 0110_settings_log.sql
-- Applied: 2026-12-30
-- Status: live
-- What it does: a trigger on settings and office_points writes one audit_log row per changed field, and crm_settings_log() is the read for the settings-log screen, gated to the owner and the head of sales.
-- Renumbered: the freelancer agent wrote this as 100, but 100 was already 100_sale_closes_lead, so it is committed here as 0110 on the owner's instruction. There is no second 100.
-- Source file: 110_settings_log-f64b58bf.sql (md5 ccedfc7ed2946a5162be7d59433102df)
-- Committed verbatim below this header; only this block was added.
-- ============================================================================

-- ============================================================================
-- 110_settings_log.sql (numbered 110: 100 was already used by 100_sale_closes_lead)
--
-- O-AUDIT-05.R1: every change to the company settings (the batch size, the work
-- hours, the office points) is recorded with who made it, when, the old value
-- and the new one, and the head of sales and the owner can read it.
--
-- Recorded at the table, not in the app: a trigger on `settings` and on
-- `office_points` catches every writer, including a future screen or a manual
-- SQL fix, and needs no change to app.js.
--
-- Reads go through crm_settings_log(), a definer function gated to the head of
-- sales and the owner. The table's own policy stays as it is (owner only), so
-- this does not widen who can read account, export or distribution rows.
--
-- The rows land in the live audit_log (action, entity, entity_id, detail) that
-- 99b already writes to. Nothing is created, altered or re-policied there.
-- ============================================================================

begin;

-- ---- 1. the recorder -----------------------------------------------------
create or replace function public.crm_audit_settings()
returns trigger
language plpgsql security definer set search_path = public
as $fn$
declare
  v_actor uuid := auth.uid();
  v_old jsonb;
  v_new jsonb;
  v_key text;
  v_skip text[] := array['updated_at', 'updated_by', 'created_at', 'created_by'];
  v_entity text := tg_table_name;
  v_id text;
begin
  if tg_op = 'INSERT' then
    v_new := to_jsonb(new);
    v_id := coalesce(v_new ->> 'id', '1');
    insert into public.audit_log (actor_id, action, entity, entity_id, detail)
    values (v_actor, 'settings', v_entity, v_id,
            jsonb_build_object('field', 'created', 'old_value', null,
                               'new_value', coalesce(v_new ->> 'label', v_new ->> 'id'),
                               'meta', v_new - v_skip));
    return new;
  end if;

  if tg_op = 'DELETE' then
    v_old := to_jsonb(old);
    v_id := coalesce(v_old ->> 'id', '1');
    insert into public.audit_log (actor_id, action, entity, entity_id, detail)
    values (v_actor, 'settings', v_entity, v_id,
            jsonb_build_object('field', 'deleted', 'old_value', coalesce(v_old ->> 'label', v_id),
                               'new_value', null, 'meta', v_old - v_skip));
    return old;
  end if;

  v_old := to_jsonb(old);
  v_new := to_jsonb(new);
  v_id := coalesce(v_new ->> 'id', '1');

  for v_key in select jsonb_object_keys(v_new) loop
    if v_key = any(v_skip) then continue; end if;
    if coalesce(v_old ->> v_key, '') is distinct from coalesce(v_new ->> v_key, '') then
      insert into public.audit_log (actor_id, action, entity, entity_id, detail)
      values (v_actor, 'settings', v_entity, v_id,
              jsonb_build_object('field', v_key,
                                 'old_value', v_old ->> v_key,
                                 'new_value', v_new ->> v_key,
                                 'meta', jsonb_build_object('label', v_new ->> 'label')));
    end if;
  end loop;

  return new;
end $fn$;

-- ---- 2. the two tables it watches ---------------------------------------
drop trigger if exists settings_audit on public.settings;
create trigger settings_audit
  after update on public.settings
  for each row execute function public.crm_audit_settings();

drop trigger if exists office_points_audit on public.office_points;
create trigger office_points_audit
  after insert or update or delete on public.office_points
  for each row execute function public.crm_audit_settings();

-- ---- 3. the read the screen uses ----------------------------------------
create or replace function public.crm_settings_log(
  p_from date default null,
  p_to date default null,
  p_limit integer default 200
) returns jsonb
language plpgsql security definer set search_path = public
as $fn$
declare
  v_me uuid := auth.uid();
  v_from timestamptz;
  v_to timestamptz;
  v_rows jsonb;
begin
  if v_me is null then raise exception 'not_authenticated'; end if;
  if not public.is_company_wide() then
    raise exception 'سجل الإعدادات لصاحب الشركة أو الهيد أوف سيلز';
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
end $fn$;

grant execute on function public.crm_settings_log(date,date,integer) to authenticated;
revoke execute on function public.crm_settings_log(date,date,integer) from public, anon;

commit;

-- ============================================================================
-- Probes after applying, as the owner:
--   update public.settings set work_start = '10:00' where id = 1;
--   select public.crm_settings_log();        -- one row: work_start 09:00 -> 10:00
--   insert into public.office_points(label, lat, lng, radius_m, created_by)
--     values ('فرع تجريبي', 30.0, 31.0, 300, auth.uid());
--   update public.office_points set active = false where label = 'فرع تجريبي';
--   select public.crm_settings_log();        -- created, then active true -> false
-- As a seller: crm_settings_log() is refused.
-- ============================================================================

-- reverse
-- begin;
--   drop trigger if exists office_points_audit on public.office_points;
--   drop trigger if exists settings_audit on public.settings;
--   drop function if exists public.crm_settings_log(date,date,integer);
--   drop function if exists public.crm_audit_settings();
--   -- rows already written stay in audit_log
-- commit;
