-- ============================================================================
-- 0125_recovered_live_objects.sql
-- Applied: not applied — written 2026-12-30, waiting on the owner.
-- Status: applied on live, 2026-12-31.
-- What it does: writes down six objects the app calls on its main paths and that no
-- file in this repository defined: pull_batch, close_batch, crm_void_attempt,
-- crm_return_to_pool, crm_route_leads and the lead_pool view. Without them the
-- migration set cannot rebuild the database the app runs on.
--
-- Where they come from: the live database, read with pg_get_functiondef and
-- pg_get_viewdef on 2026-12-30, pasted here verbatim with their language, security and
-- search_path settings as the catalogue reports them. Nothing is rewritten or tidied.
-- A recovered body that differs from what is running is worse than a missing one.
-- The one deliberate change is in pull_batch, marked in its header below.
--
-- Design link: LLD-001, LLD-040 to LLD-042, O-PERF-02.R1, S-PIPE-15.R2, O-DIST-02.R2.
-- ============================================================================
--
-- What the recovered bodies do NOT do, checked against the callers before shipping:
--   * close_batch, pull_batch, crm_route_leads and crm_return_to_pool write owner_id
--     directly and write no distribution audit row. The design moves them onto
--     crm_claim_leads in stage 1 (LLD-001); until that happens the pull, the routing and
--     the return are not in the distribution log.
--   * crm_route_leads does not touch pull_count; crm_claim_leads does (0119). The
--     pipeline agent expects the bump on a routed lead, so the live body and the caller
--     disagree; the live body is what ships, and the disagreement is reported.
--   * crm_return_to_pool does not reset the lead's status to جديد; it clears the owner
--     and the lock only. Same class of disagreement, reported not fixed.
--   * crm_void_attempt sets voided_at but not voided_by, which 0122 adds.
--   * pull_batch is already in this repository at 0105 and its body there matches the
--     live one exactly. It is repeated here only for the refusal text, see its header.
-- ============================================================================

begin;

-- ---- pull_batch -------------------------------------------------------------
-- Recovered from the live database; byte-identical to 0105's body apart from the
-- refusal below, which 0105 wrote as Arabic prose. 0119 raises `refused:<code>`
-- everywhere else so the client can branch on it, so the open-batch refusal is now
-- `refused:batch_open`. The app needs that code in its message map; until it has it, a
-- seller sees the raw code instead of the Arabic sentence.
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
    raise exception 'لازم تسجل دخول الأول';
  end if;

  select role_code into v_role from public.profiles where id = v_me;
  if coalesce(v_role, '') <> 'seller' then
    raise exception 'السحب للسيلز بس';
  end if;

  select id into v_open from public.batches where seller_id = v_me and status = 'open' limit 1;
  if v_open is not null then
    raise exception 'refused:%', 'batch_open';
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

  perform set_config('crm.internal', 'on', true);
  update public.leads
     set owner_id = v_me,
         locked_until = now() + interval '48 hours',
         updated_at = now(),
         pull_count = coalesce(pull_count, 0) + 1
   where id = any(v_ids);
  perform set_config('crm.internal', 'off', true);

  return query
    select l.id, l.full_name, l.phone_e164, l.project, coalesce(s.status_code, 'new')
      from public.leads l
      left join public.lead_state s on s.lead_id = l.id
     where l.id = any(v_ids);
end $function$;

-- ---- close_batch ------------------------------------------------------------
-- Recovered verbatim.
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
    raise exception 'مفيش سحبة مفتوحة بالرقم ده';
  end if;
  if not (v_seller = v_caller or public.is_owner()
          or (public.is_team_lead() and exists (select 1 from public.profiles where id = v_seller and team_lead_id = v_caller))
          or exists (select 1 from public.profiles where id = v_caller and role_code = 'head_of_sales')) then
    raise exception 'مش مسموح تقفل السحبة دي';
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

    raise exception 'لسه فيه % ليد من غير نتيجة: %', v_open, coalesce(v_names, '');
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

-- ---- crm_void_attempt -------------------------------------------------------
-- Recovered verbatim. p_prev_status carries the live default, so the client's
-- one-argument call still resolves.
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
    raise exception 'not_authenticated';
  end if;

  select a.id, a.seller_id, a.attempted_at, a.voided_at, a.lead_id
    into v_row
    from public.attempts a
   where a.id = p_attempt_id;

  if v_row.id is null then
    raise exception 'attempt_not_found';
  end if;
  if v_row.seller_id <> v_uid then
    raise exception 'not_yours';
  end if;
  if v_row.voided_at is null
     and v_row.attempted_at < now() - interval '2 minutes' then
    raise exception 'too_late';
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

-- ---- crm_return_to_pool -----------------------------------------------------
-- Recovered verbatim. An empty array is a valid no-op: array_agg over nothing is null
-- and the function returns {returned:0, pool_ready:0}.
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
  if v_me is null then raise exception 'لازم تسجل دخول الأول'; end if;
  select role_code into v_role from public.profiles where id = v_me;
  if coalesce(v_role, '') not in ('owner', 'head_of_sales', 'team_lead') then
    raise exception 'الحاجة دي للمالك والتيم ليدر بس';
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

-- ---- crm_route_leads --------------------------------------------------------
-- Recovered verbatim.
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
  if v_me is null then raise exception 'لازم تسجل دخول الأول'; end if;
  select role_code into v_role from public.profiles where id = v_me;
  if coalesce(v_role, '') not in ('owner', 'head_of_sales', 'team_lead') then
    raise exception 'الحاجة دي للمالك والتيم ليدر بس';
  end if;

  select role_code into v_target_role from public.profiles where id = p_to and coalesce(active, true) = true;
  if v_target_role is null then raise exception 'البياع اللي بتحوّل عليه مش موجود'; end if;
  if v_target_role = 'owner' then raise exception 'مينفعش تحوّل لمالك'; end if;
  if v_role = 'team_lead' then
    if not (p_to = v_me or exists (select 1 from public.profiles pr where pr.id = p_to and pr.team_lead_id = v_me)) then
      raise exception 'التيم ليدر بيحوّل لفريقه بس';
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

  update public.leads l
     set owner_id = p_to, locked_until = now() + interval '48 hours', updated_at = now()
   where l.id = any(v_ok);
  get diagnostics v_n = row_count;

  update public.batches b
     set size = (select count(*) from public.batch_leads bl where bl.batch_id = v_batch and bl.closed_at is null)
   where b.id = v_batch;

  return jsonb_build_object('routed', v_n, 'batch_id', v_batch);
end $function$;

-- ---- lead_pool --------------------------------------------------------------
-- The view the pull, the return and the pool count read. Recovered verbatim with
-- pg_get_viewdef(..., true).
create or replace view public.lead_pool as
SELECT l.id,
    l.full_name,
    l.phone_e164,
    l.project,
    l.entered_at,
    l.attempt_count
   FROM leads l
     LEFT JOIN lead_state s ON s.lead_id = l.id
  WHERE COALESCE(l.is_dnc, false) = false AND (l.locked_until IS NULL OR l.locked_until <= now()) AND (COALESCE(s.status_code, 'new'::text) <> ALL (ARRAY['interested'::text, 'future_potential'::text, 'meeting_set'::text, 'has_resale'::text, 'not_interested'::text, 'dnc'::text, 'wrong_number'::text])) AND NOT (EXISTS ( SELECT 1
           FROM batch_leads bl
             JOIN batches b ON b.id = bl.batch_id
          WHERE bl.lead_id = l.id AND bl.closed_at IS NULL AND b.status = 'open'::text)) AND NOT (EXISTS ( SELECT 1
           FROM meetings m
          WHERE m.lead_id = l.id AND m.scheduled_at > now()));;

-- ---- who may call them --------------------------------------------------------
-- The recovered bodies carry their own security and search_path; grants are not part of
-- pg_get_functiondef, and the live ACLs were not read. These follow the pattern every
-- other function in this repository uses: authenticated only, nothing for public or anon.
grant execute on function public.pull_batch()                       to authenticated;
grant execute on function public.close_batch(uuid)                  to authenticated;
grant execute on function public.crm_void_attempt(bigint, text)     to authenticated;
grant execute on function public.crm_return_to_pool(uuid[])         to authenticated;
grant execute on function public.crm_route_leads(uuid[], uuid)      to authenticated;
revoke execute on function public.pull_batch()                      from public, anon;
revoke execute on function public.close_batch(uuid)                 from public, anon;
revoke execute on function public.crm_void_attempt(bigint, text)    from public, anon;
revoke execute on function public.crm_return_to_pool(uuid[])        from public, anon;
revoke execute on function public.crm_route_leads(uuid[], uuid)     from public, anon;
grant select on public.lead_pool to authenticated;
revoke select on public.lead_pool from public, anon;

commit;

-- reverse
-- begin;
--   drop view if exists public.lead_pool;
--   drop function if exists public.crm_route_leads(uuid[], uuid);
--   drop function if exists public.crm_return_to_pool(uuid[]);
--   drop function if exists public.crm_void_attempt(bigint, text);
--   drop function if exists public.close_batch(uuid);
--   -- pull_batch is restored by re-running 0105's block for it.
-- commit;
