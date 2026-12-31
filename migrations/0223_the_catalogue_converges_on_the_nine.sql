-- ============================================================================
-- 0223_the_catalogue_converges_on_the_nine.sql
-- Status: applied on live, 2026-12-31.
-- What it does: makes notification_events the HLD's nine on a database that already has the
-- draft, and on one that never did. 0217 is applied on live with its ten rows and stays exactly
-- as it is: its number is spent, so this is a new file that converges the catalogue rather than
-- an edit to a migration the ledger has already recorded.
--   - delete lead_released, ops_fault and ops_summary, which the HLD does not catalogue
--   - insert the nine with HLD 5.5's own recipients, priority and action flag, upserting the
--     rows the draft already wrote
--   - rewrite settings.notification_defaults where that column carries a retired code, because
--     a column holding ops_fault or ops_summary can only have been filled from the draft
-- Every statement is idempotent: a second run changes nothing, and a database that never got the
-- draft ends at the same nine rows and the same defaults as one that did.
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
-- meeting_soon's only other appearance is the push-role predicate at 0133:394; reminder_due and
-- batch_open appear only in the app's own settings list. batch_open's writer is 0221 in this same
-- window. meeting_soon and reminder_due are still owed one, and are the design's call, not a
-- build task.
--
-- lead_released, ops_fault and ops_summary are notices the code sends (0165, 0119, 0188, 0195)
-- and nothing in the schema needs them catalogued: notifications.event has no foreign key to
-- notification_events. lead_released was a second notice for a release the trigger already
-- reports as lead_moved; 0220 drops that insert.
--
-- audiences, priority and needs_action are HLD 5.5's seeded columns, verbatim. The one that is
-- not a role list is request_reply: HLD names "the requester" as its recipient, so the row says
-- 'requester' and the defaults below expand it to all four roles, because any user can be the
-- one who asked.
--
-- Behaviour change to name before deploy: this seed switches ON the owner and the head of sales
-- for lead_new, lead_moved, meeting_soon and label_change. The draft had those two off for those
-- four events, so on live those two roles start receiving four event types they did not before.
-- HLD 5.5's recipients are the design; the draft was narrower. Priority moves too: eight rows
-- leave the draft's flat 'normal' for HLD's low, normal and high, and needs_action follows HLD.
--
-- Closes: LLD-395/396's table finally has the design's rows, and the data half of LLD-281
-- alongside 0213.
-- Design references: HLD 5.5 (docs/HLD.md:297-330), S-NOTIF-01.R1, S-NOTIF-03.R1, S-NOTIF-03.R3,
-- LLD-950, LLD-953
-- Dependencies: 0217 (the draft this converges from), 0191 (the table), 0199 (the settings row),
-- 0213 (the design column)
-- Reverse:
--   delete from public.notification_events
--    where event in ('lead_new','lead_moved','meeting_soon','request_waiting','request_reply',
--                    'reminder_due','broadcast','label_change','batch_open');
--   update public.settings set notification_defaults = '{}'::jsonb where id = 1;
-- Selects that would block it: none - the insert is keyed on event.
--   select count(*) from public.notification_events;              -- 10 on live before this file
--   select count(*) from public.notification_events
--    where event in ('lead_released','ops_fault','ops_summary');   -- 3 on live before this file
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

-- 0217's draft seeded three codes the HLD does not catalogue. Clearing them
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
   -- an empty column, or one 0217's draft filled (those carry the two codes
   -- the HLD does not have, so they cannot be an owner's own edit)
   and (coalesce(s.notification_defaults, '{}'::jsonb) = '{}'::jsonb
        or s.notification_defaults ? 'ops_fault'
        or s.notification_defaults ? 'ops_summary');

commit;
