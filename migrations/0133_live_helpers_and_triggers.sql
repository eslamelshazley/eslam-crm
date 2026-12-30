-- ============================================================================
-- 0133_live_helpers_and_triggers.sql
-- Applied: not applied — written 2026-12-30, waiting on the owner.
-- Status: applied on live, 2026-12-31.
-- What it does: writes down the 39 functions that run on the live database and appear in
-- no file in this repository: the role and scope helpers everything else calls
-- (my_role, is_owner, is_team_lead, is_head_of_sales, crm_is_owner, crm_is_boss,
-- in_my_team, crm_scope_ok, can_view_lead, can_edit_lead_labels, seller_can_work), the
-- guards and triggers that keep the lead and the profile consistent, the four
-- notification helpers and their three triggers, and the odds and ends the screens call
-- (assign_team_lead, crm_directory, crm_release_batch_leads, crm_set_batch_size,
-- crm_sweep_test_leads, crm_update_my_contact, make_owner, release_stale_leads,
-- remind_contact_request, resale_unit_set_code).
-- Schema change: 39 functions, verbatim. No table, no column, no data.
-- Design link: the live catalogue is the source; the rules these serve are listed per
-- function in e2e/traceability.json.
-- ============================================================================
--
-- Every body here is pg_get_functiondef output from the live database, pasted unchanged,
-- with its language, security setting, search_path and argument defaults exactly as the
-- catalogue reports them. Nothing is tidied and nothing is fixed: a body that differs
-- from what is running would be a behaviour change nobody asked for. Where one looks
-- wrong it is left alone and reported separately.
--
-- Order: the role helpers first, because the scope helpers call them; then the scope and
-- guard functions; then the logging and notification triggers; then the rest. Function
-- bodies are not validated against each other at creation, but SQL-language helpers are
-- validated at creation, so the order matters for the first group.
-- ============================================================================

begin;

-- ---- 1/39 can_edit_lead_labels ----------------------------------------
CREATE OR REPLACE FUNCTION public.can_edit_lead_labels()
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  select exists (
    select 1 from public.profiles p
    where p.id = auth.uid()
      and p.role_code in ('owner', 'head_of_sales', 'team_lead')
      and coalesce(p.active, true)
  );
$function$;

-- ---- 2/39 my_role -----------------------------------------------------
CREATE OR REPLACE FUNCTION public.my_role()
 RETURNS text
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  select coalesce((select role_code from public.profiles where id = auth.uid() and active), 'anon');
$function$;

-- ---- 3/39 is_head_of_sales --------------------------------------------
CREATE OR REPLACE FUNCTION public.is_head_of_sales()
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$ select public.my_role() = 'head_of_sales'; $function$;

-- ---- 4/39 in_my_team --------------------------------------------------
CREATE OR REPLACE FUNCTION public.in_my_team(p_lead uuid)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  select public.is_head_of_sales() or exists (
    select 1 from public.leads l
    join public.profiles p on p.id = l.owner_id
    where l.id = p_lead and p.team_lead_id = auth.uid()
  );
$function$;

-- ---- 5/39 is_owner ----------------------------------------------------
CREATE OR REPLACE FUNCTION public.is_owner()
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$ select public.my_role() = 'owner'; $function$;

-- ---- 6/39 is_team_lead ------------------------------------------------
CREATE OR REPLACE FUNCTION public.is_team_lead()
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$ select public.my_role() = 'team_lead'; $function$;

-- ---- 7/39 seller_can_work ---------------------------------------------
CREATE OR REPLACE FUNCTION public.seller_can_work(p_lead uuid)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  select exists (
    select 1 from public.leads l
    where l.id = p_lead and l.owner_id = auth.uid()
  );
$function$;

-- ---- 8/39 can_view_lead -----------------------------------------------
CREATE OR REPLACE FUNCTION public.can_view_lead(p_lead uuid)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  select case
    when public.is_owner() then true
    when public.is_head_of_sales() then true
    when public.is_team_lead() then public.in_my_team(p_lead)
    when public.my_role() = 'seller' then public.seller_can_work(p_lead)
    else false
  end;
$function$;

-- ---- 9/39 crm_bcast_sender --------------------------------------------
CREATE OR REPLACE FUNCTION public.crm_bcast_sender(b_id uuid)
 RETURNS uuid
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  select b.sender_id from public.broadcasts b where b.id = b_id;
$function$;

-- ---- 10/39 crm_is_bcast_recipient --------------------------------------
CREATE OR REPLACE FUNCTION public.crm_is_bcast_recipient(b_id uuid)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  select exists (
    select 1 from public.broadcast_recipients r
    where r.broadcast_id = b_id and r.user_id = auth.uid()
  );
$function$;

-- ---- 11/39 crm_is_boss -------------------------------------------------
CREATE OR REPLACE FUNCTION public.crm_is_boss()
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  select exists (select 1 from public.profiles p where p.id = auth.uid() and p.role_code in ('owner', 'team_lead'));
$function$;

-- ---- 12/39 crm_is_owner ------------------------------------------------
CREATE OR REPLACE FUNCTION public.crm_is_owner()
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  select exists (select 1 from public.profiles p where p.id = auth.uid() and p.role_code = 'owner');
$function$;

-- ---- 13/39 crm_scope_ok ------------------------------------------------
CREATE OR REPLACE FUNCTION public.crm_scope_ok(p_lead uuid, p_role text, p_me uuid)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  select p_role in ('owner', 'head_of_sales')
      or exists (
        select 1 from public.leads l
        where l.id = p_lead
          and (l.owner_id is null
               or l.owner_id = p_me
               or exists (select 1 from public.profiles pr
                           where pr.id = l.owner_id and pr.team_lead_id = p_me))
      );
$function$;

-- ---- 14/39 guard_lead_update -------------------------------------------
CREATE OR REPLACE FUNCTION public.guard_lead_update()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin
  if auth.uid() is null or public.is_owner() or public.is_head_of_sales() or public.is_team_lead()
     or coalesce(current_setting('crm.internal', true), '') = 'on' then
    return new;
  end if;
  if new.owner_id is distinct from old.owner_id
     or new.locked_until is distinct from old.locked_until
     or new.list_id is distinct from old.list_id
     or new.phone_e164 is distinct from old.phone_e164
     or new.entered_at is distinct from old.entered_at then
    raise exception 'مش مسموح تغيّر ملكية الليد أو بياناته الأساسية';
  end if;
  return new;
end;
$function$;

-- ---- 15/39 guard_profile_update ----------------------------------------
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
    raise exception 'الدور والحالة بيتغيروا من المالك';
  end if;
  return new;
end;
$function$;

-- ---- 16/39 handle_new_user ---------------------------------------------
CREATE OR REPLACE FUNCTION public.handle_new_user()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin
  insert into public.profiles (id, full_name, username, role_code)
  values (new.id,
          coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
          coalesce(new.raw_user_meta_data->>'username', split_part(new.email, '@', 1)),
          'seller')
  on conflict (id) do nothing;
  return new;
end;
$function$;

-- ---- 17/39 leads_init_state --------------------------------------------
CREATE OR REPLACE FUNCTION public.leads_init_state()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin
  insert into public.lead_state (lead_id) values (new.id) on conflict (lead_id) do nothing;
  insert into public.lead_events (lead_id, event_type, actor_id, to_value)
    values (new.id, 'created', auth.uid(), 'new');
  return new;
end;
$function$;

-- ---- 18/39 log_attempt -------------------------------------------------
CREATE OR REPLACE FUNCTION public.log_attempt()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin
  update public.leads
     set attempt_count = attempt_count + 1,
         last_attempt_at = new.attempted_at
   where id = new.lead_id;

  insert into public.lead_events (lead_id, event_type, actor_id, batch_id, to_value, note, meta)
  values (new.lead_id, 'attempt', new.seller_id, new.batch_id, new.outcome, new.note,
          jsonb_build_object('channel', new.channel, 'attempt_no', new.attempt_no));

  update public.lead_state
     set status_code = new.outcome,
         updated_by  = new.seller_id
   where lead_id = new.lead_id
     and status_code is distinct from new.outcome;

  return new;
end;
$function$;

-- ---- 19/39 set_attempt_no ----------------------------------------------
CREATE OR REPLACE FUNCTION public.set_attempt_no()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin
  if new.attempt_no is null or new.attempt_no = 1 then
    select coalesce(max(a.attempt_no), 0) + 1 into new.attempt_no
    from public.attempts a where a.lead_id = new.lead_id;
  end if;
  return new;
end;
$function$;

-- ---- 20/39 touch_updated_at --------------------------------------------
CREATE OR REPLACE FUNCTION public.touch_updated_at()
 RETURNS trigger
 LANGUAGE plpgsql
AS $function$
begin
  new.updated_at = now();
  return new;
end;
$function$;

-- ---- 21/39 assign_team_lead --------------------------------------------
CREATE OR REPLACE FUNCTION public.assign_team_lead(p_seller_email text, p_lead_email text)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare v_s uuid; v_l uuid;
begin
  select id into v_s from auth.users where lower(email) = lower(p_seller_email);
  select id into v_l from auth.users where lower(email) = lower(p_lead_email);
  if v_s is null or v_l is null then return 'إيميل مش موجود'; end if;
  update public.profiles set team_lead_id = v_l, role_code = 'seller' where id = v_s;
  update public.profiles set role_code = 'team_lead' where id = v_l;
  return 'تمام';
end;
$function$;

-- ---- 22/39 log_lead_owner_change ---------------------------------------
CREATE OR REPLACE FUNCTION public.log_lead_owner_change()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin
  if new.owner_id is distinct from old.owner_id then
    insert into public.lead_events (lead_id, event_type, actor_id, from_value, to_value)
    values (new.id,
            case when new.owner_id is null then 'returned_to_pool' else 'assigned' end,
            auth.uid(), old.owner_id::text, new.owner_id::text);
  end if;
  if new.is_dnc and not old.is_dnc then
    insert into public.suppression (phone_e164, reason, source, created_by)
    values (new.phone_e164, new.dnc_reason, 'lead', auth.uid())
    on conflict (phone_e164) do nothing;
    insert into public.lead_events (lead_id, event_type, actor_id, note)
    values (new.id, 'dnc_set', auth.uid(), new.dnc_reason);
  end if;
  return new;
end;
$function$;

-- ---- 23/39 log_lead_state_change ---------------------------------------
CREATE OR REPLACE FUNCTION public.log_lead_state_change()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin
  if tg_op = 'INSERT' then
    insert into public.lead_events (lead_id, event_type, actor_id, to_value)
    values (new.lead_id, 'status_set', auth.uid(), new.status_code);
  elsif new.status_code is distinct from old.status_code then
    insert into public.lead_events (lead_id, event_type, actor_id, from_value, to_value)
    values (new.lead_id, 'status_changed', auth.uid(), old.status_code, new.status_code);
  end if;

  if new.callback_at is distinct from old.callback_at and new.callback_at is not null then
    insert into public.lead_events (lead_id, event_type, actor_id, to_value)
    values (new.lead_id, 'callback_set', auth.uid(), new.callback_at::text);
  end if;

  update public.leads
     set next_action_at = new.callback_at,
         updated_at = now()
   where id = new.lead_id;

  return new;
end;
$function$;

-- ---- 24/39 notif_default_on --------------------------------------------
CREATE OR REPLACE FUNCTION public.notif_default_on(p_role text, p_event text)
 RETURNS boolean
 LANGUAGE sql
 IMMUTABLE
AS $function$
  select case
    when p_role in ('seller','team_lead','head_of_sales') then p_event in ('lead_new','meeting_soon','request_waiting','broadcast')
    when p_role = 'owner' then p_event in ('request_waiting','broadcast')
    else false
  end;
$function$;

-- ---- 25/39 notif_push_enabled ------------------------------------------
CREATE OR REPLACE FUNCTION public.notif_push_enabled(p_user uuid, p_event text)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  select coalesce(
    (select (s.push ->> p_event)::boolean from public.notification_settings s where s.user_id = p_user),
    public.notif_default_on((select p.role_code from public.profiles p where p.id = p_user), p_event),
    false
  );
$function$;

-- ---- 26/39 notif_pending_push ------------------------------------------
CREATE OR REPLACE FUNCTION public.notif_pending_push(p_limit integer DEFAULT 200)
 RETURNS TABLE(id bigint, user_id uuid, event text, title text, body text, target_type text, target_id text)
 LANGUAGE sql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  select n.id, n.user_id, n.event, n.title, n.body, n.target_type, n.target_id
  from public.notifications n
  where n.pushed_at is null
    and public.notif_push_enabled(n.user_id, n.event)
  order by n.created_at asc
  limit greatest(1, least(coalesce(p_limit, 200), 500));
$function$;

-- ---- 27/39 notif_write -------------------------------------------------
CREATE OR REPLACE FUNCTION public.notif_write(p_user uuid, p_event text, p_title text, p_body text, p_target_type text DEFAULT NULL::text, p_target_id text DEFAULT NULL::text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin
  if p_user is null then return; end if;
  insert into public.notifications (user_id, event, title, body, target_type, target_id)
  values (p_user, p_event, p_title, p_body, p_target_type, p_target_id);
end;
$function$;

-- ---- 28/39 trg_notif_broadcast -----------------------------------------
CREATE OR REPLACE FUNCTION public.trg_notif_broadcast()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare r record;
begin
  if new.audience = 'pick' then
    for r in select br.user_id from public.broadcast_recipients br where br.broadcast_id = new.id loop
      perform public.notif_write(r.user_id, 'broadcast', 'رسالة جديدة من التيم', null, 'bcast', new.id::text);
    end loop;
  else
    for r in select p.id from public.profiles p
             where coalesce(p.active, true) and p.id <> new.sender_id
               and (new.audience = 'all' or p.team_lead_id = new.sender_id)
    loop
      perform public.notif_write(r.id, 'broadcast', 'رسالة جديدة من التيم', null, 'bcast', new.id::text);
    end loop;
  end if;
  return new;
end;
$function$;

-- ---- 29/39 trg_notif_label ---------------------------------------------
CREATE OR REPLACE FUNCTION public.trg_notif_label()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare v_owner uuid;
begin
  select l.owner_id into v_owner from public.leads l where l.id = new.lead_id;
  if v_owner is not null and v_owner is distinct from auth.uid() then
    perform public.notif_write(v_owner, 'label_change', 'حصل تحديث على ليد بتاعك', 'ليبل اتضاف أو اتشال', 'lead', new.lead_id::text);
  end if;
  return new;
end;
$function$;

-- ---- 30/39 trg_notif_request -------------------------------------------
CREATE OR REPLACE FUNCTION public.trg_notif_request()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin
  if tg_op = 'INSERT' then
    perform public.notif_write(new.lister_id, 'request_waiting', 'ريكوست مستني موافقتك', 'حد طالب يتكلم على وحدة من وحداتك', 'request', new.id::text);
  elsif tg_op = 'UPDATE' and new.status is distinct from old.status and new.status in ('approved','declined') then
    perform public.notif_write(new.requester_id, 'request_reply',
      case when new.status = 'approved' then 'ريكوستك اتوافق' else 'ريكوستك اترفض' end,
      'افتح الريسيل تشوف التفاصيل', 'request', new.id::text);
  end if;
  return new;
end;
$function$;

-- ---- 31/39 crm_directory -----------------------------------------------
CREATE OR REPLACE FUNCTION public.crm_directory()
 RETURNS TABLE(id uuid, full_name text, username text, role_code text, active boolean)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  with me as (
    select p.role_code as my_role from public.profiles p where p.id = auth.uid()
  )
  select p.id,
         p.full_name,
         case when (select my_role from me) in ('owner', 'head_of_sales', 'team_lead') then p.username else null end as username,
         p.role_code,
         p.active
  from public.profiles p
  where auth.uid() is not null
  order by p.full_name;
$function$;

-- ---- 32/39 crm_release_batch_leads -------------------------------------
CREATE OR REPLACE FUNCTION public.crm_release_batch_leads()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin
  if new.status = 'closed' and coalesce(old.status, '') <> 'closed' then
    perform set_config('crm.internal', 'on', true);
    update public.leads l
       set owner_id = null,
           locked_until = null,
           updated_at = now()
      from public.batch_leads bl
      left join public.lead_state s on s.lead_id = bl.lead_id
     where bl.batch_id = new.id
       and bl.lead_id = l.id
       and coalesce(l.is_dnc, false) = false
       and coalesce(s.status_code, 'new') in ('new', 'no_answer');
    perform set_config('crm.internal', 'off', true);
  end if;
  return new;
end $function$;

-- ---- 33/39 crm_set_batch_size ------------------------------------------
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
    raise exception 'تغيير عدد السحبة للهيد أوف سيلز أو المالك بس';
  end if;
  update public.settings set batch_size = v_size, updated_at = now(), updated_by = auth.uid() where id = 1;
  return v_size;
end $function$;

-- ---- 34/39 crm_sweep_test_leads ----------------------------------------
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
    raise exception 'not_authenticated';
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

-- ---- 35/39 crm_update_my_contact ---------------------------------------
CREATE OR REPLACE FUNCTION public.crm_update_my_contact(p_email text, p_phone text, p_raw text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_me uuid := auth.uid();
  v_email text := nullif(btrim(coalesce(p_email, '')), '');
  v_phone text := nullif(btrim(coalesce(p_phone, '')), '');
  v_raw text := nullif(btrim(coalesce(p_raw, '')), '');
  v_who text;
  v_old_phone text;
begin
  if v_me is null then
    return jsonb_build_object('ok', false, 'error', 'not_signed_in');
  end if;

  if v_email is not null and v_email !~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]{2,}$' then
    return jsonb_build_object('ok', false, 'error', 'email_invalid');
  end if;

  if v_phone is not null and v_phone !~ '^\+[0-9]{8,15}$' then
    return jsonb_build_object('ok', false, 'error', 'phone_invalid');
  end if;

  if v_email is not null then
    select p.username into v_who
    from public.profiles p
    where lower(coalesce(p.email, '')) = lower(v_email) and p.id <> v_me
    limit 1;
    if v_who is not null then
      return jsonb_build_object('ok', false, 'error', 'email_taken', 'who', v_who);
    end if;
  end if;

  if v_phone is not null then
    select p.username into v_who
    from public.profiles p
    where p.phone_e164 = v_phone and p.id <> v_me
    limit 1;
    if v_who is not null then
      return jsonb_build_object('ok', false, 'error', 'phone_taken', 'who', v_who);
    end if;
  end if;

  select p.phone_e164 into v_old_phone from public.profiles p where p.id = v_me;
  if v_old_phone is not null and v_phone is not null and v_old_phone <> v_phone then
    insert into public.profile_phone_history (profile_id, phone_e164, phone_raw, replaced_by)
    values (v_me, v_old_phone, v_raw, v_me);
  end if;

  update public.profiles
     set email = v_email,
         phone_e164 = v_phone,
         phone_raw = v_raw,
         updated_at = now()
   where id = v_me;

  return jsonb_build_object('ok', true, 'email', v_email, 'phone', v_phone);
end $function$;

-- ---- 36/39 make_owner --------------------------------------------------
CREATE OR REPLACE FUNCTION public.make_owner(p_email text)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare v_id uuid; v_name text;
begin
  select id into v_id from auth.users where lower(email) = lower(p_email);
  if v_id is null then
    return 'مفيش مستخدم بالإيميل ده. اعمل الحساب من Authentication الأول.';
  end if;
  update public.profiles set role_code = 'owner', active = true where id = v_id;
  select full_name into v_name from public.profiles where id = v_id;
  return 'تمام، ' || coalesce(v_name, p_email) || ' بقى مالك.';
end;
$function$;

-- ---- 37/39 release_stale_leads -----------------------------------------
CREATE OR REPLACE FUNCTION public.release_stale_leads()
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare v_count int;
begin
  perform set_config('crm.internal','on',true);
  update public.leads
     set owner_id = null, locked_until = null
   where owner_id is not null
     and locked_until is not null
     and locked_until < now()
     and attempt_count = 0;
  get diagnostics v_count = row_count;
  return v_count;
end;
$function$;

-- ---- 38/39 remind_contact_request --------------------------------------
CREATE OR REPLACE FUNCTION public.remind_contact_request(p_id uuid)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin
  update public.contact_requests
     set reminded_at  = now(),
         remind_count = remind_count + 1
   where id = p_id
     and requester_id = auth.uid()
     and status = 'pending';
end;
$function$;

-- ---- 39/39 resale_unit_set_code ----------------------------------------
CREATE OR REPLACE FUNCTION public.resale_unit_set_code()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
begin
  if new.code is null or btrim(new.code) = '' then
    new.code := 'RS-' || lpad(nextval('public.resale_unit_code_seq')::text, 4, '0');
  end if;
  return new;
end;
$function$;

-- ---- grants ------------------------------------------------------------------
-- pg_get_functiondef does not carry ACLs. These are the live ACLs, read from
-- pg_proc.proacl on 2026-12-30. PUBLIC's default execute is revoked on all but
-- is_head_of_sales, which still carries it live; authenticated and service_role are
-- granted where the catalogue shows them (postgres is the owner and needs no grant).
revoke execute on function public.can_edit_lead_labels() from public;
grant execute on function public.can_edit_lead_labels() to service_role;
grant execute on function public.can_edit_lead_labels() to authenticated;
revoke execute on function public.can_view_lead(p_lead uuid) from public;
grant execute on function public.can_view_lead(p_lead uuid) to service_role;
grant execute on function public.can_view_lead(p_lead uuid) to authenticated;
revoke execute on function public.crm_bcast_sender(b_id uuid) from public;
grant execute on function public.crm_bcast_sender(b_id uuid) to service_role;
grant execute on function public.crm_bcast_sender(b_id uuid) to authenticated;
revoke execute on function public.crm_is_bcast_recipient(b_id uuid) from public;
grant execute on function public.crm_is_bcast_recipient(b_id uuid) to service_role;
grant execute on function public.crm_is_bcast_recipient(b_id uuid) to authenticated;
revoke execute on function public.crm_is_boss() from public;
grant execute on function public.crm_is_boss() to service_role;
grant execute on function public.crm_is_boss() to authenticated;
revoke execute on function public.crm_is_owner() from public;
grant execute on function public.crm_is_owner() to service_role;
grant execute on function public.crm_is_owner() to authenticated;
grant execute on function public.is_head_of_sales() to public;
grant execute on function public.is_head_of_sales() to service_role;
revoke execute on function public.is_owner() from public;
grant execute on function public.is_owner() to service_role;
grant execute on function public.is_owner() to authenticated;
revoke execute on function public.is_team_lead() from public;
grant execute on function public.is_team_lead() to service_role;
grant execute on function public.is_team_lead() to authenticated;
revoke execute on function public.my_role() from public;
grant execute on function public.my_role() to service_role;
grant execute on function public.my_role() to authenticated;
revoke execute on function public.crm_scope_ok(p_lead uuid, p_role text, p_me uuid) from public;
grant execute on function public.crm_scope_ok(p_lead uuid, p_role text, p_me uuid) to service_role;
grant execute on function public.crm_scope_ok(p_lead uuid, p_role text, p_me uuid) to authenticated;
revoke execute on function public.guard_lead_update() from public;
grant execute on function public.guard_lead_update() to service_role;
revoke execute on function public.guard_profile_update() from public;
grant execute on function public.guard_profile_update() to service_role;
revoke execute on function public.handle_new_user() from public;
grant execute on function public.handle_new_user() to service_role;
revoke execute on function public.in_my_team(p_lead uuid) from public;
grant execute on function public.in_my_team(p_lead uuid) to service_role;
grant execute on function public.in_my_team(p_lead uuid) to authenticated;
revoke execute on function public.leads_init_state() from public;
grant execute on function public.leads_init_state() to service_role;
revoke execute on function public.log_attempt() from public;
grant execute on function public.log_attempt() to service_role;
revoke execute on function public.seller_can_work(p_lead uuid) from public;
grant execute on function public.seller_can_work(p_lead uuid) to service_role;
grant execute on function public.seller_can_work(p_lead uuid) to authenticated;
revoke execute on function public.set_attempt_no() from public;
grant execute on function public.set_attempt_no() to service_role;
revoke execute on function public.touch_updated_at() from public;
grant execute on function public.touch_updated_at() to service_role;
revoke execute on function public.assign_team_lead(p_seller_email text, p_lead_email text) from public;
grant execute on function public.assign_team_lead(p_seller_email text, p_lead_email text) to service_role;
revoke execute on function public.log_lead_owner_change() from public;
grant execute on function public.log_lead_owner_change() to service_role;
revoke execute on function public.log_lead_state_change() from public;
grant execute on function public.log_lead_state_change() to service_role;
revoke execute on function public.notif_default_on(p_role text, p_event text) from public;
grant execute on function public.notif_default_on(p_role text, p_event text) to service_role;
revoke execute on function public.notif_pending_push(p_limit integer) from public;
grant execute on function public.notif_pending_push(p_limit integer) to service_role;
revoke execute on function public.notif_push_enabled(p_user uuid, p_event text) from public;
grant execute on function public.notif_push_enabled(p_user uuid, p_event text) to service_role;
grant execute on function public.notif_push_enabled(p_user uuid, p_event text) to authenticated;
revoke execute on function public.notif_write(p_user uuid, p_event text, p_title text, p_body text, p_target_type text, p_target_id text) from public;
grant execute on function public.notif_write(p_user uuid, p_event text, p_title text, p_body text, p_target_type text, p_target_id text) to service_role;
revoke execute on function public.trg_notif_broadcast() from public;
grant execute on function public.trg_notif_broadcast() to service_role;
revoke execute on function public.trg_notif_label() from public;
grant execute on function public.trg_notif_label() to service_role;
revoke execute on function public.trg_notif_request() from public;
grant execute on function public.trg_notif_request() to service_role;
revoke execute on function public.crm_directory() from public;
grant execute on function public.crm_directory() to service_role;
grant execute on function public.crm_directory() to authenticated;
revoke execute on function public.crm_release_batch_leads() from public;
grant execute on function public.crm_release_batch_leads() to service_role;
revoke execute on function public.crm_set_batch_size(p_size integer) from public;
grant execute on function public.crm_set_batch_size(p_size integer) to service_role;
grant execute on function public.crm_set_batch_size(p_size integer) to authenticated;
revoke execute on function public.crm_sweep_test_leads() from public;
grant execute on function public.crm_sweep_test_leads() to service_role;
grant execute on function public.crm_sweep_test_leads() to authenticated;
revoke execute on function public.crm_update_my_contact(p_email text, p_phone text, p_raw text) from public;
grant execute on function public.crm_update_my_contact(p_email text, p_phone text, p_raw text) to service_role;
grant execute on function public.crm_update_my_contact(p_email text, p_phone text, p_raw text) to authenticated;
revoke execute on function public.make_owner(p_email text) from public;
grant execute on function public.make_owner(p_email text) to service_role;
revoke execute on function public.release_stale_leads() from public;
grant execute on function public.release_stale_leads() to service_role;
revoke execute on function public.remind_contact_request(p_id uuid) from public;
grant execute on function public.remind_contact_request(p_id uuid) to service_role;
grant execute on function public.remind_contact_request(p_id uuid) to authenticated;
revoke execute on function public.resale_unit_set_code() from public;
grant execute on function public.resale_unit_set_code() to service_role;

commit;

-- reverse
-- The 39 are live and are what the app runs on; there is no reverse that drops them.
-- A reverse would be a list of 39 drop function statements and running it would break
-- the database this file exists to make rebuildable.
