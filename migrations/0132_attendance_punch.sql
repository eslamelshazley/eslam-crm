-- ============================================================================
-- 0132_attendance_punch.sql
-- Applied: not applied — written 2026-12-30, waiting on the owner.
-- Status: applied on live, 2026-12-31.
-- What it does: writes down the two functions the attendance screen punches through,
-- crm_attendance_punch and crm_attendance_punch_legacy, recovered verbatim from the live
-- catalogue with pg_get_functiondef. Neither is in any file in this repository.
-- Schema change: two functions. No table, no column, no data.
-- Design link: O-ATT-01.R1 to O-ATT-01.R4, O-ATT-03.R1, LLD-283.
-- ============================================================================
--
-- LLD-283 asks for attendance.distance_m written at punch time. That column does not
-- exist live and does not need to: the live table already carries check_in_m and
-- check_out_m, and the legacy body below already fills both at punch time with the
-- distance in metres from the nearest active office_point, computed with the haversine
-- in the same statement. So the rule is what is wrong, not the schema, and this file
-- changes nothing about the distance: it only records what is already running.
--
-- The office point comes from public.office_points: the nearest active row by distance,
-- with its label and radius_m; a punch outside radius_m is refused with reason 'far' and
-- the distance and radius in the answer. settings.work_start and settings.work_end give
-- the late and early minutes.
-- ============================================================================

begin;

CREATE OR REPLACE FUNCTION public.crm_attendance_punch(p_kind text, p_lat double precision, p_lng double precision)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
    declare
      r      jsonb;
      today  date := (now() at time zone 'Africa/Cairo')::date;
    begin
      if lower(coalesce(p_kind, '')) = 'out' then
        if exists (
          select 1 from public.attendance a
          where a.profile_id = auth.uid()
            and a.work_day = today
            and a.check_in_at is not null
            and a.check_out_at is not null
        ) then
          return jsonb_build_object('ok', false, 'reason', 'already_out');
        end if;
      end if;

      r := public.crm_attendance_punch_legacy(p_kind, p_lat, p_lng);
      return r;
    end
    $function$
;

CREATE OR REPLACE FUNCTION public.crm_attendance_punch_legacy(p_kind text, p_lat double precision, p_lng double precision)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_me uuid := auth.uid();
  v_ws time;
  v_we time;
  v_day date := (now() at time zone 'Africa/Cairo')::date;
  v_pt record;
  v_row public.attendance;
  v_late integer;
  v_early integer;
begin
  if v_me is null then
    return jsonb_build_object('ok', false, 'reason', 'auth');
  end if;
  if p_lat is null or p_lng is null then
    return jsonb_build_object('ok', false, 'reason', 'no_location');
  end if;

  select coalesce(work_start, '09:00'::time), coalesce(work_end, '18:00'::time)
    into v_ws, v_we
    from public.settings where id = 1;

  select p.id, p.label, p.radius_m,
         round(6371000 * 2 * asin(sqrt(
           power(sin(radians(p_lat - p.lat) / 2), 2) +
           cos(radians(p.lat)) * cos(radians(p_lat)) * power(sin(radians(p_lng - p.lng) / 2), 2)
         )))::int as dist
    into v_pt
    from public.office_points p
   where p.active
   order by dist asc
   limit 1;

  if v_pt.id is null then
    return jsonb_build_object('ok', false, 'reason', 'no_office');
  end if;

  if v_pt.dist > v_pt.radius_m then
    return jsonb_build_object('ok', false, 'reason', 'far',
                              'distance', v_pt.dist, 'radius', v_pt.radius_m, 'office', v_pt.label);
  end if;

  select * into v_row from public.attendance where profile_id = v_me and work_day = v_day;

  if p_kind = 'in' then
    if v_row.check_in_at is not null then
      return jsonb_build_object('ok', false, 'reason', 'already_in', 'at', v_row.check_in_at);
    end if;
    insert into public.attendance (profile_id, work_day, check_in_at, check_in_lat, check_in_lng, check_in_m, check_in_point)
    values (v_me, v_day, now(), p_lat, p_lng, v_pt.dist, v_pt.id)
    on conflict (profile_id, work_day) do update
      set check_in_at = excluded.check_in_at,
          check_in_lat = excluded.check_in_lat,
          check_in_lng = excluded.check_in_lng,
          check_in_m = excluded.check_in_m,
          check_in_point = excluded.check_in_point,
          updated_at = now()
      where public.attendance.check_in_at is null;

    select * into v_row from public.attendance where profile_id = v_me and work_day = v_day;
    v_late := greatest(0, round(extract(epoch from ((v_row.check_in_at at time zone 'Africa/Cairo')::time - v_ws)) / 60));
    return jsonb_build_object('ok', true, 'kind', 'in', 'at', v_row.check_in_at,
                              'distance', v_pt.dist, 'office', v_pt.label, 'late_min', v_late);
  elsif p_kind = 'out' then
    if v_row.check_in_at is null then
      return jsonb_build_object('ok', false, 'reason', 'no_in');
    end if;
    update public.attendance
       set check_out_at = now(),
           check_out_lat = p_lat,
           check_out_lng = p_lng,
           check_out_m = v_pt.dist,
           check_out_point = v_pt.id,
           updated_at = now()
     where profile_id = v_me and work_day = v_day;

    select * into v_row from public.attendance where profile_id = v_me and work_day = v_day;
    v_early := greatest(0, round(extract(epoch from (v_we - (v_row.check_out_at at time zone 'Africa/Cairo')::time)) / 60));
    return jsonb_build_object('ok', true, 'kind', 'out', 'at', v_row.check_out_at,
                              'distance', v_pt.dist, 'office', v_pt.label, 'early_min', v_early);
  end if;

  return jsonb_build_object('ok', false, 'reason', 'bad_kind');
end $function$;

-- ---- who may call them --------------------------------------------------------
-- The recovered bodies carry their own security and search_path; grants are not part of
-- pg_get_functiondef. These follow the pattern the rest of this repository uses.
grant execute on function public.crm_attendance_punch(text, double precision, double precision) to authenticated;
grant execute on function public.crm_attendance_punch_legacy(text, double precision, double precision) to authenticated;
revoke execute on function public.crm_attendance_punch(text, double precision, double precision) from public, anon;
revoke execute on function public.crm_attendance_punch_legacy(text, double precision, double precision) from public, anon;

commit;

-- reverse
-- begin;
--   drop function if exists public.crm_attendance_punch(text, double precision, double precision);
--   drop function if exists public.crm_attendance_punch_legacy(text, double precision, double precision);
-- commit;
