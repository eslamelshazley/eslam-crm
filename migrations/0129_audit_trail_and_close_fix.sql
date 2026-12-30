-- ============================================================================
-- 0129_audit_trail_and_close_fix.sql
-- Applied: not applied — written 2026-12-30, waiting on the owner.
-- Status: applied on live, 2026-12-31.
-- Depends on: 0121, for the four lead_events columns the trail writes - field,
--   old_value, new_value and reason. 0121 adds them and runs second in the apply
--   plan, long before this file. Applied on its own this file creates cleanly and
--   then raises 42703 on the first lead edit, because a plpgsql trigger body is not
--   validated until it runs: a failure at create time is caught, one on first use is
--   not. Live lead_events has none of the four columns today.
-- What it does: three things the rules ask for and the database does not do.
--   1. close_batch stops carrying its own opinion about which leads stay. It reads
--      lead_status.behaviour, the way 0122 rewrote crm_lead_result_routing, so the close
--      applies D4 to each lead's result instead of a literal list (LLD-509).
--   2. A lead that has been attempted at all no longer keeps its batch open, so a
--      no-answer counts as worked (LLD-1040).
--   3. The field trail: one lead_events row per changed field on the lead, its state, its
--      meetings and its labels, with the actor and the old and new value (LLD-1187,
--      O-AUDIT-01.R3, O-AUDIT-01.R4). Until now seven of the nine changes the rule names
--      left no row anywhere.
--   4. logged_by is forced to auth.uid() on insert (LLD-330, S-PIPE-14.R1).
-- Schema change: one function replaced, five trigger functions and five triggers. No
-- table, no column, no data.
-- Design link: LLD-509, LLD-1040, LLD-1187, LLD-283 (next file), LLD-330; D4, O-AUDIT-01.
-- ============================================================================
--
-- Which opinion the close follows: the owner's ruling of 2026-12-30, expressed through
-- lead_status.behaviour. The list the live close carried treated won and lost as keep;
-- he has both switched off with no behaviour, and a code with no behaviour routes as
-- return. So the close had been contradicting his own decision about his own statuses,
-- and the rewrite follows him.
-- ============================================================================

begin;

-- ---- 1 and 2. close_batch: D4 from the table, and a no-answer counts as worked ----
-- Recovered from the live catalogue in 0125 and changed in exactly two places, both
-- marked below. Everything else in the body is the live text.
CREATE OR REPLACE FUNCTION public.close_batch(p_batch uuid)
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_caller uuid := auth.uid();
  v_seller uuid;
  v_cfg public.settings;
  v_open int;
  v_names text;
  v_returned int := 0;
begin
  perform set_config('crm.internal', 'on', true);
  select seller_id into v_seller from public.batches where id = p_batch and status = 'open';
  if v_seller is null then
    raise exception 'مفيش سحبة مفتوحة بالرقم ده';
  end if;
  if not (v_seller = v_caller or public.is_owner()
          or (public.is_team_lead() and exists (select 1 from public.profiles where id = v_seller and team_lead_id = v_caller))
          or exists (select 1 from public.profiles where id = v_caller and role_code = 'head_of_sales')) then
    raise exception 'مش مسموح تقفل السحبة دي';
  end if;

  select * into v_cfg from public.settings where id = 1;

  select count(*) into v_open
  from public.batch_leads bl
  join public.lead_state ls on ls.lead_id = bl.lead_id
  where bl.batch_id = p_batch
    and ls.status_code = 'new'
    and coalesce((select attempt_count from public.leads l where l.id = bl.lead_id), 0) = 0;

  if v_open > 0 then
    select string_agg(coalesce(nullif(btrim(l.full_name), ''), l.phone_e164), ' · ')
      into v_names
      from (
        select bl.lead_id
          from public.batch_leads bl
          join public.lead_state ls on ls.lead_id = bl.lead_id
         where bl.batch_id = p_batch
           and ls.status_code = 'new'
           and coalesce((select attempt_count from public.leads l2 where l2.id = bl.lead_id), 0) = 0
         order by bl.added_at
         limit 12
      ) o
      join public.leads l on l.id = o.lead_id;

    raise exception 'لسه فيه % ليد من غير نتيجة: %', v_open, coalesce(v_names, '');
  end if;

  update public.batches set status = 'closed', closed_at = now() where id = p_batch;
  update public.batch_leads set closed_at = now() where batch_id = p_batch and closed_at is null;

  update public.leads l
     set owner_id = null, locked_until = null
   where l.id in (
     select bl.lead_id from public.batch_leads bl
     join public.lead_state ls on ls.lead_id = bl.lead_id
     left join public.lead_status st on st.code = ls.status_code
     where bl.batch_id = p_batch
       and coalesce(st.behaviour, 'return') <> 'keep'
   );
  get diagnostics v_returned = row_count;

  insert into public.lead_events (lead_id, event_type, actor_id, batch_id)
  select bl.lead_id, 'batch_closed', v_caller, p_batch
  from public.batch_leads bl where bl.batch_id = p_batch;

  perform set_config('crm.internal', 'off', true);
  return v_returned;
end $function$;;

-- ---- 3. the field trail -------------------------------------------------------
-- One row per changed field, on the four tables the rule names. The trigger takes its
-- column list as arguments so one function serves all of them, and it writes the live
-- lead_events columns (event_type, actor_id, note, meta) plus the three that 0121 adds
-- for exactly this (field, old_value, new_value). Until 0121 runs, those three are
-- absent and the insert would fail: 0121 must run before this file, like 0122.
create or replace function public.crm_lead_field_audit() returns trigger
language plpgsql security definer set search_path = public
as $fn$
declare
  v_uid  uuid := auth.uid();
  v_lead uuid;
  v_col  text;
  v_old  text;
  v_new  text;
begin
  if tg_table_name = 'leads' then
    v_lead := coalesce(new.id, old.id);
  else
    v_lead := coalesce(new.lead_id, old.lead_id);
  end if;
  if v_lead is null then
    return coalesce(new, old);
  end if;

  foreach v_col in array tg_argv loop
    execute format('select ($1).%I::text, ($2).%I::text', v_col, v_col)
       into v_old, v_new using old, new;
    if v_old is distinct from v_new then
      -- from_value and to_value are the live columns the lead card and the seller's
      -- audit list read today (crm-admin.js:1123, app.js renderLeadAudit); field,
      -- old_value and new_value are the three 0121 adds. One row carries both so the
      -- same change reads the same on either screen.
      insert into public.lead_events (lead_id, event_type, actor_id, field, old_value, new_value,
                                      from_value, to_value, note)
      values (v_lead, 'field', v_uid, v_col, v_old, v_new, v_old, v_new, null);
    end if;
  end loop;

  return coalesce(new, old);
end $fn$;

revoke execute on function public.crm_lead_field_audit() from public, anon, authenticated;

drop trigger if exists leads_field_audit on public.leads;
create trigger leads_field_audit
  after insert or update on public.leads
  for each row execute function public.crm_lead_field_audit('owner_id', 'phone_e164', 'is_dnc', 'future_note');

drop trigger if exists lead_state_field_audit on public.lead_state;
create trigger lead_state_field_audit
  after insert or update on public.lead_state
  for each row execute function public.crm_lead_field_audit('status_code', 'callback_at', 'note');

drop trigger if exists meetings_field_audit on public.meetings;
create trigger meetings_field_audit
  after insert or update on public.meetings
  for each row execute function public.crm_lead_field_audit('approach_code', 'developer_name', 'project_name',
                                                           'place_code', 'direct_sales_name', 'feedback',
                                                           'scheduled_at', 'held');

-- labels: a link added or removed is a change on the lead, and the row names the label.
create or replace function public.crm_lead_label_audit() returns trigger
language plpgsql security definer set search_path = public
as $fn$
declare
  v_uid uuid := auth.uid();
  v_name text;
begin
  select coalesce(l.name, l.id::text) into v_name from public.labels l
   where l.id = coalesce(new.label_id, old.label_id);

  insert into public.lead_events (lead_id, event_type, actor_id, field, old_value, new_value,
                                  from_value, to_value)
  values (coalesce(new.lead_id, old.lead_id), 'field', v_uid, 'label',
          case when tg_op = 'DELETE' then v_name end,
          case when tg_op = 'INSERT' then v_name end,
          case when tg_op = 'DELETE' then v_name end,
          case when tg_op = 'INSERT' then v_name end);
  return coalesce(new, old);
end $fn$;

revoke execute on function public.crm_lead_label_audit() from public, anon, authenticated;

drop trigger if exists lead_labels_audit on public.lead_labels;
create trigger lead_labels_audit
  after insert or delete on public.lead_labels
  for each row execute function public.crm_lead_label_audit();

-- The split is not here: a split change already writes sale_split_history with the old
-- and the new percentages and amounts (0094), which is the record S-DEAL-01.R2 asks for.
-- A second row in lead_events would be the same change recorded twice.

-- ---- 4. logged_by is the person who did it ------------------------------------
-- LLD-330, S-PIPE-14.R1. Forced on insert, not refused: the import path is a signed-in
-- person too, so their uid is the importer and forcing it is right there as well. The
-- one exception is a write with no auth context (service_role), where auth.uid() is null;
-- that row keeps whatever it was given rather than failing.
create or replace function public.crm_leads_force_logged_by() returns trigger
language plpgsql security definer set search_path = public
as $fn$
declare
  v_uid uuid := auth.uid();
begin
  if v_uid is not null then
    new.logged_by := v_uid;   -- forced: the caller's uid, whatever the client sent
  end if;
  return new;
end $fn$;

revoke execute on function public.crm_leads_force_logged_by() from public, anon, authenticated;

drop trigger if exists leads_force_logged_by on public.leads;
create trigger leads_force_logged_by
  before insert on public.leads
  for each row execute function public.crm_leads_force_logged_by();

commit;

-- ============================================================================
-- Not in this file
--
-- attendance.distance_m and the write at punch time (LLD-283, O-ATT-01.R1): the column
-- exists from 0121, but the write belongs inside crm_attendance_punch, which is live and
-- in no file here. That body has to be recovered the way 0125 recovered the five, and
-- the write goes into the recovered body rather than into a trigger invented around it.
-- ============================================================================

-- reverse
-- begin;
--   drop trigger if exists leads_force_logged_by on public.leads;
--   drop trigger if exists lead_labels_audit on public.lead_labels;
--   drop trigger if exists meetings_field_audit on public.meetings;
--   drop trigger if exists lead_state_field_audit on public.lead_state;
--   drop trigger if exists leads_field_audit on public.leads;
--   drop function if exists public.crm_lead_label_audit();
--   drop function if exists public.crm_lead_field_audit();
--   drop function if exists public.crm_leads_force_logged_by();
--   -- close_batch is restored by re-running 0125's block for it.
-- commit;
