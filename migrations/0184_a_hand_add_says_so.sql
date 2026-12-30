-- ============================================================================
-- 0184_a_hand_add_says_so.sql
--
-- Status: applied on the scratch chain only. Not deployed, not pushed.
--
-- What it does
--   A hand-added lead with no source now records the system string «إدخال يدوي» in
--   leads.source_text instead of a null, which is what the design says the column
--   holds for a hand add. A lead that carries a source seller or a campaign is left as
--   it was: those are the source, and a system string beside them would be a second
--   answer to the same question.
--
-- Closes
--   LLD-1295  an existing lead with no source carries a system string, not a null
--
-- Design references
--   O-IMPORT-04.R1, 2.3.1 (source_* is written once and never moved)
--
-- Dependencies
--   0119 (the twelve-argument crm_add_lead) and 0092 (the live eight-argument one).
--   Both are patched: the app calls the twelve first and falls back to the eight, so a
--   change in one only would leave the fallback writing nulls.
--
-- Behaviour changes to check before deploy
--   1. New hand-added leads carry «إدخال يدوي» where they used to carry null. A filter
--      for "no source" that tested `is null` now matches nothing; the design's filter
--      reads the string.
--   2. The column is still never updated: this is the insert only.
-- ============================================================================

create or replace function public.crm_add_lead(
  p_full_name text,
  p_phone text,
  p_project text default null,
  p_source_text text default null,
  p_source_seller uuid default null,
  p_source_campaign uuid default null,
  p_freelancer uuid default null,
  p_labels uuid[] default '{}',
  p_assign_to uuid default null,
  p_result text default null,
  p_callback_at timestamptz default null,
  p_meeting_at timestamptz default null)
returns jsonb
language plpgsql
security definer
set search_path = public
as $fn$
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
    raise exception 'invalid phone: %', coalesce(p_phone, '');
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
    insert into public.lead_state (lead_id, status_code, callback_at, updated_at, updated_by)
    values (v_id, p_result, p_callback_at, now(), v_me)
    on conflict (lead_id) do update
      set status_code = excluded.status_code,
          callback_at = excluded.callback_at,
          updated_at = now(),
          updated_by = v_me;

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
end $fn$;

-- ----------------------------------------------------------------------------
-- LLD-1295 — the live eight-argument form says it too
-- ----------------------------------------------------------------------------

create or replace function public.crm_add_lead(
  p_full_name text,
  p_phone_e164 text,
  p_project text default null,
  p_source_text text default null,
  p_source_seller uuid default null,
  p_source_campaign uuid default null,
  p_list_id uuid default null,
  p_owner uuid default null
) returns jsonb
language plpgsql security definer set search_path = public
as $fn$
declare
  v_me uuid := auth.uid();
  v_id uuid;
begin
  if v_me is null then raise exception 'not_authenticated'; end if;
  if coalesce(btrim(p_full_name), '') = '' then raise exception 'الاسم مطلوب'; end if;
  if p_phone_e164 !~ '^\+[1-9][0-9]{7,14}$' then raise exception 'رقم التليفون مش مظبوط'; end if;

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

  insert into public.lead_state (lead_id, status_code, updated_by)
  values (v_id, 'new', v_me)
  on conflict (lead_id) do update set status_code = excluded.status_code, updated_by = excluded.updated_by;

  return jsonb_build_object('lead_id', v_id, 'logged_by', v_me);
end $fn$;

-- ============================================================================
-- reverse
--
--   re-apply 0119:202-320, whose insert passes p_source_text straight through.
-- ============================================================================
