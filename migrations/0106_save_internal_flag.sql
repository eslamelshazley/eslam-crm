-- ============================================================================
-- 0106_save_internal_flag.sql
-- Applied: 2026-12-30
-- Status: live
-- What it does: Gives the app's legacy save path the crm.internal flag guard_lead_update expects, and repairs crm_lead_result_routing, which 104 had built from the older version.
-- Source file: 106_save_internal_flag-6d5bbdc2.sql (md5 4147dbcb2ad9dd566f584017b729f3d2)
-- Committed verbatim below this header; only this block was added.
-- ============================================================================

-- ============================================================================
-- 106_save_internal_flag.sql
-- 0637: «مش مسموح تغيّر ملكية الليد أو بياناته الأساسية» كانت بترجع من الداتابيز
-- على أي حفظ من السيلز، لأن guard_lead_update بيرفض أي كتابة على leads من غير
-- العلامة crm.internal. الحفظ كان بيقع على الطريق القديم في التطبيق (اللي بيكتب
-- من غير RPC)، و«DND» كان بيرجع خطأ ومابيتسجلش خالص.
--
-- سببين، الاتنين هنا:
--   1) crm_lead_result_routing — أنا كسرتها في 104: بنيت النسخة من 62 وسقطت
--      علامة 64. رجعت هنا.
--   2) crm_save_result — عمرها ما كان فيها العلامة (58)، فكتاباتها على leads
--      (future_note, is_dnc, dnc_reason) كانت بترفض من أول ما 59 حطت الجارد.
--
-- مفيش تغيير في المنطق — العلامة بس حوالين الكتابة، زي pull_batch.
-- ============================================================================

begin;

create or replace function public.crm_lead_result_routing(p_lead_id uuid, p_new_status text)
returns boolean
language plpgsql
security definer
set search_path = public
as $fn$
declare
  v_owner uuid;
  v_role text;
  v_hours int;
  v_keep constant text[] := array['interested', 'meeting_set', 'showing', 'future_potential'];
  v_new text := coalesce(p_new_status, '');
begin
  select l.owner_id into v_owner from public.leads l where l.id = p_lead_id;
  if v_owner is null then
    return false;
  end if;

  select p.role_code into v_role from public.profiles p where p.id = auth.uid();
  if v_owner <> auth.uid() and coalesce(v_role, '') not in ('owner', 'team_lead', 'head_of_sales') then
    raise exception 'not_allowed';
  end if;

  /* فولو / ميتنج / اهتمام مستقبلي بس هما اللي بيفضلوا مع البياع */
  if v_new = any (v_keep) then
    return false;
  end if;

  perform set_config('crm.internal', 'on', true);

  /* الليد بيسيب السحبة: صف السحبة المفتوح بيتقفل هنا، وإلا السحب الجاي
     بيقع على قيد one_open_batch_per_lead */
  update public.batch_leads
     set closed_at = now()
   where lead_id = p_lead_id and closed_at is null;

  /* مردش: يرجع البول جديد، من غير صاحب، وبساعة تبريد */
  if v_new = 'no_answer' then
    update public.lead_state
       set status_code = 'new', updated_at = now()
     where lead_id = p_lead_id;
    /* 0636: ليد لسه مالوش صف حالة مايفضلش من غير صف — النسخة الحية كان فيها الشرط ده
       و104 الأولانية سقطته، فرجعناه */
    if not found then
      insert into public.lead_state (lead_id, status_code, updated_by)
      values (p_lead_id, 'new', auth.uid());
    end if;

    select coalesce(pr.cooling_hours, st.lock_hours, 48) into v_hours
      from public.profiles pr
      left join public.settings st on st.id = 1
     where pr.id = v_owner;

    update public.leads
       set owner_id = null,
           locked_until = null,
           pool_flag = true,
           pool_entered_at = coalesce(pool_entered_at, now()),
           pool_clock_at = now() + make_interval(hours => greatest(0, coalesce(v_hours, 48))),
           updated_at = now()
     where id = p_lead_id;
    perform set_config('crm.internal', 'off', true);
    return true;
  end if;

  update public.leads
     set owner_id = null, locked_until = null, updated_at = now()
   where id = p_lead_id;
  perform set_config('crm.internal', 'off', true);
  return true;
end $fn$;

grant execute on function public.crm_lead_result_routing(uuid, text) to authenticated;
revoke execute on function public.crm_lead_result_routing(uuid, text) from public, anon;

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
  v_attempt bigint;   -- attempts.id is bigint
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
  if v_owner <> v_uid and coalesce(v_role, '') not in ('owner', 'team_lead') then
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

  /* 0637: نفس علامة 64 — من غيرها guard_lead_update بيرفض أي كتابة على leads
     من السيلز، فالحفظ كله كان بيرجع للطريق القديم و«DND» عمره ما اتسجل */
  perform set_config('crm.internal', 'on', true);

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

  perform set_config('crm.internal', 'off', true);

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
end $$;;

grant execute on function public.crm_save_result(uuid, text, timestamptz, text, text, text, text, text, text, text, text, text, timestamptz, boolean, text, uuid, text) to authenticated;
revoke execute on function public.crm_save_result(uuid, text, timestamptz, text, text, text, text, text, text, text, text, text, timestamptz, boolean, text, uuid, text) from public, anon;


commit;
