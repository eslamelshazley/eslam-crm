-- 57: (أ) رجوع الليد للبول من السيلز يعدّي الـ guard، (ب) السيلز يقدر يشيل Do Not Call، (ج) صور CIL للمالك والمسؤولين بس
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
    perform set_config('crm.internal', 'on', true);
    update leads set owner_id = null, locked_until = null where id = p_lead_id;
    perform set_config('crm.internal', 'off', true);
    return true;
  end if;

  return false;
end $$;

drop policy if exists suppression_delete on public.suppression;
create policy suppression_delete on public.suppression for delete to authenticated using (public.is_staff());

drop policy if exists cil_photos_read on storage.objects;
create policy cil_photos_read on storage.objects for select to authenticated
  using (bucket_id = 'cil' and public.can_view_lead(((storage.foldername(name))[1])::uuid));

drop policy if exists cil_photos_write on storage.objects;
create policy cil_photos_write on storage.objects for insert to authenticated
  with check (bucket_id = 'cil' and public.can_view_lead(((storage.foldername(name))[1])::uuid));
