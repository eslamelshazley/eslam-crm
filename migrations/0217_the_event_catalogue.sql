-- ============================================================================
-- 0217_the_event_catalogue.sql
-- Status: new, not applied
-- What it does: seeds notification_events, the table each role's switch list is a filter
-- over and the one every notice is written against. It was empty: no migration inserted a
-- row, so a rebuilt database had no event list, settings.notification_defaults stayed '{}'
-- and the notification settings screen had nothing to paint.
--
-- The list is the HLD's, not the LLD's: HLD 5.5 (docs/HLD.md:307-320) states the nine event
-- codes once, with the seeded recipients, priority and action flag for each, and says a second
-- list written beside the first is the failure mode the requirement names. Nine rows, no tenth:
--   lead_new         a lead is assigned outside a pull, or a batch lands
--   lead_moved       a lead is taken away from its seller
--   meeting_soon     a meeting is 30 minutes away
--   request_waiting  a contact request waits for its decider
--   request_reply    a request is approved or refused
--   reminder_due     a follow-up or a callback falls due
--   broadcast        a team lead or a manager sends a broadcast
--   label_change     a label is added to a seller's lead
--   batch_open       a batch opens for the team
--
-- Three of the nine have no writer in the tree yet - meeting_soon, reminder_due and batch_open.
-- No function raises them: meeting_soon's only other appearance is the push-role predicate at
-- 0133:394, and reminder_due and batch_open appear only in the app's own settings list. The
-- rows are here because the catalogue is the design's list of what the app raises, and the
-- writers are work still owed; the other six are raised by the code named below.
--
-- lead_released, ops_fault and ops_summary are NOT in this table. They are notices the code
-- sends (0165, 0119, 0188, 0195) and nothing in the schema needs them catalogued:
-- notifications.event has no foreign key to notification_events. lead_released was a second
-- notice for a release the trigger already reports as lead_moved; 0220 drops it.
--
-- audiences, priority and needs_action are HLD 5.5's seeded columns, verbatim. The one that
-- is not a role list is request_reply: HLD names "the requester" as its recipient, so the row
-- says 'requester' and the defaults below expand it to all four roles, because any user can be
-- the one who asked.
--
-- Behaviour change to name before deploy: this seed switches ON the owner and the head of sales
-- for lead_new, lead_moved, meeting_soon and label_change. The earlier draft of this file had
-- those two off for those four events (lead_new and lead_moved went to seller and team lead
-- only, meeting_soon and label_change likewise), so those two roles start receiving four event
-- types they did not before. HLD 5.5's recipients are the design; the draft was narrower.
-- The other change is priority: eight rows move off the draft's flat 'normal' to HLD's low,
-- normal and high, and needs_action follows HLD rather than the draft.
--
-- Closes: LLD-395/396's table finally has rows, and the data half of LLD-281 alongside 0213.
-- Design references: HLD 5.5 (docs/HLD.md:297-330), S-NOTIF-01.R1, S-NOTIF-03.R1, S-NOTIF-03.R3,
-- LLD-950, LLD-953
-- Dependencies: 0191 (the table), 0199 (the settings row), 0213 (the design column)
-- Reverse:
--   delete from public.notification_events
--    where event in ('lead_new','lead_moved','meeting_soon','request_waiting','request_reply',
--                    'reminder_due','broadcast','label_change','batch_open');
--   update public.settings set notification_defaults = '{}'::jsonb where id = 1;
-- Selects that would block it: none - the insert is keyed on event.
--   select count(*) from public.notification_events;   -- 0 before this file
-- ============================================================================

begin;

insert into public.notification_events (event, title_ar, audiences, priority, needs_action, active) values
  ('lead_new',        'ليد جديد وصل ليك',              array['seller','team_lead','head_of_sales','owner'], 'low',    false, true),
  ('lead_moved',      'ليد اتسحب منك',                 array['seller','team_lead','head_of_sales','owner'], 'low',    false, true),
  ('meeting_soon',    'ميعاد الميتنج قرّب',            array['seller','team_lead','head_of_sales','owner'], 'high',   true,  true),
  ('request_waiting', 'ريكوست مستني موافقتك',          array['seller','team_lead','head_of_sales','owner'], 'high',   true,  true),
  ('request_reply',   'رد على ريكوستك',                array['requester'],                                  'normal', true,  true),
  ('reminder_due',    'تذكير مستحق',                   array['seller','team_lead','head_of_sales','owner'], 'high',   true,  true),
  ('broadcast',       'برودكاست من التيم ليدر',        array['seller','team_lead','head_of_sales','owner'], 'low',    false, true),
  ('label_change',    'ليبل اتضاف على ليد بتاعك',      array['seller','team_lead','head_of_sales','owner'], 'low',    false, true),
  ('batch_open',      'شحنة جديدة نزلت للفريق',        array['team_lead','head_of_sales','owner'],          'normal', false, true)
on conflict (event) do update
  set title_ar     = excluded.title_ar,
      audiences    = excluded.audiences,
      priority     = excluded.priority,
      needs_action = excluded.needs_action,
      active       = excluded.active;

-- an earlier draft of this file seeded three codes the HLD does not catalogue. Clearing them
-- here means a database that got the draft converges on the same nine a fresh one gets; on a
-- database that never ran the draft this deletes nothing.
delete from public.notification_events
 where event in ('lead_released','ops_fault','ops_summary');

-- the defaults the switch list reads, from the catalogue's own audiences
update public.settings s
   set notification_defaults = (
     select jsonb_object_agg(e.event,
              (select jsonb_object_agg(r.role, true)
                 from unnest(case when 'requester' = any(e.audiences)
                                  then array['seller','team_lead','head_of_sales','owner']
                                  else e.audiences end) as r(role)))
       from public.notification_events e
      where e.active)
 where s.id = 1
   -- an empty column, or one an earlier draft of this file filled (those carry the two codes
   -- the HLD does not have, so they cannot be an owner's own edit)
   and (coalesce(s.notification_defaults, '{}'::jsonb) = '{}'::jsonb
        or s.notification_defaults ? 'ops_fault'
        or s.notification_defaults ? 'ops_summary');

commit;
