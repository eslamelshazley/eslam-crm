-- 59: التيم ليدر يشتغل على ليدز فريقه بس، وإرجاع حذف الأرقام المحظورة للمالك
create or replace function public.crm_lead_result_routing(p_lead_id uuid, p_new_status text)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_owner uuid;
  v_old text;
  v_role text;
begin
  select l.owner_id into v_owner from leads l where l.id = p_lead_id;
  if v_owner is null then return false; end if;

  select p.role_code into v_role from profiles p where p.id = auth.uid();
  if v_owner <> auth.uid()
     and coalesce(v_role, '') <> 'owner'
     and not (v_role = 'team_lead' and public.in_my_team(p_lead_id)) then
    raise exception 'not_allowed';
  end if;

  select s.status_code into v_old from lead_state s where s.lead_id = p_lead_id;

  if v_old in ('interested', 'meeting_set')
     and coalesce(p_new_status, '') not in ('interested', 'meeting_set') then
    perform set_config('crm.internal', 'on', true);
    update leads set owner_id = null, locked_until = null where id = p_lead_id;
    perform set_config('crm.internal', 'off', true);
    return true;
  end if;

  return false;
end $$;

drop policy if exists suppression_delete on public.suppression;
create policy suppression_delete on public.suppression for delete to authenticated using (public.is_owner());
-- 0599: حفظ نتيجة الليد في معاملة واحدة (الحالة + المحاولة + الميتنج)
create or replace function public.crm_save_result(
  p_lead_id uuid,
  p_status text,
  p_callback_at timestamptz default null,
  p_budget text default null,
  p_budget_other text default null,
  p_pay text default null,
  p_dp text default null,
  p_dp_other text default null,
  p_type text default null,
  p_area text default null,
  p_note text default null,
  p_future_note text default null,
  p_mtg_at timestamptz default null,
  p_dnc boolean default false,
  p_dnc_reason text default null,
  p_batch_id uuid default null,
  p_channel text default 'call'
) returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_owner uuid;
  v_role text;
  v_attempt bigint;
  v_meeting uuid;
  v_returned boolean := false;
  v_phone text;
begin
  if v_uid is null then
    raise exception 'not_authenticated';
  end if;

  select l.owner_id, l.phone_e164 into v_owner, v_phone from leads l where l.id = p_lead_id;
  if v_owner is null then
    raise exception 'lead_not_found';
  end if;

  select p.role_code into v_role from profiles p where p.id = v_uid;
  if v_owner <> v_uid
     and coalesce(v_role, '') <> 'owner'
     and not (v_role = 'team_lead' and public.in_my_team(p_lead_id)) then
    raise exception 'not_allowed';
  end if;

  -- نفس قاعدة 53 بالظبط، بننده عليها بدل ما نكررها هنا
  v_returned := public.crm_lead_result_routing(p_lead_id, p_status);

  update lead_state set
    status_code = p_status,
    callback_at = p_callback_at,
    budget_band = p_budget,
    budget_other = p_budget_other,
    payment_type = p_pay,
    down_payment_code = p_dp,
    down_payment_other = p_dp_other,
    interest_type = p_type,
    interest_area = p_area,
    note = p_note,
    updated_by = v_uid,
    updated_at = now()
  where lead_id = p_lead_id;

  if not found then
    insert into lead_state (lead_id, status_code, callback_at, budget_band, budget_other,
                            payment_type, down_payment_code, down_payment_other,
                            interest_type, interest_area, note, updated_by, updated_at)
    values (p_lead_id, p_status, p_callback_at, p_budget, p_budget_other,
            p_pay, p_dp, p_dp_other, p_type, p_area, p_note, v_uid, now());
  end if;

  if p_future_note is not null then
    update leads set future_note = p_future_note where id = p_lead_id;
  end if;

  if p_dnc then
    update leads set is_dnc = true, dnc_reason = coalesce(p_dnc_reason, p_status) where id = p_lead_id;
  else
    update leads set is_dnc = false, dnc_reason = null where id = p_lead_id and is_dnc;
    if v_phone is not null then
      delete from suppression where phone_e164 = v_phone and source = 'lead';
    end if;
  end if;

  if p_status = 'meeting_set' and p_mtg_at is not null then
    select m.id into v_meeting from meetings m where m.lead_id = p_lead_id order by m.created_at desc limit 1;
    if v_meeting is null then
      insert into meetings (lead_id, seller_id, scheduled_at, kind)
      values (p_lead_id, v_uid, p_mtg_at, 'visit')
      returning id into v_meeting;
    else
      update meetings set scheduled_at = p_mtg_at, seller_id = v_uid where id = v_meeting;
    end if;
  end if;

  insert into attempts (lead_id, seller_id, batch_id, channel, outcome, note)
  values (p_lead_id, v_uid, p_batch_id, coalesce(p_channel, 'call'), p_status, p_note)
  returning id into v_attempt;

  return jsonb_build_object(
    'ok', true,
    'attempt_id', v_attempt,
    'meeting_id', v_meeting,
    'returned_to_pool', v_returned,
    'status', p_status
  );
end $$;

grant execute on function public.crm_save_result(uuid, text, timestamptz, text, text, text, text, text, text, text, text, text, timestamptz, boolean, text, uuid, text) to authenticated;
revoke execute on function public.crm_save_result(uuid, text, timestamptz, text, text, text, text, text, text, text, text, text, timestamptz, boolean, text, uuid, text) from public, anon;
