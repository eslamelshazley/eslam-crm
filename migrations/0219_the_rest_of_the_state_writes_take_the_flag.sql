-- ============================================================================
-- 0219_the_rest_of_the_state_writes_take_the_flag.sql
-- Status: applied on live, 2026-12-31.
-- What it does: the four remaining definer paths that write lead_state with no flag, found
-- by the design agent's review of 0218. With 0214's trigger on lead_state, each of them
-- refuses a team lead, and the first one would have taken the CRM down for team leads on the
-- first lead they add:
--   leads_init_state   the after-insert trigger on leads, one lead_state row per new lead.
--                      A team lead adding a lead for a seller, or an unassigned lead, was
--                      refused and the whole lead insert rolled back.
--   crm_add_lead       8 arguments: its own lead_state insert after the leads row.
--   crm_add_lead       12 arguments: the lead_state insert it writes when p_result is given.
--   crm_mark_no_answer the «مردش» state write.
--   log_attempt        the after-insert trigger on attempts. Latent while the caller has
--                      already set the same status, because the update matches no row; it
--                      raises the moment an attempt's outcome differs from the stored status.
-- The two triggers save and restore the caller's own value instead of turning the flag off,
-- so a trigger never clears a flag its caller set. The three functions use plain on/off.
-- Closes: nothing on its own; it is the rest of what 0214 needs.
-- Design references: LLD-335, LLD-847, O-PIPE-07.R4-R6
-- Dependencies: 0218, 0214, 0133/0134 (the two triggers), 0188 (crm_add_lead),
-- 0175 (crm_mark_no_answer)
-- Behaviour changes to check before deploy: none in effect until 0214 is applied.
-- Reverse: 0133/0134's leads_init_state and log_attempt, 0188's crm_add_lead (both), and
-- 0175's crm_mark_no_answer, applied again.
-- Selects that would block it: none - functions are replaced.
-- ============================================================================

begin;

CREATE OR REPLACE FUNCTION public.leads_init_state()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_prev text := coalesce(current_setting('crm.internal', true), '');
begin
  -- 0219: 0214's trigger on lead_state refuses a caller who fails the design predicate, and a
  -- team lead adding a lead for someone else is one. The row this trigger writes is the lead's
  -- own birth state, so the flag covers it and the caller's own value is put back after.
  perform set_config('crm.internal', 'on', true);
  insert into public.lead_state (lead_id) values (new.id) on conflict (lead_id) do nothing;
  perform set_config('crm.internal', v_prev, true);
  insert into public.lead_events (lead_id, event_type, actor_id, to_value)
    values (new.id, 'created', auth.uid(), 'new');
  return new;
end;
$function$;

CREATE OR REPLACE FUNCTION public.log_attempt()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_prev text := coalesce(current_setting('crm.internal', true), '');
begin
  update public.leads
     set attempt_count = attempt_count + 1,
         last_attempt_at = new.attempted_at
   where id = new.lead_id;

  insert into public.lead_events (lead_id, event_type, actor_id, batch_id, to_value, note, meta)
  values (new.lead_id, 'attempt', new.seller_id, new.batch_id, new.outcome, new.note,
          jsonb_build_object('channel', new.channel, 'attempt_no', new.attempt_no));

  -- 0219: the state write below is the trigger's own. It matches no row while the caller has
  -- already set the same status, which is why it stayed latent, and it raises the moment a path
  -- inserts an attempt whose outcome differs from the stored status.
  perform set_config('crm.internal', 'on', true);
  update public.lead_state
     set status_code = new.outcome,
         updated_by  = new.seller_id
   where lead_id = new.lead_id
     and status_code is distinct from new.outcome;
  perform set_config('crm.internal', v_prev, true);

  return new;
end;
$function$;

CREATE OR REPLACE FUNCTION public.crm_mark_no_answer(p_lead_id uuid, p_batch_id uuid DEFAULT NULL::uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_me uuid := auth.uid();
  v_owner uuid;
  v_attempt bigint;
  v_cool timestamptz;
  v_cap integer;
  v_window integer;
  v_tries integer;
begin
  select l.owner_id into v_owner
    from public.leads l
   where l.id = p_lead_id
     for update;

  if not found or v_me is null then
    raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
  end if;

  if v_owner is distinct from v_me and not public.is_staff() then
    raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
  end if;

  -- LLD-1015: the per-batch rule holds whoever calls. A caller that does not name the
  -- batch gets the seller's open batch, because "once per batch" means once per batch
  -- and not "once per call that remembered to say which".
  if p_batch_id is null then
    select b.id into p_batch_id
      from public.batches b
     where b.seller_id = v_me
       and b.status = 'open'
     order by b.opened_at desc
     limit 1;
  end if;

  if p_batch_id is not null and exists (
       select 1 from public.attempts a
        where a.lead_id = p_lead_id
          and a.batch_id = p_batch_id
          and a.outcome = 'no_answer'
          and a.voided_at is null) then
    raise exception 'refused:%', 'second_no_answer' using errcode = 'P0001';
  end if;

  -- LLD-1047: the rolling attempt cap. Every attempt counts, voided ones do not, and
  -- the window is settings.attempt_window_days over the company cap settings.attempt_cap
  -- (max_attempts is the live column of the same meaning, kept as the fallback).
  -- scalar subqueries, not a join on the settings row: a database with no settings row
  -- must still get the documented 3, and a join would leave both values null.
  select coalesce((select coalesce(s.attempt_cap, s.max_attempts, 3)
                     from public.settings s where s.id = 1), 3),
         coalesce((select coalesce(s.attempt_window_days, s.attempts_window_days, 3)
                     from public.settings s where s.id = 1), 3)
    into v_cap, v_window;

  select count(*) into v_tries
    from public.attempts a
   where a.lead_id = p_lead_id
     and a.voided_at is null
     and a.attempted_at > now() - make_interval(days => v_window);

  if v_tries >= v_cap then
    -- The refusal raises, and a raise rolls back everything this function wrote in
    -- the same block, so the cooling is not written here: it was already written by
    -- the last recorded no-answer, which released the lead through crm_release_lead
    -- and set its pool clock. Writing it again here would vanish with the rollback.
    raise exception 'refused:%', 'attempt_cap'
      using errcode = 'P0001',
            detail = format('cap=%s window_days=%s tries=%s cooling=%s',
                            v_cap, v_window, v_tries,
                            (select l.pool_clock_at from public.leads l where l.id = p_lead_id));
  end if;

  insert into public.attempts (lead_id, seller_id, batch_id, channel, outcome, attempted_at)
  values (p_lead_id, v_me, p_batch_id, 'call', 'no_answer', now())
  returning id into v_attempt;

  -- 0219: 0214's trigger on lead_state refuses a team lead's write unless it is internal, and
  -- marking «مردش» on a team member's lead is exactly that write.
  perform set_config('crm.internal', 'on', true);
  insert into public.lead_state (lead_id, status_code, updated_at, updated_by)
  values (p_lead_id, 'no_answer', now(), v_me)
  on conflict (lead_id) do update
    set status_code = 'no_answer', updated_at = now(), updated_by = v_me;
  perform set_config('crm.internal', 'off', true);

  perform public.crm_release_lead(p_lead_id, 'no_answer', null);

  v_cool := public.crm_cooling_until(v_owner);
  update public.leads
     set pool_clock_at = v_cool,
         attempt_count = coalesce(attempt_count, 0) + 1,
         last_attempt_at = now(),
         updated_at = now()
   where id = p_lead_id;

  return jsonb_build_object('ok', true, 'attempt_id', v_attempt,
                            'cooling_until', v_cool, 'returned', true);
end $function$;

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

  perform set_config('crm.internal', 'on', true);
  insert into public.lead_state (lead_id, status_code, updated_by)
  values (v_id, 'new', v_me)
  on conflict (lead_id) do update set status_code = excluded.status_code, updated_by = excluded.updated_by;
  perform set_config('crm.internal', 'off', true);

  return jsonb_build_object('lead_id', v_id, 'logged_by', v_me);
end $function$;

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
    -- 0219: a team lead adding a client with a result writes this lead's state, which 0214's
    -- trigger refuses unless the write is internal.
    perform set_config('crm.internal', 'on', true);
    insert into public.lead_state (lead_id, status_code, callback_at, updated_at, updated_by)
    values (v_id, p_result, p_callback_at, now(), v_me)
    on conflict (lead_id) do update
      set status_code = excluded.status_code,
          callback_at = excluded.callback_at,
          updated_at = now(),
          updated_by = v_me;
    perform set_config('crm.internal', 'off', true);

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

grant execute on function public.crm_mark_no_answer(uuid, uuid) to authenticated;
revoke execute on function public.crm_mark_no_answer(uuid, uuid) from public, anon;

grant execute on function public.crm_add_lead(text, text, text, text, uuid, uuid, uuid, uuid) to authenticated;
revoke execute on function public.crm_add_lead(text, text, text, text, uuid, uuid, uuid, uuid) from public, anon;

grant execute on function public.crm_add_lead(text, text, text, text, uuid, uuid, uuid, uuid[], uuid, text, timestamptz, timestamptz) to authenticated;
revoke execute on function public.crm_add_lead(text, text, text, text, uuid, uuid, uuid, uuid[], uuid, text, timestamptz, timestamptz) from public, anon;

commit;
