-- 0596: شيل نتيجة «معاينة / showing» من النظام
-- قبل الحذف: صفر ليدز على showing، وصفر ميتنجز بـ note/kind = showing (اتأكدت من الداتا لايف)
-- 1) routing: الفولو والميتنج بس هما اللي بيفضلوا في بول البياع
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
  if v_owner <> auth.uid() and coalesce(v_role, '') not in ('owner', 'team_lead') then
    raise exception 'not_allowed';
  end if;

  select s.status_code into v_old from lead_state s where s.lead_id = p_lead_id;

  if v_old in ('interested', 'meeting_set')
     and coalesce(p_new_status, '') not in ('interested', 'meeting_set') then
    update leads set owner_id = null where id = p_lead_id;
    return true;
  end if;

  return false;
end $$;

grant execute on function public.crm_lead_result_routing(uuid, text) to authenticated;

-- 2) شيل الحالة من قايمة الحالات (صفر ليدز بتستعملها)
delete from public.lead_status where code = 'showing';
