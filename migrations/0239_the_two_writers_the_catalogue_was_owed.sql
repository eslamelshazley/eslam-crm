-- ============================================================================
-- 0239_the_two_writers_the_catalogue_was_owed.sql
-- Status: new, not applied
-- What it does: gives the two event codes that had no writer their writer.
--   0223's own header names them: "Three of the nine have no writer in the tree yet -
--   meeting_soon, reminder_due and batch_open... batch_open's writer is 0221 in this same
--   window. meeting_soon and reminder_due are still owed one."
--   - meeting_soon: a trigger on public.meetings, so the notice follows the row changing and
--     not a screen being read. It fires when a meeting's time is set (or moved) to something
--     inside the next 30 minutes and still ahead of now, on a meeting that has not been held and
--     whose lead is not closed. Only a change of time fires it: the trigger is on insert and on
--     update of scheduled_at, so ticking 'held' or editing a note writes nothing.
--   - reminder_due: crm_reminder_due_sweep(), a pass over lead_state.callback_at, put on the
--     database clock the way 0195 put the day's summary there - one guarded cron entry, no new
--     scheduler and nothing in the app.
--   No tenth code: both events are rows in notification_events already, with HLD 5.5's title,
--   audience, priority and action flag. The titles below are copied from that table, not
--   written here.
--
-- Closes: LLD-947.
-- Design references: HLD 5.5 (docs/HLD.md:307-320), S-NOTIF-01.R1, S-NOTIF-03.R1,
--   S-NOTIF-03.R3, O-OPS-02.R2 (the guarded schedule this copies)
-- Dependencies: 0223 (the nine rows), 0221 (the batch_open writer this follows), 0133
--   (notif_write, and the notif_default_on list these two events already sit in), 0195 (the
--   schedule shape), 0120 (meetings, lead_state)
--
-- Behaviour changes to check before deploy
--   1. A meeting set inside the next 30 minutes writes one notification row for the seller
--      holding it. A meeting booked further out writes nothing here: see the gap named below.
--   2. Every ten minutes the sweep writes at most one row per due callback, to the lead's owner.
--      A callback that falls due at 14:05 is noticed by 14:15.
--   3. The sweep touches lead_state only through a new table. It does NOT write lead_state: that
--      table's touch trigger moves updated_at, and updated_at is the stale-write token the
--      save-result family reads (0149:121, 0188:1336, 0201:73, 0218:74, 0229:150, 0230:105) -
--      a reminder moving it would refuse a seller's next save on the lead. This is why the
--      marker is a table and not a column.
--   4. reminder_sent is job-only: RLS on, no policy, no grant to authenticated. Nothing reads it
--      but the sweep.
--   5. Nothing runs on deploy: the cron entry is created by the guarded block at the end, and on
--      a database without pg_cron it raises a notice and schedules nothing, as 0195 does.
--
-- THE GAP THIS DOES NOT CLOSE, named rather than built: a meeting booked more than 30 minutes
-- ahead never passes through a transition inside the window, so it gets no meeting_soon notice
-- when its time comes. The trigger is the ruling - a meeting that is soon is a fact about a row
-- that already exists, and it fires on the transition - so this file does not add a second arm
-- to the sweep for meetings. If the design wants that case covered, it is one query in the same
-- sweep guarded by the same kind of marker, not a second scheduler.
--
-- Reverse:
--   drop trigger if exists trg_notif_meeting_soon on public.meetings;
--   drop function if exists public.trg_notif_meeting_soon();
--   select cron.unschedule('crm_reminder_due_sweep') where exists (select 1 from cron.job where jobname = 'crm_reminder_due_sweep');
--   drop function if exists public.crm_reminder_due_sweep(integer, timestamptz);
--   drop table if exists public.reminder_sent;
-- Selects that would block it: none - both writers are new, and the table is new.
--   select count(*) from public.notifications where event = 'meeting_soon';   -- 0 before this file
--   select count(*) from public.notifications where event = 'reminder_due';   -- 0 before this file
--   select count(*) from public.lead_state where callback_at is not null and callback_at <= now();
-- ============================================================================

begin;

-- ----------------------------------------------------------------------------
-- the marker the sweep needs, and why it is a table
--
-- A due callback has to be noticed once. The notifications row cannot be the marker: its
-- target_id is the lead id the app opens, and there is no other column to key a callback time
-- on. lead_state cannot hold it either - its touch trigger moves updated_at, which is the
-- optimistic-concurrency token the save-result family compares (0149:121 and five others), so a
-- reminder would make a seller's next save look stale. One row per (lead, callback time).
-- ----------------------------------------------------------------------------

create table if not exists public.reminder_sent (
  lead_id     uuid not null references public.leads(id) on delete cascade,
  callback_at timestamptz not null,
  user_id     uuid references public.profiles(id) on delete set null,
  sent_at     timestamptz not null default now(),
  primary key (lead_id, callback_at)
);

comment on table public.reminder_sent is
  'One row per callback a reminder_due notice has been written for. Keyed on the callback time so a callback that is moved is a new due time and a callback that has already been reminded is not reminded again.';

alter table public.reminder_sent enable row level security;
-- no policy and no grant: the sweep is the only reader and writer, and it runs as the definer.

-- ----------------------------------------------------------------------------
-- the sweep
-- ----------------------------------------------------------------------------

create or replace function public.crm_reminder_due_sweep(p_limit integer default 500,
                                                         p_now timestamptz default now())
returns jsonb
language plpgsql
security definer
set search_path = public
as $fn$
declare
  v_me uuid := auth.uid();
  v_lock boolean;
  v_ids uuid[];
  v_scanned integer := 0;
  v_notified integer := 0;
  v_claimed integer := 0;
  x record;
begin
  /* 0194's guard, the way 0195 has it: the job has no caller, a signed-in caller has to be
     company-wide */
  if v_me is not null and not public.is_company_wide() then
    raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
  end if;

  v_lock := pg_try_advisory_lock(hashtext('crm_reminder_due_sweep')::bigint);
  if not v_lock then
    return jsonb_build_object('scanned', 0, 'notified', 0, 'skipped', true);
  end if;

  begin
    /* a callback is due when it is at or before p_now, the lead is still somebody's to work,
       and this callback time has not been reminded yet */
    select array_agg(t.lead_id) into v_ids
      from (select s.lead_id
              from public.lead_state s
              join public.leads l on l.id = s.lead_id
             where s.callback_at is not null
               and s.callback_at <= p_now
               and l.owner_id is not null
               and l.closed_at is null
               and coalesce(l.is_test, false) = false
               and s.status_code not in ('won', 'lost')
               and not exists (select 1 from public.reminder_sent rs
                                where rs.lead_id = s.lead_id
                                  and rs.callback_at = s.callback_at)
             order by s.callback_at
             limit greatest(1, coalesce(p_limit, 500))) t;

    v_scanned := coalesce(array_length(v_ids, 1), 0);

    for x in select l.id, l.full_name, l.owner_id, s.callback_at
               from public.leads l
               join public.lead_state s on s.lead_id = l.id
              where l.id = any(v_ids)
              order by s.callback_at
    loop
      /* the claim is the insert: whoever gets the row writes the notice, and a second run - or a
         second session - conflicts and stays silent */
      insert into public.reminder_sent (lead_id, callback_at, user_id)
      values (x.id, x.callback_at, x.owner_id)
      on conflict (lead_id, callback_at) do nothing;

      if found then
        v_claimed := v_claimed + 1;
        perform public.notif_write(
          x.owner_id, 'reminder_due', 'تذكير مستحق',
          'ميعاد متابعة الليد ' || coalesce(x.full_name, '') || ' جه (' ||
          to_char(x.callback_at at time zone 'Africa/Cairo', 'DD/MM HH24:MI') || ')',
          'lead', x.id::text);
        v_notified := v_notified + 1;
      end if;
    end loop;

    perform pg_advisory_unlock(hashtext('crm_reminder_due_sweep')::bigint);
  exception when others then
    perform pg_advisory_unlock(hashtext('crm_reminder_due_sweep')::bigint);
    raise;
  end;

  return jsonb_build_object('scanned', v_scanned, 'notified', v_notified,
                            'claimed', v_claimed, 'skipped', false);
end $fn$;

revoke execute on function public.crm_reminder_due_sweep(integer, timestamptz) from public, anon;
grant execute on function public.crm_reminder_due_sweep(integer, timestamptz) to authenticated;

-- ----------------------------------------------------------------------------
-- meeting_soon, on the transition
--
-- The fact is about a row that exists: a meeting whose time is inside the next half hour. It is
-- written when that becomes true - the row inserted with such a time, or its time moved into the
-- window - and not when a screen reads the row.
-- ----------------------------------------------------------------------------

create or replace function public.trg_notif_meeting_soon()
returns trigger
language plpgsql
security definer
set search_path TO 'public'
as $function$
declare
  v_name text;
  v_closed timestamptz;
begin
  if new.held then
    return new;
  end if;
  if new.scheduled_at is null or new.scheduled_at <= now() then
    return new;
  end if;
  if new.scheduled_at > now() + interval '30 minutes' then
    return new;
  end if;
  if tg_op = 'UPDATE' and old.scheduled_at is not distinct from new.scheduled_at then
    return new;
  end if;

  select l.full_name, l.closed_at into v_name, v_closed from public.leads l where l.id = new.lead_id;
  /* a closed lead is not a meeting anybody has to be reminded of, which is the same rule the
     sweep applies to a callback */
  if v_closed is not null then
    return new;
  end if;

  /* the seller whose meeting it is. The catalogue's four roles are the switch list - who may
     receive this event at all - not a per-meeting recipient list; a meeting is one person's
     appointment. */
  perform public.notif_write(
    new.seller_id, 'meeting_soon', 'ميعاد الميتنج قرّب',
    'ميتنج الليد ' || coalesce(v_name, '') || ' بعد قليل (' ||
    to_char(new.scheduled_at at time zone 'Africa/Cairo', 'DD/MM HH24:MI') || ')',
    'lead', new.lead_id::text);

  return new;
end $function$;

drop trigger if exists trg_notif_meeting_soon on public.meetings;
create trigger trg_notif_meeting_soon
  after insert or update of scheduled_at on public.meetings
  for each row execute function public.trg_notif_meeting_soon();

revoke execute on function public.trg_notif_meeting_soon() from public, anon;

-- ----------------------------------------------------------------------------
-- the clock, guarded the way 0195 guards its own
-- ----------------------------------------------------------------------------

do $$
begin
  if to_regnamespace('cron') is null then
    raise notice 'pg_cron is not installed on this database: crm_reminder_due_sweep is not scheduled';
    return;
  end if;

  if exists (select 1 from cron.job where jobname = 'crm_reminder_due_sweep') then
    perform cron.unschedule('crm_reminder_due_sweep');
  end if;

  /* every ten minutes: a callback that falls due is noticed within ten, which is the precision a
     callback needs and cheap enough to run all day */
  perform cron.schedule('crm_reminder_due_sweep', '*/10 * * * *',
                        $cron$select public.crm_reminder_due_sweep()$cron$);
end $$;

commit;
