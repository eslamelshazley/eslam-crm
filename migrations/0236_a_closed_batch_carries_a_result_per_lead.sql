-- ============================================================================
-- Renumbered 0231 -> 0236 on 31 December 2026: it was written in the lld-db-open bundle
-- (72f22d8), where its number collided with a file on main. The SQL below is byte-identical to
-- the bundle's file (md5 e5ffc079a31c27b96b88220646d6090b); only this note and the closing ledger block are new. The block
-- frees the old number from the ledger, and only if the row it finds is these exact bytes.
-- 0236_a_closed_batch_carries_a_result_per_lead.sql
-- Status: new, not applied
-- What it does: writes each lead's result into batch_leads.result when the batch closes.
-- 0139 added the column and 0165 writes it on a release, but close_batch closed the rows with
-- closed_at alone (0125:168), so a closed batch carried no result per lead - the per-batch
-- history the close is meant to keep.
-- The result written is the lead's stored status at the moment of the close. A lead with no
-- lead_state row gets null, which the column allows and its foreign key accepts.
-- The app still groups the history by attempts.batch_id (app.js:3956); that read stays where it
-- is and this file does not touch it.
-- Closes: LLD-1042, LLD-048's column finally filled by the close.
-- Design references: LLD-048, LLD-137, S-PIPE-02.R2, LLD-1042
-- Dependencies: 0139 (the column), 0125 (the installed close_batch), 0174
-- Behaviour changes to check before deploy: a close now writes one column per row it closes.
-- Nothing reads it yet on the database side; the app's read is unchanged.
-- Reverse: 0174's close_batch, applied again.
-- Selects that would block it: none - a function is replaced.
--   select count(*) from public.batch_leads where closed_at is not null and result is null;
-- ============================================================================

begin;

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
    -- LLD-479: the design's code for a batch that is not open; nothing in app.js reads
    -- this sentence, so it can become the code outright.
    raise exception 'refused:%', 'batch_not_open' using errcode = 'P0001';
  end if;
  if not (v_seller = v_caller or public.is_owner()
          or (public.is_team_lead() and exists (select 1 from public.profiles where id = v_seller and team_lead_id = v_caller))
          or exists (select 1 from public.profiles where id = v_caller and role_code = 'head_of_sales')) then
    raise exception 'refused:%', 'batch_not_yours' using errcode = 'P0001';
  end if;

  select * into v_cfg from public.settings where id = 1;

  select count(*) into v_open
  from public.batch_leads bl
  join public.lead_state ls on ls.lead_id = bl.lead_id
  where bl.batch_id = p_batch
    and ls.status_code = 'new'
    and (select attempt_count from public.leads l where l.id = bl.lead_id) < v_cfg.max_attempts;

  if v_open > 0 then
    select string_agg(coalesce(nullif(btrim(l.full_name), ''), l.phone_e164), ' · ')
      into v_names
      from (
        select bl.lead_id
          from public.batch_leads bl
          join public.lead_state ls on ls.lead_id = bl.lead_id
         where bl.batch_id = p_batch
           and ls.status_code = 'new'
           and (select attempt_count from public.leads l2 where l2.id = bl.lead_id) < v_cfg.max_attempts
         order by bl.added_at
         limit 12
      ) o
      join public.leads l on l.id = o.lead_id;

    -- LLD-463: the sentence stays exactly as it is, because app.js:3886 tests it for
    -- «لسه فيه» and paints the blocking list from it. The code and the names ride in
    -- the detail instead, so the app can match a code and read the names when it is
    -- ready to stop parsing Arabic out of a message.
    raise exception 'refused:%', 'close_open_leads'
      using errcode = 'P0001',
            detail = format('open=%s; leads=%s', v_open, coalesce(v_names, ''));
  end if;

  update public.batches set status = 'closed', closed_at = now() where id = p_batch;
  /* LLD-1042: the close writes each lead's result into batch_leads.result, the column 0139
     added and nothing filled. The result is the lead's stored status at the moment of the
     close; a lead with no lead_state row gets null, which the column allows. The app still
     groups the history by attempts.batch_id (app.js:3956) - that read is the app's and is not
     changed here. */
  update public.batch_leads bl
     set closed_at = now(),
         result = (select ls.status_code from public.lead_state ls where ls.lead_id = bl.lead_id)
   where bl.batch_id = p_batch and bl.closed_at is null;

  update public.leads l
     set owner_id = null, locked_until = null
   where l.id in (
     select bl.lead_id from public.batch_leads bl
     join public.lead_state ls on ls.lead_id = bl.lead_id
     where bl.batch_id = p_batch
       and ls.status_code not in ('interested','qualified','meeting_set','meeting_held','won','lost','future_potential')
   );
  get diagnostics v_returned = row_count;

  insert into public.lead_events (lead_id, event_type, actor_id, batch_id)
  select bl.lead_id, 'batch_closed', v_caller, p_batch
  from public.batch_leads bl where bl.batch_id = p_batch;

  perform set_config('crm.internal', 'off', true);
  return v_returned;
end $function$;

commit;

-- ============================================================================
-- Free the old number, and only if this file is what holds it.
-- ============================================================================
do $ledger$
declare v_freed int := 0;
begin
  if to_regclass('public.migration_ledger') is null then
    raise notice 'no migration_ledger table here; nothing to free';
    return;
  end if;
  delete from public.migration_ledger
   where number = '0231' and md5 = 'e5ffc079a31c27b96b88220646d6090b' and filename = '0231_a_closed_batch_carries_a_result_per_lead.sql';
  get diagnostics v_freed = row_count;
  if v_freed = 1 then
    raise notice 'ledger: freed 0231, which held these exact bytes; 0236 will be recorded by the applier';
  else
    raise notice 'ledger: nothing freed at 0231 - it does not hold md5 e5ffc079a31c27b96b88220646d6090b. If it holds a different file, that file owns the number';
  end if;
end
$ledger$;
