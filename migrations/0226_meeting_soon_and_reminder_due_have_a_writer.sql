-- ============================================================================
-- 0226_meeting_soon_and_reminder_due_have_a_writer.sql
-- Status: new, not applied
--
-- What it does
--   Gives the last two of the HLD's nine notification events a writer, and puts both on
--   the database's own clock. No table, column, policy or existing function changes.
--
-- Closes
--   LLD-947  a request, a broadcast, a label change and a meeting soon write through
--            `notif_write` (S-NOTIF-01.R1). Seven of the nine codes had a writer;
--            meeting_soon and reminder_due had none — 0223:29 says so in as many words
--            and leaves them owed.
--
-- Design references
--   HLD 5.5 (docs/HLD.md:307-320): meeting_soon is "a meeting is 30 minutes away" and
--   reminder_due is "a follow-up or a callback falls due", both high priority and both
--   needing an action. LLD.md 6.7 and 2.3.14, S-NOTIF-01.R1, S-NOTIF-04.R1.
--
-- What the design does not state, and what is chosen here
--   1. The cadence. The design fixes the moment ("30 minutes away", "falls due") and not
--      the clock that looks for it. Five minutes is chosen for the same reason 0163
--      chose fifteen for the sweep: it bounds how late a notice can be to a fifth of the
--      window it announces, at 288 small queries a day.
--   2. The recipient of a meeting notice is the meeting's own seller (meetings.seller_id),
--      falling back to the lead's owner when a meeting carries no seller. The design
--      names the four roles that may receive the event, not the person for one meeting;
--      the seller who has to be there is the only person who can act on it.
--   3. The duplicate key. The design says one notice per event and 0220 already makes one
--      release send one notice; a five-minute job over a thirty-minute window would
--      otherwise write six. A notice is written once per target per Cairo day: a meeting
--      that is moved to another day announces itself again on the day it happens, and a
--      callback moved to another day reminds again then.
--   4. The lookback for a callback. Only a callback that fell due in the last hour is
--      noticed, so a job that was down for a day cannot deliver a day of stale reminders.
--      An older one is already on the follow-up screen with its delay (5.7.3), which is
--      where a late lead is worked from.
--
-- Dependencies
--   0133 (notif_write, notif_default_on, notif_push_enabled), 0191 and 0223 (the event
--   catalogue the title is read from), 0163 (the guarded schedule this copies),
--   0081 (meetings.seller_id, lead_state.callback_at, leads.owner_id).
--
-- Behaviour changes to check before deploy
--   1. A seller with a meeting in the next thirty minutes gets one notification, and the
--      push sender picks it up on its next pass because pushed_at is null like any other.
--   2. A seller whose interested lead's callback has just fallen due gets one.
--   3. Nothing is written for a meeting already held, a meeting in the past, a lead with
--      no owner, or a lead whose result is no longer interested.
--   4. Guarded like 0163: a database without pg_cron gets a notice and nothing else, and
--      both functions stay callable by hand.
--
-- Reverse
--   select cron.unschedule('crm_notif_meeting_soon') where exists
--     (select 1 from cron.job where jobname = 'crm_notif_meeting_soon');
--   drop function if exists public.crm_notif_meeting_soon(int, int);
--   drop function if exists public.crm_notif_reminder_due(int, int);
--
-- Selects that would block it: none — two new functions and two cron jobs.
--   select jobname, schedule from cron.job where jobname like 'crm_notif%';
-- ============================================================================

begin;

-- ----------------------------------------------------------------------------
-- LLD-947, first half: a meeting is thirty minutes away
-- ----------------------------------------------------------------------------

create or replace function public.crm_notif_meeting_soon(
  p_window_minutes integer default 30,
  p_limit integer default 500)
returns jsonb
language plpgsql
security definer
set search_path = public
as $fn$
declare
  v_day date := (now() at time zone 'Africa/Cairo')::date;
  v_title text;
  v_written integer := 0;
  v_scanned integer := 0;
  r record;
begin
  select coalesce((select ne.title_ar from public.notification_events ne
                    where ne.event = 'meeting_soon'), 'ميعاد الميتنج قرّب')
    into v_title;

  for r in
    select m.id as meeting_id,
           coalesce(m.seller_id, l.owner_id) as user_id,
           m.scheduled_at
      from public.meetings m
      join public.leads l on l.id = m.lead_id
     where coalesce(m.held, false) = false
       and m.scheduled_at > now()
       and m.scheduled_at <= now() + make_interval(mins => greatest(p_window_minutes, 1))
       and coalesce(m.seller_id, l.owner_id) is not null
       and not exists (
             select 1 from public.notifications n
              where n.user_id = coalesce(m.seller_id, l.owner_id)
                and n.event = 'meeting_soon'
                and n.target_type = 'meeting'
                and n.target_id = m.id::text
                and (n.created_at at time zone 'Africa/Cairo')::date = v_day)
     order by m.scheduled_at
     limit greatest(p_limit, 1)
  loop
    v_scanned := v_scanned + 1;
    perform public.notif_write(
      r.user_id, 'meeting_soon', v_title,
      'الميتنج الساعة ' || to_char(r.scheduled_at at time zone 'Africa/Cairo', 'HH24:MI'),
      'meeting', r.meeting_id::text);
    v_written := v_written + 1;
  end loop;

  return jsonb_build_object('event', 'meeting_soon', 'scanned', v_scanned, 'written', v_written);
end $fn$;

revoke execute on function public.crm_notif_meeting_soon(integer, integer) from public, anon, authenticated;

-- ----------------------------------------------------------------------------
-- LLD-947, second half: a follow-up or a callback falls due
-- ----------------------------------------------------------------------------

create or replace function public.crm_notif_reminder_due(
  p_lookback_minutes integer default 60,
  p_limit integer default 500)
returns jsonb
language plpgsql
security definer
set search_path = public
as $fn$
declare
  v_day date := (now() at time zone 'Africa/Cairo')::date;
  v_title text;
  v_written integer := 0;
  v_scanned integer := 0;
  r record;
begin
  select coalesce((select ne.title_ar from public.notification_events ne
                    where ne.event = 'reminder_due'), 'تذكير مستحق')
    into v_title;

  for r in
    select s.lead_id, l.owner_id as user_id, s.callback_at
      from public.lead_state s
      join public.leads l on l.id = s.lead_id
     where s.status_code = 'interested'
       and s.callback_at is not null
       and s.callback_at <= now()
       and s.callback_at > now() - make_interval(mins => greatest(p_lookback_minutes, 1))
       and l.owner_id is not null
       and not exists (
             select 1 from public.notifications n
              where n.user_id = l.owner_id
                and n.event = 'reminder_due'
                and n.target_type = 'lead'
                and n.target_id = s.lead_id::text
                and (n.created_at at time zone 'Africa/Cairo')::date = v_day)
     order by s.callback_at
     limit greatest(p_limit, 1)
  loop
    v_scanned := v_scanned + 1;
    perform public.notif_write(
      r.user_id, 'reminder_due', v_title,
      'الميعاد كان ' || to_char(r.callback_at at time zone 'Africa/Cairo', 'HH24:MI'),
      'lead', r.lead_id::text);
    v_written := v_written + 1;
  end loop;

  return jsonb_build_object('event', 'reminder_due', 'scanned', v_scanned, 'written', v_written);
end $fn$;

revoke execute on function public.crm_notif_reminder_due(integer, integer) from public, anon, authenticated;

-- ----------------------------------------------------------------------------
-- the clock
--
-- Two jobs rather than one wrapper, so a failure in one is visible by name in
-- cron.job_run_details. Guarded exactly as 0163 and 0195: no cron schema means a notice
-- and nothing else.
-- ----------------------------------------------------------------------------

do $$
begin
  if to_regnamespace('cron') is null then
    raise notice 'pg_cron is not installed on this database: meeting_soon and reminder_due are not scheduled';
    return;
  end if;

  if exists (select 1 from cron.job where jobname = 'crm_notif_meeting_soon') then
    perform cron.unschedule('crm_notif_meeting_soon');
  end if;
  perform cron.schedule('crm_notif_meeting_soon', '*/5 * * * *',
                        $cron$select public.crm_notif_meeting_soon(30, 500)$cron$);

  if exists (select 1 from cron.job where jobname = 'crm_notif_reminder_due') then
    perform cron.unschedule('crm_notif_reminder_due');
  end if;
  perform cron.schedule('crm_notif_reminder_due', '*/5 * * * *',
                        $cron$select public.crm_notif_reminder_due(60, 500)$cron$);
end $$;

commit;
