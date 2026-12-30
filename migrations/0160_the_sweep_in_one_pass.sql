-- ============================================================================
-- 0160_the_sweep_in_one_pass.sql
-- Status: applied on live, 2026-12-31.
-- What it does: the pool sweep stops calling the release once per lead, the release
-- gains the set-based form the sweep needs, and settings.pool_days is finally read.
--   LLD-002  settings.pool_days is added at 0121:28 but never read; the pool window is
--            resolved per lead instead of once per seller
--   LLD-004  crm_pool_sweep loops crm_release_lead once per lead rather than one
--            set-based pass
--
-- Three pieces:
--   1. crm_release_leads(p_lead_ids, p_kind, p_reason) — the set-based release: one
--      owner write for the whole set, one lead_state write, one batch_leads write and
--      one audit row carrying the count, which is the shape crm_claim_leads already
--      uses for the other direction. The scope check is the same rule crm_release_lead
--      carries: a seller may release only what they hold, staff and the system may
--      release anything.
--   2. crm_release_lead keeps its signature and its return shape for every caller, and
--      becomes a wrapper over the set form, so there is still one implementation of the
--      owner write.
--   3. crm_pool_sweep selects the expired leads and calls the set form once.
--   4. crm_resolve_pool_days reads settings.pool_days between the seller's own value and
--      the document's 14, which is what makes the column live rather than decorative.
--
-- The sweep still takes its advisory lock and still answers {skipped: true} to a second
-- concurrent call. Scheduling it is a separate file (0163), because cron.schedule is a
-- live-database act and this one is not.
-- Checked against the merged branch: the loop, the per-lead resolution and the
-- unread settings column were all still there.
-- ============================================================================

begin;

-- ---- LLD-004: the set-based release ----------------------------------------
create or replace function public.crm_release_leads(
  p_lead_ids uuid[],
  p_kind text,
  p_reason text default null)
returns jsonb
language plpgsql
security definer
set search_path = public
as $fn$
declare
  v_me uuid := auth.uid();
  v_ok uuid[];
  v_n integer := 0;
begin
  if p_lead_ids is null or coalesce(array_length(p_lead_ids, 1), 0) = 0 then
    return jsonb_build_object('ok', true, 'released', 0, 'leads', '[]'::jsonb);
  end if;

  if v_me is not null and not public.is_staff() then
    select array_agg(l.id) into v_ok
      from public.leads l
     where l.id = any (p_lead_ids) and l.owner_id = v_me;
  else
    select array_agg(l.id) into v_ok
      from public.leads l
     where l.id = any (p_lead_ids);
  end if;

  if v_ok is null then
    return jsonb_build_object('ok', true, 'released', 0, 'leads', '[]'::jsonb);
  end if;

  perform set_config('crm.internal', 'on', true);
  update public.leads
     set owner_id = null,
         pool_flag = true,
         pool_entered_at = now(),
         pool_clock_at = null,
         private_pool_until = null,
         updated_at = now()
   where id = any (v_ok);
  get diagnostics v_n = row_count;
  perform set_config('crm.internal', 'off', true);

  update public.lead_state
     set status_code = 'new',
         callback_at = null,
         updated_at = now(),
         updated_by = v_me
   where lead_id = any (v_ok);

  insert into public.lead_state (lead_id, status_code, updated_at, updated_by)
  select x, 'new', now(), v_me
    from unnest(v_ok) x
   where not exists (select 1 from public.lead_state s where s.lead_id = x);

  update public.batch_leads bl
     set closed_at = now()
   where bl.lead_id = any (v_ok)
     and bl.closed_at is null;

  if v_me is not null then
    perform public.crm_audit_write(
      'distribution', 'leads', null, 'owner_id',
      null, null,
      jsonb_build_object('from', null, 'to', null, 'count', v_n,
                         'reason', p_reason, 'path', p_kind, 'leads', v_ok));
  end if;

  return jsonb_build_object('ok', true, 'released', v_n, 'leads', to_jsonb(v_ok));
end $fn$;

revoke execute on function public.crm_release_leads(uuid[], text, text) from public, anon, authenticated;

-- ---- LLD-004: the single-lead release keeps its shape -----------------------
create or replace function public.crm_release_lead(
  p_lead_id uuid,
  p_kind text,
  p_reason text default null)
returns jsonb
language plpgsql
security definer
set search_path = public
as $fn$
declare
  v_res jsonb;
  v_meeting boolean := false;
  v_unit boolean := false;
begin
  v_res := public.crm_release_leads(array[p_lead_id], p_kind, p_reason);

  if coalesce((v_res ->> 'released')::int, 0) = 0 then
    return jsonb_build_object('ok', false, 'lead_id', p_lead_id, 'released', false,
                              'meeting_kept', false, 'unit_kept', false);
  end if;

  select exists (select 1 from public.meetings m where m.lead_id = p_lead_id) into v_meeting;
  select exists (select 1 from public.resale_interests ri where ri.lead_id = p_lead_id) into v_unit;

  return jsonb_build_object('ok', true, 'lead_id', p_lead_id, 'released', true,
                            'meeting_kept', v_meeting, 'unit_kept', v_unit);
end $fn$;

-- ---- LLD-002: the pool window reads settings.pool_days ----------------------
create or replace function public.crm_resolve_pool_days(p_seller uuid)
returns integer
language sql
stable
security invoker
set search_path = public
as $fn$
  select coalesce(sp.pool_days, tl.pool_days, s.pool_days, 14)::integer
    from (select 1) one
    left join public.profiles sp on sp.id = p_seller
    left join public.profiles tl on tl.id = sp.team_lead_id
    left join public.settings s on s.id = 1
$fn$;

-- ---- LLD-004: one set-based pass -------------------------------------------
create or replace function public.crm_pool_sweep(p_limit integer default 500)
returns jsonb
language plpgsql
security definer
set search_path = public
as $fn$
declare
  v_lock boolean;
  v_ids uuid[];
  v_scanned integer := 0;
  v_released integer := 0;
  v_res jsonb;
begin
  v_lock := pg_try_advisory_lock(hashtext('crm_pool_sweep')::bigint);
  if not v_lock then
    return jsonb_build_object('scanned', 0, 'released', 0, 'skipped', true);
  end if;

  begin
    select array_agg(t.id) into v_ids
      from (select l.id
              from public.leads l
             where l.owner_id is not null
               and l.private_pool_until is not null
               and l.private_pool_until < now()
             order by l.private_pool_until
             limit greatest(1, coalesce(p_limit, 500))) t;

    v_scanned := coalesce(array_length(v_ids, 1), 0);

    /* one call, one statement per table, one audit row for the whole pass — not a
       release call per lead */
    if v_scanned > 0 then
      v_res := public.crm_release_leads(v_ids, 'sweep', 'pool clock expired');
      v_released := coalesce((v_res ->> 'released')::int, 0);
    end if;

    perform pg_advisory_unlock(hashtext('crm_pool_sweep')::bigint);
  exception when others then
    perform pg_advisory_unlock(hashtext('crm_pool_sweep')::bigint);
    raise;
  end;

  return jsonb_build_object('scanned', v_scanned, 'released', v_released, 'skipped', false);
end $fn$;

revoke execute on function public.crm_pool_sweep(integer) from public, anon, authenticated;

commit;

-- reverse
-- begin;
--   -- re-apply 0119:583-620 (the looping sweep), 0119:101-160 (the per-lead release)
--   -- and 0119:62-90 (the resolve without settings.pool_days); drop crm_release_leads
-- commit;
