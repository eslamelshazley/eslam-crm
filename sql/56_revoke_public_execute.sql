-- 56: اقفل EXECUTE عن anon/PUBLIC على كل دوال public، وبعدها امنح authenticated اللي التطبيق محتاجه بس
do $$
declare r record;
begin
  for r in
    select p.oid::regprocedure as sig
      from pg_proc p join pg_namespace n on n.oid = p.pronamespace
     where n.nspname = 'public' and p.prokind = 'f'
  loop
    execute format('revoke all on function %s from public', r.sig);
    execute format('revoke all on function %s from anon', r.sig);
  end loop;
end $$;

do $$
declare r record;
begin
  for r in
    select p.oid::regprocedure as sig
      from pg_proc p join pg_namespace n on n.oid = p.pronamespace
     where n.nspname = 'public' and p.prokind = 'f'
       and p.proname in (
         'close_batch','crm_attendance_punch','crm_attendance_punch_legacy','crm_directory',
         'crm_lead_result_routing','crm_return_to_pool','crm_route_leads','crm_update_my_contact',
         'pull_batch','remind_contact_request',
         'can_view_lead','is_owner','is_team_lead','is_staff','in_my_team','seller_can_work',
         'crm_is_owner','crm_bcast_sender','crm_is_bcast_recipient','my_role','crm_is_boss',
         'crm_scope_ok','can_edit_lead_labels','notif_push_enabled'
       )
  loop
    execute format('grant execute on function %s to authenticated', r.sig);
  end loop;
end $$;
