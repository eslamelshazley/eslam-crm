-- ============================================================================
-- 0244_the_sweep_catches_a_meeting_booked_ahead.sql
-- Status: new, not applied
-- What it does: closes the gap 0239 named. A meeting that is booked more than thirty minutes
-- ahead never passes through a transition inside the window, so the trigger that fires on the
-- transition has nothing to fire on when its time comes - and a meeting booked a week out is the
-- normal case, not an edge. The sweep that already runs every ten minutes for due callbacks
-- gains a meeting arm: meetings starting inside the next thirty minutes, not held, on a lead
-- that is not closed and not a fixture.
--
-- One marker per (lead, meeting time), in a new job-only table meeting_sent, and BOTH paths claim
-- it: the trigger before it writes its notice, the sweep before it writes its own. Whichever runs
-- first takes the row and the other stays silent, so a meeting announced by the trigger is not
-- announced again by the sweep ten minutes later.
--
-- Why not the same table as reminder_sent: that one is keyed on a callback time, and a callback
-- and a meeting falling at the same instant on the same lead would collide and lose one notice.
-- Two tables, each honest about what it marks.
--
-- Closes: LLD-947 (the gap left open in 0239).
-- Design references: HLD 5.5 (docs/HLD.md:307-320), S-NOTIF-03.R1, O-OPS-02.R2
-- Dependencies: 0239 (the sweep and the trigger this extends)
-- Behaviour changes to check before deploy
--   1. A meeting booked ahead now writes one notification when it comes inside the half hour,
--      ten minutes at the outside.
--   2. Nothing double-writes: the trigger and the sweep share the marker.
--   3. meeting_sent is job-only - RLS on, no policy, no grant to authenticated.
-- Reverse:
--   drop table if exists public.meeting_sent;
--   -- and 0239's definitions of trg_notif_meeting_soon() and crm_reminder_due_sweep(), applied again.
-- Selects that would block it: none - the table is new and two bodies are replaced.
--   select count(*) from public.notifications where event = 'meeting_soon';
-- ============================================================================

begin;

create table if not exists public.meeting_sent (
  lead_id      uuid not null references public.leads(id) on delete cascade,
  scheduled_at timestamptz not null,
  user_id      uuid references public.profiles(id) on delete set null,
  sent_at      timestamptz not null default now(),
  primary key (lead_id, scheduled_at)
);

comment on table public.meeting_sent is
  'One row per meeting a meeting_soon notice has been written for, keyed on the meeting time so a meeting that is moved is a new notice and one already announced is not announced again.';

alter table public.meeting_sent enable row level security;
-- no policy and no grant: the trigger and the sweep are the only writers, and both run as the definer.

CREATE OR REPLACE FUNCTION public.trg_notif_meeting_soon()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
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

  /* the marker is claimed here as well as in the sweep, so the two paths cannot both write:
     the trigger fires on the transition into the window, the sweep catches a meeting that was
     booked further out, and whichever runs first takes the row. */
  insert into public.meeting_sent (lead_id, scheduled_at, user_id)
  values (new.lead_id, new.scheduled_at, new.seller_id)
  on conflict (lead_id, scheduled_at) do nothing;

  if not found then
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

CREATE OR REPLACE FUNCTION public.crm_reminder_due_sweep(p_limit integer DEFAULT 500, p_now timestamp with time zone DEFAULT now())
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_me uuid := auth.uid();
  v_lock boolean;
  v_ids uuid[];
  v_scanned integer := 0;
  v_notified integer := 0;
  v_claimed integer := 0;
  v_meeting_ids uuid[];
  v_meetings integer := 0;
  v_meeting_notified integer := 0;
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

    /* LLD-947, the gap: a meeting booked more than thirty minutes ahead never passes through
       the trigger's window, so nothing ever tells the seller. It is the same sweep, not a
       second scheduler, and the same kind of marker - one row per (lead, meeting time) - so a
       meeting the trigger already announced is silent here. */
    select array_agg(t.id) into v_meeting_ids
      from (select m.id
              from public.meetings m
              join public.leads l on l.id = m.lead_id
             where not coalesce(m.held, false)
               and m.scheduled_at > p_now
               and m.scheduled_at <= p_now + interval '30 minutes'
               and l.closed_at is null
               and coalesce(l.is_test, false) = false
               and m.seller_id is not null
               and not exists (select 1 from public.meeting_sent ms
                                where ms.lead_id = m.lead_id
                                  and ms.scheduled_at = m.scheduled_at)
             order by m.scheduled_at
             limit greatest(1, coalesce(p_limit, 500))) t;

    v_meetings := coalesce(array_length(v_meeting_ids, 1), 0);

    for x in select m.id, m.lead_id, m.seller_id, m.scheduled_at, l.full_name
               from public.meetings m
               join public.leads l on l.id = m.lead_id
              where m.id = any(v_meeting_ids)
              order by m.scheduled_at
    loop
      insert into public.meeting_sent (lead_id, scheduled_at, user_id)
      values (x.lead_id, x.scheduled_at, x.seller_id)
      on conflict (lead_id, scheduled_at) do nothing;

      if found then
        perform public.notif_write(
          x.seller_id, 'meeting_soon', 'ميعاد الميتنج قرّب',
          'ميتنج الليد ' || coalesce(x.full_name, '') || ' بعد قليل (' ||
          to_char(x.scheduled_at at time zone 'Africa/Cairo', 'DD/MM HH24:MI') || ')',
          'lead', x.lead_id::text);
        v_meeting_notified := v_meeting_notified + 1;
      end if;
    end loop;

    perform pg_advisory_unlock(hashtext('crm_reminder_due_sweep')::bigint);
  exception when others then
    perform pg_advisory_unlock(hashtext('crm_reminder_due_sweep')::bigint);
    raise;
  end;

  return jsonb_build_object('scanned', v_scanned, 'notified', v_notified,
                            'claimed', v_claimed,
                            'meetings_scanned', v_meetings,
                            'meetings_notified', v_meeting_notified,
                            'skipped', false);
end $function$;

commit;
