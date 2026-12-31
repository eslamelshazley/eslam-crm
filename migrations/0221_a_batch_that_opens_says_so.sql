-- ============================================================================
-- 0221_a_batch_that_opens_says_so.sql
-- Status: new, not applied
-- What it does: gives batch_open a writer. HLD 5.5 (docs/HLD.md:322) has the event - "a batch
-- opens for the team", recipients team lead, head of sales and owner, normal priority, no
-- action flag - and no function raised it, so the code was in the catalogue and silent.
--
-- Mechanism: an AFTER INSERT trigger on batches, not a call inside pull_batch, for two reasons.
--   1. pull_batch is not the only writer. crm_route_leads opens a zero-lead batch for the seller
--      it routes to (0125:335, restated 0159:54, 0187:801, 0189:570), so a call inside pull_batch
--      would leave the routed batch silent. That insert currently trips batches_size_check (0156:
--      size between 1 and 50) because it writes size 0, so the routed path raises before it
--      reaches any trigger - a separate fault, reported and not fixed here. The trigger covers
--      that path the day the insert is corrected, without touching either function.
--   2. pull_batch's body is restated by nine migrations already (0104b through 0189). A trigger
--      does not stand in the way of the next restatement; a call inside the function does.
-- A batches row is only ever created to open a batch: every insert site in the tree writes
-- status 'open', and closing is an UPDATE. The trigger still checks the status, so a row
-- inserted closed in future stays silent.
--
-- Who hears it: the seller's team lead, every active head of sales and the owner - the three
-- groups HLD 5.5 names, unioned so one person holding two of them gets one notice. The seller
-- is not among the recipients by role; a manager who opens a batch for themselves is, because
-- they are in the recipient set by role, and that is the design's list rather than an exception.
-- The body carries no lead count: a routed batch is inserted with size 0 and its leads are added
-- after it (crm_route_leads), so the row's size is not the batch's size on that path.
--
-- Closes: batch_open's writer; the event the catalogue (0217) lists and nothing raised.
-- Design references: HLD 5.5 (docs/HLD.md:307-330), LLD 4.6 (pull_batch), LLD 4.7 (close_batch)
-- Dependencies: 0217 (the catalogue row), 0133 (notif_write), 0199 (the settings row)
-- Behaviour changes to check before deploy: opening a batch now writes one notification row per
-- recipient - four in a company with two owners, three in one with a single owner. Every active
-- owner and head of sales gets it, so the count follows the company's staff, not a fixed three.
-- Reverse:
--   drop trigger if exists trg_notif_batch_open on public.batches;
--   drop function if exists public.trg_notif_batch_open();
-- Selects that would block it: none.
--   select count(*) from public.notifications where event = 'batch_open';   -- 0 before this file
-- ============================================================================

begin;

CREATE OR REPLACE FUNCTION public.trg_notif_batch_open()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare r record;
begin
  if new.status is distinct from 'open' then
    return new;
  end if;

  for r in
    select x.id
      from (
        select s.team_lead_id as id
          from public.profiles s
         where s.id = new.seller_id
           and s.team_lead_id is not null
        union
        select p.id
          from public.profiles p
         where p.role_code in ('head_of_sales', 'owner')
           and coalesce(p.active, true)
           and p.deleted_at is null
      ) x
     where x.id is not null
  loop
    perform public.notif_write(
      r.id, 'batch_open', 'شحنة جديدة نزلت للفريق',
      'شحنة جديدة اتفتحت لحد من الفريق، افتحها تشوف الليدز',
      'batch', new.id::text);
  end loop;

  return new;
end;
$function$;

drop trigger if exists trg_notif_batch_open on public.batches;
create trigger trg_notif_batch_open
  after insert on public.batches
  for each row execute function public.trg_notif_batch_open();

revoke execute on function public.trg_notif_batch_open() from public, anon;

commit;
