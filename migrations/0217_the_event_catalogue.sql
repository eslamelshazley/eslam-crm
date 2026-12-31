-- ============================================================================
-- 0217_the_event_catalogue.sql
-- Status: applied on live, 2026-12-31.
-- What it does: seeds notification_events, the table each role's switch list is a filter
-- over (LLD-950) and the one every notice is written against. It was empty: no migration
-- inserted a row, so a rebuilt database had no event list, settings.notification_defaults
-- stayed '{}' and the notification settings screen had nothing to paint.
-- Every row below is a code the code already writes, with the LLD row that names the writer.
-- No event is invented to fill the table:
--   lead_new, lead_moved          LLD-946  trg_notif_lead (sql/54, 0134:135, 0134:139)
--   broadcast                     LLD-947  notif_write from the broadcast sender (0133:454, 0119:789)
--   label_change                  LLD-947  notif_write from the label trigger (0133:479)
--   request_waiting               LLD-947  notif_write when a request arrives (0133:494)
--   request_reply                 LLD-947  notif_write when a request is decided (0133:496, 0172:86)
--   meeting_soon                  LLD-947  named by the design ("a meeting soon") and written
--                                          by nothing yet: no function raises it. The code string
--                                          is this file's (the design names the notice, not the
--                                          token) and the row is here so the seller's switch list
--                                          is the eight events LLD-1114 counts.
--   lead_released                 LLD-443  crm_release_lead (0165:366)
--   ops_fault                     LLD-689  crm_fault at severity 'fault' (0119:2958, 0188:466)
--   ops_summary                   LLD-680  crm_ops_summary_daily (0195)
-- The audiences column is who the code actually writes to, not a guess:
--   the lead events go to the lead's owner; broadcast, the two request events and meeting_soon
--   can reach any role; ops_fault and ops_summary are inserted for role_code in
--   ('owner','head_of_sales') only. That gives a seller and a team lead eight events, the head
--   of sales and the owner ten, which is the count LLD-1114 names.
-- priority and needs_action are the two the design leaves to the owner (LLD-953). They are
-- seeded at 'normal' except the two that wait on a person - a request waiting on a decision and
-- a fault waiting on review - and the owner can change all three columns from the settings log.
-- settings.notification_defaults is filled from the same catalogue: every event, every role it
-- names, switched on. Only where the column is still empty, so an owner's own defaults survive.
-- Closes: LLD-395/396's table finally has rows, and the data half of LLD-281 alongside 0213.
-- Design references: LLD-950, LLD-953, LLD-1114, S-NOTIF-01.R1, S-NOTIF-03.R1, S-NOTIF-03.R3
-- Dependencies: 0191 (the table), 0199 (the settings row), 0213 (the design column)
-- Behaviour changes to check before deploy: the settings screen gains its list. No notice is
-- sent by this file; it only fills the catalogue the switches read.
-- Reverse:
--   delete from public.notification_events
--    where event in ('lead_new','lead_moved','broadcast','label_change','request_waiting',
--                    'request_reply','meeting_soon','lead_released','ops_fault','ops_summary');
--   update public.settings set notification_defaults = '{}'::jsonb where id = 1;
-- Selects that would block it: none - the insert is guarded on the primary key.
--   select count(*) from public.notification_events;   -- 0 before this file
-- ============================================================================

begin;

insert into public.notification_events (event, title_ar, audiences, priority, needs_action, active) values
  ('lead_new',        'ليد جديد نزل عليك',        array['seller','team_lead'],                              'normal', false, true),
  ('lead_moved',      'ليد اتسحب منك',            array['seller','team_lead'],                              'normal', false, true),
  ('broadcast',       'رسالة جماعية',             array['seller','team_lead','head_of_sales','owner'],      'normal', false, true),
  ('label_change',    'تغيير ليبل على ليد',       array['seller','team_lead'],                              'normal', false, true),
  ('request_waiting', 'ريكوست مستني قرارك',       array['seller','team_lead','head_of_sales','owner'],      'normal', true,  true),
  ('request_reply',   'رد على ريكوست',            array['seller','team_lead','head_of_sales','owner'],      'normal', false, true),
  ('meeting_soon',    'ميعاد قريب',               array['seller','team_lead'],                              'normal', false, true),
  ('lead_released',   'ليد رجع للبول',            array['seller','team_lead'],                              'normal', false, true),
  ('ops_fault',       'خطأ محتاج مراجعة',         array['owner','head_of_sales'],                           'normal', true,  true),
  ('ops_summary',     'ملخص أخطاء امبارح',        array['owner','head_of_sales'],                           'normal', false, true)
on conflict (event) do nothing;

-- the defaults the switch list reads, from the catalogue's own audiences
update public.settings s
   set notification_defaults = (
     select jsonb_object_agg(e.event,
              (select jsonb_object_agg(r.role, true)
                 from unnest(e.audiences) as r(role)))
       from public.notification_events e
      where e.active)
 where s.id = 1
   and coalesce(s.notification_defaults, '{}'::jsonb) = '{}'::jsonb;

commit;
