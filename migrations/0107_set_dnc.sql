-- ============================================================================
-- 0107_set_dnc.sql
-- Applied: 2026-12-30
-- Status: live
-- What it does: DND saves on its own through crm_set_dnc, without touching status or ownership, so a save that worked no longer comes back lead_not_found.
-- Source file: 107_set_dnc-b1de0493.sql (md5 323e4ad667ff587c18244bc5ff0dc6e9)
-- Committed verbatim below this header; only this block was added.
-- ============================================================================

-- ============================================================================
-- 107_set_dnc.sql
-- 0638: «DND» لوحده، من غير حفظة كاملة.
--
-- ليه: الشاشة كانت بتحفظ «DND» على طول عبر crm_save_result كاملة. والحفظة
-- الكاملة بتعيد التوجيه، فليد حالته «جديد» كان بيتشال من إيد السيلز لمجرد إن
-- السيلز علّم DND، وبعدها «سجّل» بيرجع lead_not_found ورسالة فشل على حفظة
-- نجحت (S-LEAD-14.R1 كان بينفّذ الحفظ الفوري، بس الحفظة كانت بتعمل أكتر من كده).
--
-- الدالة دي بتكتب العلم والسبب على leads بس، بنفس كتلة crm_save_result،
-- وبتشيل الليد من قائمة المنع لما العلم يتشال. مفيش توجيه، مفيش محاولة،
-- ومفيش لمس للملكية.
-- ============================================================================

begin;

create or replace function public.crm_set_dnc(p_lead_id uuid, p_dnc boolean, p_reason text default null)
returns jsonb
language plpgsql
security definer
set search_path = public
as $fn$
declare
  v_uid uuid := auth.uid();
  v_owner uuid;
  v_role text;
  v_phone text;
begin
  if v_uid is null then
    raise exception 'not_authenticated';
  end if;

  select l.owner_id, l.phone_e164 into v_owner, v_phone from public.leads l where l.id = p_lead_id;
  if v_owner is null then
    raise exception 'lead_not_found';
  end if;

  select p.role_code into v_role from public.profiles p where p.id = v_uid;
  if v_owner <> v_uid and coalesce(v_role, '') not in ('owner', 'team_lead', 'head_of_sales') then
    raise exception 'not_allowed';
  end if;

  perform set_config('crm.internal', 'on', true);

  if coalesce(p_dnc, false) then
    update public.leads
       set is_dnc = true,
           dnc_reason = coalesce(p_reason, 'DND'),
           updated_at = now()
     where id = p_lead_id;
  else
    update public.leads
       set is_dnc = false,
           dnc_reason = null,
           updated_at = now()
     where id = p_lead_id and is_dnc;
    if v_phone is not null then
      delete from public.suppression where phone_e164 = v_phone and source = 'lead';
    end if;
  end if;

  perform set_config('crm.internal', 'off', true);

  return jsonb_build_object('ok', true, 'is_dnc', coalesce(p_dnc, false));
end $fn$;

grant execute on function public.crm_set_dnc(uuid, boolean, text) to authenticated;
revoke execute on function public.crm_set_dnc(uuid, boolean, text) from public, anon;

commit;
