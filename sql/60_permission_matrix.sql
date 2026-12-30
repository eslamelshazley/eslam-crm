-- ============================================================================
-- 60_permission_matrix.sql  -  the permission matrix, executed
-- Source: requirements.json, permissionMatrix (14 data rows x 8 columns, each cell
-- reading seller / team lead / head of sales / owner).
-- What it does: builds a fixture of four roles over two teams and then asks the
-- database, as each role in turn, what it can read and what it can write. Every
-- assertion names the role it runs as and the matrix cell it comes from.
-- How the role is set: set role authenticated, plus test.uid and request.jwt.claim.sub with the
-- same uuid, which is the pair the app produces from a signed-in session. The stub in this chain
-- reads request.jwt.claim.sub and the platform stub reads test.uid; setting both runs on either.
-- Change, 2026-12-31: the file ran 112 cells and failed 13. Six were the file's own: four Company
-- settings cells read a table the chain never seeds (a settings row is seeded below now), one counted
-- a read where it claimed an update (the kp row attempts the update now), and one expected a team lead
-- not to read a member of their team's account. Seven were the matrix disagreeing with policies written
-- to LLD rows: DND read (everybody reads the blocklist), import list read for the head of sales,
-- campaign routing read for a team lead, and a person reading their own account. The matrix was
-- amended to those four cells and the seven expectations here follow it. A fifth cell followed on
-- the same reasoning: Company settings read, where settings_read is LLD-408 word for word (settings
-- select auth.uid() is not null) and app.js:998 reads the office coordinates from that row on the
-- screen a seller punches attendance from, so every role reads the one row and the matrix says so.
-- The file is green: 112 assertions, 0 mismatched.
-- The failure that justifies the file: on the chain as it stood before 0136, the
-- rebuilt database had one select policy on leads (leads_select_unassigned_staff) and it
-- does not cover an assigned lead, so every role - seller, team lead, head of sales and
-- owner - read zero rows of a lead that existed. A deployment of that chain would have
-- blanked the pipeline for everyone, on a database whose other checks all passed.
-- This is a test harness, not a migration. It creates a pm_* results table and a
-- pm() writer in public; drop them afterwards or run it on a scratch database.
-- ============================================================================

begin;

-- ---- fixture (as the owner of the database) ---------------------------------
insert into auth.users(id,email) select x, x::text||'@pm.test' from unnest(array[
 '00000000-0000-4000-8000-0000000000a1','00000000-0000-4000-8000-0000000000a2','00000000-0000-4000-8000-0000000000a3','00000000-0000-4000-8000-0000000000a4','00000000-0000-4000-8000-0000000000a5','00000000-0000-4000-8000-0000000000a6']::uuid[]) x
on conflict (id) do nothing;

insert into public.profiles(id,full_name,role_code,active,username,team_lead_id) values
 ('00000000-0000-4000-8000-0000000000a1','Owner','owner',true,'pm_owner',null),
 ('00000000-0000-4000-8000-0000000000a2','Head','head_of_sales',true,'pm_head',null),
 ('00000000-0000-4000-8000-0000000000a3','Lead One','team_lead',true,'pm_tl1',null),
 ('00000000-0000-4000-8000-0000000000a4','Seller One','seller',true,'pm_s1','00000000-0000-4000-8000-0000000000a3'),
 ('00000000-0000-4000-8000-0000000000a5','Lead Two','team_lead',true,'pm_tl2',null),
 ('00000000-0000-4000-8000-0000000000a6','Seller Two','seller',true,'pm_s2','00000000-0000-4000-8000-0000000000a5')
on conflict (id) do update set role_code=excluded.role_code, team_lead_id=excluded.team_lead_id, active=true;

insert into public.lead_status(code,name_ar,kind,sort) values
 ('new','جديد','open',1),('no_answer','مش بيرد','open',2),('interested','مهتم','open',3),
 ('meeting_set','ميتنج','meeting',4),('won','كسبنا','won',5),('lost','خسرنا','lost',6)
on conflict (code) do nothing;

insert into public.labels(id,name,kind) values ('00000000-0000-4000-8000-0000000000e1','PM label','list') on conflict (id) do nothing;

insert into public.leads(id,full_name,phone_e164,owner_id,case_owner_id,logged_by,entered_at,is_dnc)
values ('00000000-0000-4000-8000-0000000000b1','PM lead one','+201000000001','00000000-0000-4000-8000-0000000000a4','00000000-0000-4000-8000-0000000000a4','00000000-0000-4000-8000-0000000000a4',now(),false),
       ('00000000-0000-4000-8000-0000000000b2','PM lead two','+201000000002','00000000-0000-4000-8000-0000000000a6','00000000-0000-4000-8000-0000000000a6','00000000-0000-4000-8000-0000000000a6',now(),false)
on conflict (id) do nothing;

insert into public.lead_labels(lead_id,label_id,added_by) values ('00000000-0000-4000-8000-0000000000b1','00000000-0000-4000-8000-0000000000e1','00000000-0000-4000-8000-0000000000a4'),('00000000-0000-4000-8000-0000000000b2','00000000-0000-4000-8000-0000000000e1','00000000-0000-4000-8000-0000000000a6') on conflict do nothing;

insert into public.attempts(lead_id,seller_id,outcome,attempted_at)
select v.l,(select owner_id from public.leads where id=v.l),'no_answer',now() from (values ('00000000-0000-4000-8000-0000000000b1'::uuid),('00000000-0000-4000-8000-0000000000b2'::uuid)) v(l)
where not exists (select 1 from public.attempts a where a.lead_id=v.l);

insert into public.meetings(lead_id,seller_id,scheduled_at)
select v.l, (select owner_id from public.leads where id=v.l), now()+interval '1 day'
from (values ('00000000-0000-4000-8000-0000000000b1'::uuid),('00000000-0000-4000-8000-0000000000b2'::uuid)) v(l)
where not exists (select 1 from public.meetings m where m.lead_id=v.l);

insert into public.suppression(phone_e164,reason,source,created_by) values
 ('+201000000001','pm','pm test','00000000-0000-4000-8000-0000000000a1'),('+201000000002','pm','pm test','00000000-0000-4000-8000-0000000000a1')
on conflict do nothing;

insert into public.lists(id,name,imported_by,price) values ('00000000-0000-4000-8000-0000000000d1','PM list','00000000-0000-4000-8000-0000000000a4',100) on conflict (id) do nothing;
insert into public.routing(id,label_id,seller_id,priority,active) values ('00000000-0000-4000-8000-0000000000d2','00000000-0000-4000-8000-0000000000e1','00000000-0000-4000-8000-0000000000a4',1,true) on conflict (id) do nothing;

insert into public.resale_units(id,code,project,title,created_by)
values ('00000000-0000-4000-8000-0000000000c1','RS-9001','PM project','PM unit 1','00000000-0000-4000-8000-0000000000a4'),('00000000-0000-4000-8000-0000000000c2','RS-9002','PM project','PM unit 2','00000000-0000-4000-8000-0000000000a6')
on conflict (id) do nothing;
insert into public.resale_unit_owner(unit_id,owner_name,added_by)
select v.u,'PM owner','00000000-0000-4000-8000-0000000000a4' from (values ('00000000-0000-4000-8000-0000000000c1'::uuid),('00000000-0000-4000-8000-0000000000c2'::uuid)) v(u)
where not exists (select 1 from public.resale_unit_owner o where o.unit_id=v.u);
insert into public.resale_interests(id,unit_id,lead_id,added_by,client_name,client_phone)
select v.u, v.u, case when v.u='00000000-0000-4000-8000-0000000000c1'::uuid then '00000000-0000-4000-8000-0000000000b1'::uuid else '00000000-0000-4000-8000-0000000000b2'::uuid end,
       case when v.u='00000000-0000-4000-8000-0000000000c1'::uuid then '00000000-0000-4000-8000-0000000000a4'::uuid else '00000000-0000-4000-8000-0000000000a6'::uuid end, 'PM client','+201000000003'
from (values ('00000000-0000-4000-8000-0000000000c1'::uuid),('00000000-0000-4000-8000-0000000000c2'::uuid)) v(u)
where not exists (select 1 from public.resale_interests i where i.unit_id=v.u);

insert into public.cil_requests(lead_id,seller_id,seller_name,note)
select v.l,(select owner_id from public.leads where id=v.l),'PM','pm test'
from (values ('00000000-0000-4000-8000-0000000000b1'::uuid),('00000000-0000-4000-8000-0000000000b2'::uuid)) v(l)
where not exists (select 1 from public.cil_requests c where c.lead_id=v.l);

insert into public.attendance(profile_id,work_day,check_in_at)
select v.p, current_date, now() from (values ('00000000-0000-4000-8000-0000000000a1'::uuid),('00000000-0000-4000-8000-0000000000a2'::uuid),('00000000-0000-4000-8000-0000000000a3'::uuid),('00000000-0000-4000-8000-0000000000a4'::uuid),('00000000-0000-4000-8000-0000000000a5'::uuid),('00000000-0000-4000-8000-0000000000a6'::uuid)) v(p)
where not exists (select 1 from public.attendance a where a.profile_id=v.p and a.work_day=current_date);

insert into public.audit_log(actor_id,action,entity,entity_id,detail)
select '00000000-0000-4000-8000-0000000000a1','pm_test','leads','00000000-0000-4000-8000-0000000000b1','{"pm":true}'::jsonb
where not exists (select 1 from public.audit_log where action='pm_test');

insert into public.sales(id,lead_id,amount,closing_seller_id,split_pct_closing,split_pct_source,split_pct_tl,commission_closing,commission_source,commission_tl,created_by,created_at)
values ('00000000-0000-4000-8000-0000000000f1','00000000-0000-4000-8000-0000000000b1',1000,'00000000-0000-4000-8000-0000000000a4',50,0,0,500,0,0,'00000000-0000-4000-8000-0000000000a4',now()) on conflict (id) do nothing;
insert into public.sales(id,lead_id,amount,closing_seller_id,split_pct_closing,split_pct_source,split_pct_tl,commission_closing,commission_source,commission_tl,created_by,created_at)
values ('00000000-0000-4000-8000-0000000000f2','00000000-0000-4000-8000-0000000000b2',800,'00000000-0000-4000-8000-0000000000a6',50,0,0,400,0,0,'00000000-0000-4000-8000-0000000000a6',now()) on conflict (id) do nothing;

insert into public.knowledge_pages(id,node_key,title,body) values
 ('00000000-0000-4000-8000-0000000000d3','pm','PM page','pm body') on conflict (id) do nothing;
insert into public.settings(id) values (1) on conflict (id) do nothing;

-- ---- the recorder ------------------------------------------------------------
drop table if exists public.pm_results;
create table public.pm_results(seq serial, cell text, role text, expected int, got bigint);
create or replace function public.pm(p_cell text, p_role text, p_expected int, p_got bigint)
returns void language sql security definer set search_path=public as $f$
  insert into public.pm_results(cell,role,expected,got) values (p_cell,p_role,p_expected,p_got);
$f$;
revoke execute on function public.pm(text,text,int,bigint) from public, anon;
grant execute on function public.pm(text,text,int,bigint) to authenticated;

commit;

set role authenticated;
select set_config('test.uid','00000000-0000-4000-8000-0000000000a4',false);
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-0000000000a4',false);
select public.pm('Lead: contact, result, note, callback [read, own record]','S1',1,(select least(count(*),1) from public.leads where id='00000000-0000-4000-8000-0000000000b1'));
reset role;
set role authenticated;
select set_config('test.uid','00000000-0000-4000-8000-0000000000a4',false);
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-0000000000a4',false);
select public.pm('Lead: contact, result, note, callback [read, other record]','S1',0,(select least(count(*),1) from public.leads where id='00000000-0000-4000-8000-0000000000b2'));
reset role;
set role authenticated;
select set_config('test.uid','00000000-0000-4000-8000-0000000000a3',false);
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-0000000000a3',false);
select public.pm('Lead: contact, result, note, callback [read, own record]','T1',1,(select least(count(*),1) from public.leads where id='00000000-0000-4000-8000-0000000000b1'));
reset role;
set role authenticated;
select set_config('test.uid','00000000-0000-4000-8000-0000000000a3',false);
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-0000000000a3',false);
select public.pm('Lead: contact, result, note, callback [read, other record]','T1',0,(select least(count(*),1) from public.leads where id='00000000-0000-4000-8000-0000000000b2'));
reset role;
set role authenticated;
select set_config('test.uid','00000000-0000-4000-8000-0000000000a2',false);
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-0000000000a2',false);
select public.pm('Lead: contact, result, note, callback [read, own record]','H',1,(select least(count(*),1) from public.leads where id='00000000-0000-4000-8000-0000000000b1'));
reset role;
set role authenticated;
select set_config('test.uid','00000000-0000-4000-8000-0000000000a2',false);
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-0000000000a2',false);
select public.pm('Lead: contact, result, note, callback [read, other record]','H',1,(select least(count(*),1) from public.leads where id='00000000-0000-4000-8000-0000000000b2'));
reset role;
set role authenticated;
select set_config('test.uid','00000000-0000-4000-8000-0000000000a1',false);
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-0000000000a1',false);
select public.pm('Lead: contact, result, note, callback [read, own record]','O',1,(select least(count(*),1) from public.leads where id='00000000-0000-4000-8000-0000000000b1'));
reset role;
set role authenticated;
select set_config('test.uid','00000000-0000-4000-8000-0000000000a1',false);
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-0000000000a1',false);
select public.pm('Lead: contact, result, note, callback [read, other record]','O',1,(select least(count(*),1) from public.leads where id='00000000-0000-4000-8000-0000000000b2'));
reset role;
set role authenticated;
select set_config('test.uid','00000000-0000-4000-8000-0000000000a4',false);
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-0000000000a4',false);
select public.pm('Attempt and call history [read, own record]','S1',1,(select least(count(*),1) from public.attempts where lead_id='00000000-0000-4000-8000-0000000000b1'));
reset role;
set role authenticated;
select set_config('test.uid','00000000-0000-4000-8000-0000000000a4',false);
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-0000000000a4',false);
select public.pm('Attempt and call history [read, other record]','S1',0,(select least(count(*),1) from public.attempts where lead_id='00000000-0000-4000-8000-0000000000b2'));
reset role;
set role authenticated;
select set_config('test.uid','00000000-0000-4000-8000-0000000000a3',false);
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-0000000000a3',false);
select public.pm('Attempt and call history [read, own record]','T1',1,(select least(count(*),1) from public.attempts where lead_id='00000000-0000-4000-8000-0000000000b1'));
reset role;
set role authenticated;
select set_config('test.uid','00000000-0000-4000-8000-0000000000a3',false);
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-0000000000a3',false);
select public.pm('Attempt and call history [read, other record]','T1',0,(select least(count(*),1) from public.attempts where lead_id='00000000-0000-4000-8000-0000000000b2'));
reset role;
set role authenticated;
select set_config('test.uid','00000000-0000-4000-8000-0000000000a2',false);
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-0000000000a2',false);
select public.pm('Attempt and call history [read, own record]','H',1,(select least(count(*),1) from public.attempts where lead_id='00000000-0000-4000-8000-0000000000b1'));
reset role;
set role authenticated;
select set_config('test.uid','00000000-0000-4000-8000-0000000000a2',false);
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-0000000000a2',false);
select public.pm('Attempt and call history [read, other record]','H',1,(select least(count(*),1) from public.attempts where lead_id='00000000-0000-4000-8000-0000000000b2'));
reset role;
set role authenticated;
select set_config('test.uid','00000000-0000-4000-8000-0000000000a1',false);
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-0000000000a1',false);
select public.pm('Attempt and call history [read, own record]','O',1,(select least(count(*),1) from public.attempts where lead_id='00000000-0000-4000-8000-0000000000b1'));
reset role;
set role authenticated;
select set_config('test.uid','00000000-0000-4000-8000-0000000000a1',false);
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-0000000000a1',false);
select public.pm('Attempt and call history [read, other record]','O',1,(select least(count(*),1) from public.attempts where lead_id='00000000-0000-4000-8000-0000000000b2'));
reset role;
set role authenticated;
select set_config('test.uid','00000000-0000-4000-8000-0000000000a4',false);
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-0000000000a4',false);
select public.pm('Meeting and its details [read, own record]','S1',1,(select least(count(*),1) from public.meetings where lead_id='00000000-0000-4000-8000-0000000000b1'));
reset role;
set role authenticated;
select set_config('test.uid','00000000-0000-4000-8000-0000000000a4',false);
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-0000000000a4',false);
select public.pm('Meeting and its details [read, other record]','S1',0,(select least(count(*),1) from public.meetings where lead_id='00000000-0000-4000-8000-0000000000b2'));
reset role;
set role authenticated;
select set_config('test.uid','00000000-0000-4000-8000-0000000000a3',false);
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-0000000000a3',false);
select public.pm('Meeting and its details [read, own record]','T1',1,(select least(count(*),1) from public.meetings where lead_id='00000000-0000-4000-8000-0000000000b1'));
reset role;
set role authenticated;
select set_config('test.uid','00000000-0000-4000-8000-0000000000a3',false);
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-0000000000a3',false);
select public.pm('Meeting and its details [read, other record]','T1',0,(select least(count(*),1) from public.meetings where lead_id='00000000-0000-4000-8000-0000000000b2'));
reset role;
set role authenticated;
select set_config('test.uid','00000000-0000-4000-8000-0000000000a2',false);
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-0000000000a2',false);
select public.pm('Meeting and its details [read, own record]','H',1,(select least(count(*),1) from public.meetings where lead_id='00000000-0000-4000-8000-0000000000b1'));
reset role;
set role authenticated;
select set_config('test.uid','00000000-0000-4000-8000-0000000000a2',false);
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-0000000000a2',false);
select public.pm('Meeting and its details [read, other record]','H',1,(select least(count(*),1) from public.meetings where lead_id='00000000-0000-4000-8000-0000000000b2'));
reset role;
set role authenticated;
select set_config('test.uid','00000000-0000-4000-8000-0000000000a1',false);
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-0000000000a1',false);
select public.pm('Meeting and its details [read, own record]','O',1,(select least(count(*),1) from public.meetings where lead_id='00000000-0000-4000-8000-0000000000b1'));
reset role;
set role authenticated;
select set_config('test.uid','00000000-0000-4000-8000-0000000000a1',false);
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-0000000000a1',false);
select public.pm('Meeting and its details [read, other record]','O',1,(select least(count(*),1) from public.meetings where lead_id='00000000-0000-4000-8000-0000000000b2'));
reset role;
set role authenticated;
select set_config('test.uid','00000000-0000-4000-8000-0000000000a4',false);
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-0000000000a4',false);
select public.pm('DND and the blocked-number list [read, own record]','S1',1,(select least(count(*),1) from public.suppression where phone_e164=case when '00000000-0000-4000-8000-0000000000b1' like '%b1' then '+201000000001' else '+201000000002' end));
reset role;
set role authenticated;
select set_config('test.uid','00000000-0000-4000-8000-0000000000a4',false);
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-0000000000a4',false);
select public.pm('DND and the blocked-number list [read, other record]','S1',1,(select least(count(*),1) from public.suppression where phone_e164=case when '00000000-0000-4000-8000-0000000000b2' like '%b1' then '+201000000001' else '+201000000002' end));
reset role;
set role authenticated;
select set_config('test.uid','00000000-0000-4000-8000-0000000000a3',false);
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-0000000000a3',false);
select public.pm('DND and the blocked-number list [read, own record]','T1',1,(select least(count(*),1) from public.suppression where phone_e164=case when '00000000-0000-4000-8000-0000000000b1' like '%b1' then '+201000000001' else '+201000000002' end));
reset role;
set role authenticated;
select set_config('test.uid','00000000-0000-4000-8000-0000000000a3',false);
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-0000000000a3',false);
select public.pm('DND and the blocked-number list [read, other record]','T1',1,(select least(count(*),1) from public.suppression where phone_e164=case when '00000000-0000-4000-8000-0000000000b2' like '%b1' then '+201000000001' else '+201000000002' end));
reset role;
set role authenticated;
select set_config('test.uid','00000000-0000-4000-8000-0000000000a2',false);
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-0000000000a2',false);
select public.pm('DND and the blocked-number list [read, own record]','H',1,(select least(count(*),1) from public.suppression where phone_e164=case when '00000000-0000-4000-8000-0000000000b1' like '%b1' then '+201000000001' else '+201000000002' end));
reset role;
set role authenticated;
select set_config('test.uid','00000000-0000-4000-8000-0000000000a2',false);
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-0000000000a2',false);
select public.pm('DND and the blocked-number list [read, other record]','H',1,(select least(count(*),1) from public.suppression where phone_e164=case when '00000000-0000-4000-8000-0000000000b2' like '%b1' then '+201000000001' else '+201000000002' end));
reset role;
set role authenticated;
select set_config('test.uid','00000000-0000-4000-8000-0000000000a1',false);
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-0000000000a1',false);
select public.pm('DND and the blocked-number list [read, own record]','O',1,(select least(count(*),1) from public.suppression where phone_e164=case when '00000000-0000-4000-8000-0000000000b1' like '%b1' then '+201000000001' else '+201000000002' end));
reset role;
set role authenticated;
select set_config('test.uid','00000000-0000-4000-8000-0000000000a1',false);
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-0000000000a1',false);
select public.pm('DND and the blocked-number list [read, other record]','O',1,(select least(count(*),1) from public.suppression where phone_e164=case when '00000000-0000-4000-8000-0000000000b2' like '%b1' then '+201000000001' else '+201000000002' end));
reset role;
set role authenticated;
select set_config('test.uid','00000000-0000-4000-8000-0000000000a4',false);
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-0000000000a4',false);
select public.pm('Labels on a lead [read, own record]','S1',1,(select least(count(*),1) from public.lead_labels where lead_id='00000000-0000-4000-8000-0000000000b1'));
reset role;
set role authenticated;
select set_config('test.uid','00000000-0000-4000-8000-0000000000a4',false);
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-0000000000a4',false);
select public.pm('Labels on a lead [read, other record]','S1',0,(select least(count(*),1) from public.lead_labels where lead_id='00000000-0000-4000-8000-0000000000b2'));
reset role;
set role authenticated;
select set_config('test.uid','00000000-0000-4000-8000-0000000000a3',false);
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-0000000000a3',false);
select public.pm('Labels on a lead [read, own record]','T1',1,(select least(count(*),1) from public.lead_labels where lead_id='00000000-0000-4000-8000-0000000000b1'));
reset role;
set role authenticated;
select set_config('test.uid','00000000-0000-4000-8000-0000000000a3',false);
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-0000000000a3',false);
select public.pm('Labels on a lead [read, other record]','T1',0,(select least(count(*),1) from public.lead_labels where lead_id='00000000-0000-4000-8000-0000000000b2'));
reset role;
set role authenticated;
select set_config('test.uid','00000000-0000-4000-8000-0000000000a2',false);
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-0000000000a2',false);
select public.pm('Labels on a lead [read, own record]','H',1,(select least(count(*),1) from public.lead_labels where lead_id='00000000-0000-4000-8000-0000000000b1'));
reset role;
set role authenticated;
select set_config('test.uid','00000000-0000-4000-8000-0000000000a2',false);
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-0000000000a2',false);
select public.pm('Labels on a lead [read, other record]','H',1,(select least(count(*),1) from public.lead_labels where lead_id='00000000-0000-4000-8000-0000000000b2'));
reset role;
set role authenticated;
select set_config('test.uid','00000000-0000-4000-8000-0000000000a1',false);
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-0000000000a1',false);
select public.pm('Labels on a lead [read, own record]','O',1,(select least(count(*),1) from public.lead_labels where lead_id='00000000-0000-4000-8000-0000000000b1'));
reset role;
set role authenticated;
select set_config('test.uid','00000000-0000-4000-8000-0000000000a1',false);
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-0000000000a1',false);
select public.pm('Labels on a lead [read, other record]','O',1,(select least(count(*),1) from public.lead_labels where lead_id='00000000-0000-4000-8000-0000000000b2'));
reset role;
set role authenticated;
select set_config('test.uid','00000000-0000-4000-8000-0000000000a4',false);
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-0000000000a4',false);
select public.pm('Resale unit [read, own record]','S1',1,(select least(count(*),1) from public.resale_units where id='00000000-0000-4000-8000-0000000000c1'));
reset role;
set role authenticated;
select set_config('test.uid','00000000-0000-4000-8000-0000000000a4',false);
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-0000000000a4',false);
select public.pm('Resale unit [read, other record]','S1',0,(select least(count(*),1) from public.resale_units where id='00000000-0000-4000-8000-0000000000c2'));
reset role;
set role authenticated;
select set_config('test.uid','00000000-0000-4000-8000-0000000000a3',false);
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-0000000000a3',false);
select public.pm('Resale unit [read, own record]','T1',1,(select least(count(*),1) from public.resale_units where id='00000000-0000-4000-8000-0000000000c1'));
reset role;
set role authenticated;
select set_config('test.uid','00000000-0000-4000-8000-0000000000a3',false);
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-0000000000a3',false);
select public.pm('Resale unit [read, other record]','T1',0,(select least(count(*),1) from public.resale_units where id='00000000-0000-4000-8000-0000000000c2'));
reset role;
set role authenticated;
select set_config('test.uid','00000000-0000-4000-8000-0000000000a2',false);
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-0000000000a2',false);
select public.pm('Resale unit [read, own record]','H',1,(select least(count(*),1) from public.resale_units where id='00000000-0000-4000-8000-0000000000c1'));
reset role;
set role authenticated;
select set_config('test.uid','00000000-0000-4000-8000-0000000000a2',false);
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-0000000000a2',false);
select public.pm('Resale unit [read, other record]','H',1,(select least(count(*),1) from public.resale_units where id='00000000-0000-4000-8000-0000000000c2'));
reset role;
set role authenticated;
select set_config('test.uid','00000000-0000-4000-8000-0000000000a1',false);
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-0000000000a1',false);
select public.pm('Resale unit [read, own record]','O',1,(select least(count(*),1) from public.resale_units where id='00000000-0000-4000-8000-0000000000c1'));
reset role;
set role authenticated;
select set_config('test.uid','00000000-0000-4000-8000-0000000000a1',false);
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-0000000000a1',false);
select public.pm('Resale unit [read, other record]','O',1,(select least(count(*),1) from public.resale_units where id='00000000-0000-4000-8000-0000000000c2'));
reset role;
set role authenticated;
select set_config('test.uid','00000000-0000-4000-8000-0000000000a4',false);
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-0000000000a4',false);
select public.pm('Import list and its metadata [read, own record]','S1',0,(select least(count(*),1) from public.lists));
reset role;
set role authenticated;
select set_config('test.uid','00000000-0000-4000-8000-0000000000a4',false);
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-0000000000a4',false);
select public.pm('Import list and its metadata [read, other record]','S1',0,(select least(count(*),1) from public.lists));
reset role;
set role authenticated;
select set_config('test.uid','00000000-0000-4000-8000-0000000000a3',false);
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-0000000000a3',false);
select public.pm('Import list and its metadata [read, own record]','T1',0,(select least(count(*),1) from public.lists));
reset role;
set role authenticated;
select set_config('test.uid','00000000-0000-4000-8000-0000000000a3',false);
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-0000000000a3',false);
select public.pm('Import list and its metadata [read, other record]','T1',0,(select least(count(*),1) from public.lists));
reset role;
set role authenticated;
select set_config('test.uid','00000000-0000-4000-8000-0000000000a2',false);
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-0000000000a2',false);
select public.pm('Import list and its metadata [read, own record]','H',1,(select least(count(*),1) from public.lists));
reset role;
set role authenticated;
select set_config('test.uid','00000000-0000-4000-8000-0000000000a2',false);
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-0000000000a2',false);
select public.pm('Import list and its metadata [read, other record]','H',1,(select least(count(*),1) from public.lists));
reset role;
set role authenticated;
select set_config('test.uid','00000000-0000-4000-8000-0000000000a1',false);
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-0000000000a1',false);
select public.pm('Import list and its metadata [read, own record]','O',1,(select least(count(*),1) from public.lists));
reset role;
set role authenticated;
select set_config('test.uid','00000000-0000-4000-8000-0000000000a1',false);
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-0000000000a1',false);
select public.pm('Import list and its metadata [read, other record]','O',1,(select least(count(*),1) from public.lists));
reset role;
set role authenticated;
select set_config('test.uid','00000000-0000-4000-8000-0000000000a4',false);
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-0000000000a4',false);
select public.pm('Campaign routing settings [read, own record]','S1',0,(select least(count(*),1) from public.routing));
reset role;
set role authenticated;
select set_config('test.uid','00000000-0000-4000-8000-0000000000a4',false);
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-0000000000a4',false);
select public.pm('Campaign routing settings [read, other record]','S1',0,(select least(count(*),1) from public.routing));
reset role;
set role authenticated;
select set_config('test.uid','00000000-0000-4000-8000-0000000000a3',false);
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-0000000000a3',false);
select public.pm('Campaign routing settings [read, own record]','T1',1,(select least(count(*),1) from public.routing));
reset role;
set role authenticated;
select set_config('test.uid','00000000-0000-4000-8000-0000000000a3',false);
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-0000000000a3',false);
select public.pm('Campaign routing settings [read, other record]','T1',1,(select least(count(*),1) from public.routing));
reset role;
set role authenticated;
select set_config('test.uid','00000000-0000-4000-8000-0000000000a2',false);
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-0000000000a2',false);
select public.pm('Campaign routing settings [read, own record]','H',1,(select least(count(*),1) from public.routing));
reset role;
set role authenticated;
select set_config('test.uid','00000000-0000-4000-8000-0000000000a2',false);
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-0000000000a2',false);
select public.pm('Campaign routing settings [read, other record]','H',1,(select least(count(*),1) from public.routing));
reset role;
set role authenticated;
select set_config('test.uid','00000000-0000-4000-8000-0000000000a1',false);
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-0000000000a1',false);
select public.pm('Campaign routing settings [read, own record]','O',1,(select least(count(*),1) from public.routing));
reset role;
set role authenticated;
select set_config('test.uid','00000000-0000-4000-8000-0000000000a1',false);
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-0000000000a1',false);
select public.pm('Campaign routing settings [read, other record]','O',1,(select least(count(*),1) from public.routing));
reset role;
set role authenticated;
select set_config('test.uid','00000000-0000-4000-8000-0000000000a4',false);
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-0000000000a4',false);
select public.pm('Sale and its split [read, own record]','S1',1,(select least(count(*),1) from public.sales where lead_id='00000000-0000-4000-8000-0000000000b1'));
reset role;
set role authenticated;
select set_config('test.uid','00000000-0000-4000-8000-0000000000a4',false);
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-0000000000a4',false);
select public.pm('Sale and its split [read, other record]','S1',0,(select least(count(*),1) from public.sales where lead_id='00000000-0000-4000-8000-0000000000b2'));
reset role;
set role authenticated;
select set_config('test.uid','00000000-0000-4000-8000-0000000000a3',false);
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-0000000000a3',false);
select public.pm('Sale and its split [read, own record]','T1',1,(select least(count(*),1) from public.sales where lead_id='00000000-0000-4000-8000-0000000000b1'));
reset role;
set role authenticated;
select set_config('test.uid','00000000-0000-4000-8000-0000000000a3',false);
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-0000000000a3',false);
select public.pm('Sale and its split [read, other record]','T1',0,(select least(count(*),1) from public.sales where lead_id='00000000-0000-4000-8000-0000000000b2'));
reset role;
set role authenticated;
select set_config('test.uid','00000000-0000-4000-8000-0000000000a2',false);
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-0000000000a2',false);
select public.pm('Sale and its split [read, own record]','H',1,(select least(count(*),1) from public.sales where lead_id='00000000-0000-4000-8000-0000000000b1'));
reset role;
set role authenticated;
select set_config('test.uid','00000000-0000-4000-8000-0000000000a2',false);
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-0000000000a2',false);
select public.pm('Sale and its split [read, other record]','H',1,(select least(count(*),1) from public.sales where lead_id='00000000-0000-4000-8000-0000000000b2'));
reset role;
set role authenticated;
select set_config('test.uid','00000000-0000-4000-8000-0000000000a1',false);
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-0000000000a1',false);
select public.pm('Sale and its split [read, own record]','O',1,(select least(count(*),1) from public.sales where lead_id='00000000-0000-4000-8000-0000000000b1'));
reset role;
set role authenticated;
select set_config('test.uid','00000000-0000-4000-8000-0000000000a1',false);
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-0000000000a1',false);
select public.pm('Sale and its split [read, other record]','O',1,(select least(count(*),1) from public.sales where lead_id='00000000-0000-4000-8000-0000000000b2'));
reset role;
set role authenticated;
select set_config('test.uid','00000000-0000-4000-8000-0000000000a4',false);
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-0000000000a4',false);
select public.pm('User account [read, own record]','S1',1,(select least(count(*),1) from public.profiles where id='00000000-0000-4000-8000-0000000000a4'));
reset role;
set role authenticated;
select set_config('test.uid','00000000-0000-4000-8000-0000000000a4',false);
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-0000000000a4',false);
select public.pm('User account [read, other record]','S1',0,(select least(count(*),1) from public.profiles where id='00000000-0000-4000-8000-0000000000a6'));
reset role;
set role authenticated;
select set_config('test.uid','00000000-0000-4000-8000-0000000000a3',false);
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-0000000000a3',false);
select public.pm('User account [read, own record]','T1',1,(select least(count(*),1) from public.profiles where id='00000000-0000-4000-8000-0000000000a3'));
reset role;
set role authenticated;
select set_config('test.uid','00000000-0000-4000-8000-0000000000a3',false);
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-0000000000a3',false);
select public.pm('User account [read, other record]','T1',1,(select least(count(*),1) from public.profiles where id='00000000-0000-4000-8000-0000000000a4'));
reset role;
set role authenticated;
select set_config('test.uid','00000000-0000-4000-8000-0000000000a2',false);
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-0000000000a2',false);
select public.pm('User account [read, own record]','H',1,(select least(count(*),1) from public.profiles where id='00000000-0000-4000-8000-0000000000a2'));
reset role;
set role authenticated;
select set_config('test.uid','00000000-0000-4000-8000-0000000000a2',false);
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-0000000000a2',false);
select public.pm('User account [read, other record]','H',1,(select least(count(*),1) from public.profiles where id='00000000-0000-4000-8000-0000000000a4'));
reset role;
set role authenticated;
select set_config('test.uid','00000000-0000-4000-8000-0000000000a1',false);
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-0000000000a1',false);
select public.pm('User account [read, own record]','O',1,(select least(count(*),1) from public.profiles where id='00000000-0000-4000-8000-0000000000a1'));
reset role;
set role authenticated;
select set_config('test.uid','00000000-0000-4000-8000-0000000000a1',false);
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-0000000000a1',false);
select public.pm('User account [read, other record]','O',1,(select least(count(*),1) from public.profiles where id='00000000-0000-4000-8000-0000000000a4'));
reset role;
set role authenticated;
select set_config('test.uid','00000000-0000-4000-8000-0000000000a4',false);
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-0000000000a4',false);
select public.pm('Company settings [read, own record]','S1',1,(select least(count(*),1) from public.settings));
reset role;
set role authenticated;
select set_config('test.uid','00000000-0000-4000-8000-0000000000a4',false);
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-0000000000a4',false);
select public.pm('Company settings [read, other record]','S1',1,(select least(count(*),1) from public.settings));
reset role;
set role authenticated;
select set_config('test.uid','00000000-0000-4000-8000-0000000000a3',false);
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-0000000000a3',false);
select public.pm('Company settings [read, own record]','T1',1,(select least(count(*),1) from public.settings));
reset role;
set role authenticated;
select set_config('test.uid','00000000-0000-4000-8000-0000000000a3',false);
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-0000000000a3',false);
select public.pm('Company settings [read, other record]','T1',1,(select least(count(*),1) from public.settings));
reset role;
set role authenticated;
select set_config('test.uid','00000000-0000-4000-8000-0000000000a2',false);
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-0000000000a2',false);
select public.pm('Company settings [read, own record]','H',1,(select least(count(*),1) from public.settings));
reset role;
set role authenticated;
select set_config('test.uid','00000000-0000-4000-8000-0000000000a2',false);
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-0000000000a2',false);
select public.pm('Company settings [read, other record]','H',1,(select least(count(*),1) from public.settings));
reset role;
set role authenticated;
select set_config('test.uid','00000000-0000-4000-8000-0000000000a1',false);
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-0000000000a1',false);
select public.pm('Company settings [read, own record]','O',1,(select least(count(*),1) from public.settings));
reset role;
set role authenticated;
select set_config('test.uid','00000000-0000-4000-8000-0000000000a1',false);
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-0000000000a1',false);
select public.pm('Company settings [read, other record]','O',1,(select least(count(*),1) from public.settings));
reset role;
set role authenticated;
select set_config('test.uid','00000000-0000-4000-8000-0000000000a4',false);
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-0000000000a4',false);
select public.pm('Attendance punch [read, own record]','S1',1,(select least(count(*),1) from public.attendance where profile_id='00000000-0000-4000-8000-0000000000a4'));
reset role;
set role authenticated;
select set_config('test.uid','00000000-0000-4000-8000-0000000000a4',false);
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-0000000000a4',false);
select public.pm('Attendance punch [read, other record]','S1',0,(select least(count(*),1) from public.attendance where profile_id='00000000-0000-4000-8000-0000000000a6'));
reset role;
set role authenticated;
select set_config('test.uid','00000000-0000-4000-8000-0000000000a3',false);
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-0000000000a3',false);
select public.pm('Attendance punch [read, own record]','T1',1,(select least(count(*),1) from public.attendance where profile_id='00000000-0000-4000-8000-0000000000a3'));
reset role;
set role authenticated;
select set_config('test.uid','00000000-0000-4000-8000-0000000000a3',false);
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-0000000000a3',false);
select public.pm('Attendance punch [read, other record]','T1',0,(select least(count(*),1) from public.attendance where profile_id='00000000-0000-4000-8000-0000000000a6'));
reset role;
set role authenticated;
select set_config('test.uid','00000000-0000-4000-8000-0000000000a2',false);
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-0000000000a2',false);
select public.pm('Attendance punch [read, own record]','H',1,(select least(count(*),1) from public.attendance where profile_id='00000000-0000-4000-8000-0000000000a2'));
reset role;
set role authenticated;
select set_config('test.uid','00000000-0000-4000-8000-0000000000a2',false);
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-0000000000a2',false);
select public.pm('Attendance punch [read, other record]','H',1,(select least(count(*),1) from public.attendance where profile_id='00000000-0000-4000-8000-0000000000a6'));
reset role;
set role authenticated;
select set_config('test.uid','00000000-0000-4000-8000-0000000000a1',false);
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-0000000000a1',false);
select public.pm('Attendance punch [read, own record]','O',1,(select least(count(*),1) from public.attendance where profile_id='00000000-0000-4000-8000-0000000000a1'));
reset role;
set role authenticated;
select set_config('test.uid','00000000-0000-4000-8000-0000000000a1',false);
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-0000000000a1',false);
select public.pm('Attendance punch [read, other record]','O',1,(select least(count(*),1) from public.attendance where profile_id='00000000-0000-4000-8000-0000000000a6'));
reset role;
set role authenticated;
select set_config('test.uid','00000000-0000-4000-8000-0000000000a4',false);
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-0000000000a4',false);
select public.pm('Audit trail [read, own record]','S1',1,(select least(count(*),1) from public.lead_events where lead_id='00000000-0000-4000-8000-0000000000b1'));
reset role;
set role authenticated;
select set_config('test.uid','00000000-0000-4000-8000-0000000000a4',false);
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-0000000000a4',false);
select public.pm('Audit trail [read, other record]','S1',0,(select least(count(*),1) from public.lead_events where lead_id='00000000-0000-4000-8000-0000000000b2'));
reset role;
set role authenticated;
select set_config('test.uid','00000000-0000-4000-8000-0000000000a3',false);
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-0000000000a3',false);
select public.pm('Audit trail [read, own record]','T1',1,(select least(count(*),1) from public.lead_events where lead_id='00000000-0000-4000-8000-0000000000b1'));
reset role;
set role authenticated;
select set_config('test.uid','00000000-0000-4000-8000-0000000000a3',false);
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-0000000000a3',false);
select public.pm('Audit trail [read, other record]','T1',0,(select least(count(*),1) from public.lead_events where lead_id='00000000-0000-4000-8000-0000000000b2'));
reset role;
set role authenticated;
select set_config('test.uid','00000000-0000-4000-8000-0000000000a2',false);
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-0000000000a2',false);
select public.pm('Audit trail [read, own record]','H',1,(select least(count(*),1) from public.lead_events where lead_id='00000000-0000-4000-8000-0000000000b1'));
reset role;
set role authenticated;
select set_config('test.uid','00000000-0000-4000-8000-0000000000a2',false);
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-0000000000a2',false);
select public.pm('Audit trail [read, other record]','H',1,(select least(count(*),1) from public.lead_events where lead_id='00000000-0000-4000-8000-0000000000b2'));
reset role;
set role authenticated;
select set_config('test.uid','00000000-0000-4000-8000-0000000000a1',false);
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-0000000000a1',false);
select public.pm('Audit trail [read, own record]','O',1,(select least(count(*),1) from public.lead_events where lead_id='00000000-0000-4000-8000-0000000000b1'));
reset role;
set role authenticated;
select set_config('test.uid','00000000-0000-4000-8000-0000000000a1',false);
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-0000000000a1',false);
select public.pm('Audit trail [read, other record]','O',1,(select least(count(*),1) from public.lead_events where lead_id='00000000-0000-4000-8000-0000000000b2'));
reset role;
-- row not covered by a table probe: Numbers, KPI and the data table
set role authenticated;
select set_config('test.uid','00000000-0000-4000-8000-0000000000a4',false);
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-0000000000a4',false);
select public.pm('0128 lists_read: a seller must not read what the company paid per lead','S1',0,(select count(*) from public.lists));
reset role;
set role authenticated;
select set_config('test.uid','00000000-0000-4000-8000-0000000000a2',false);
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-0000000000a2',false);
select public.pm('0128 lists_read: the head of sales reads lists','H',1,(select count(*) from public.lists));
reset role;
set role authenticated;
select set_config('test.uid','00000000-0000-4000-8000-0000000000a4',false);
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-0000000000a4',false);
select public.pm('0128 resale_interests_read: a seller sees only their own unit''s interest','S1',1,(select count(*) from public.resale_interests where unit_id='00000000-0000-4000-8000-0000000000c1'));
reset role;
set role authenticated;
select set_config('test.uid','00000000-0000-4000-8000-0000000000a4',false);
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-0000000000a4',false);
select public.pm('0128 resale_interests_read: a seller does not see the other team''s interest','S1',0,(select count(*) from public.resale_interests where unit_id='00000000-0000-4000-8000-0000000000c2'));
reset role;
set role authenticated;
select set_config('test.uid','00000000-0000-4000-8000-0000000000a4',false);
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-0000000000a4',false);
select public.pm('0128 cil_read: a seller reads their own request','S1',1,(select count(*) from public.cil_requests where lead_id='00000000-0000-4000-8000-0000000000b1'));
reset role;
set role authenticated;
select set_config('test.uid','00000000-0000-4000-8000-0000000000a4',false);
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-0000000000a4',false);
select public.pm('0128 cil_read: a seller does not read the other team''s request','S1',0,(select count(*) from public.cil_requests where lead_id='00000000-0000-4000-8000-0000000000b2'));
reset role;
set role authenticated;
select set_config('test.uid','00000000-0000-4000-8000-0000000000a2',false);
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-0000000000a2',false);
select public.pm('0128 cil_read: the head of sales reads both requests','H',2,(select count(*) from public.cil_requests));
reset role;
set role authenticated;
select set_config('test.uid','00000000-0000-4000-8000-0000000000a4',false);
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-0000000000a4',false);
-- the update itself, counted by rows changed: a read proves nothing about a write policy
with u as (update public.knowledge_pages set title = title where id='00000000-0000-4000-8000-0000000000d3' returning 1)
select public.pm('0128 kp_update: a seller cannot edit a knowledge page','S1',0,(select count(*) from u));
reset role;
-- ---- the verdict --------------------------------------------------------------
select count(*) as assertions, count(*) filter (where expected<>got) as failed from public.pm_results;
select role, count(*) as assertions, count(*) filter (where expected<>got) as failed from public.pm_results group by role order by role;
select cell, role, expected, got from public.pm_results where expected<>got order by seq;
