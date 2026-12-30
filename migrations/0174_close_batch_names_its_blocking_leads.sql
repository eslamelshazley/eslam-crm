-- ============================================================================
-- 0174_close_batch_names_its_blocking_leads.sql
--
-- Status: applied on the scratch chain only. Not deployed, not pushed.
--
-- What it does
--   Three things in the batch family:
--   * close_batch keeps its «لسه فيه N ليد من غير نتيجة» sentence and adds the code
--     close_open_leads and the blocking lead names to the exception detail, so the app
--     can stop parsing Arabic out of a message.
--   * close_batch's other refusal, for a batch that is not open, becomes
--     refused:batch_not_open.
--   * pull_batch's "you already have a batch open" refusal becomes
--     refused:pull_open_batch, which is the design's name for it.
--
-- Closes
--   LLD-463  close_open_leads, in the shape the app can adopt without breaking
--   LLD-479  batch_not_open
--   LLD-1004 pull_open_batch
--
-- Corrects 0171: that file gave pull_batch's refusal the token batch_not_open. The
-- design has two different refusals here — a pull while a batch is open is
-- pull_open_batch, and acting on a batch that is not open is batch_not_open — so 0171
-- was half right and this file puts each token where it belongs.
--
-- Design references
--   S-PIPE-03.R1, S-PIPE-01.R2, 0125 and 0153 headers
--
-- Dependencies
--   0125 (close_batch), 0171 (pull_batch as it stands)
--
-- Behaviour changes to check before deploy
--   1. The «لسه فيه» message is byte-identical, so app.js:3886 keeps working exactly
--      as it does now. Only the detail is new.
--   2. A close on a batch that is not open, and a pull while a batch is open, now raise
--      codes instead of the first one's sentence and the other's old token.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- LLD-463, LLD-479 — close_batch
-- ----------------------------------------------------------------------------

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
    raise exception 'مش مسموح تقفل السحبة دي';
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
    raise exception 'لسه فيه % ليد من غير نتيجة: %', v_open, coalesce(v_names, '')
      using errcode = 'P0001',
            detail = format('code=close_open_leads; open=%s; leads=%s', v_open, coalesce(v_names, ''));
  end if;

  update public.batches set status = 'closed', closed_at = now() where id = p_batch;
  update public.batch_leads set closed_at = now() where batch_id = p_batch and closed_at is null;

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

-- ----------------------------------------------------------------------------
-- LLD-1004 — pull_batch
-- ----------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.pull_batch()
 RETURNS TABLE(lead_id uuid, full_name text, phone_e164 text, project text, status_code text)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_me uuid := auth.uid();
  v_role text;
  v_open uuid;
  v_batch uuid;
  v_ids uuid[];
  v_size int;
begin
  if v_me is null then
    raise exception 'refused:%', 'not_authenticated' using errcode = 'P0001';   -- LLD-1001
  end if;

  select role_code into v_role from public.profiles where id = v_me;
  if coalesce(v_role, '') <> 'seller' then
    raise exception 'refused:%', 'not_yours' using errcode = 'P0001';            -- LLD-1001
  end if;

  select id into v_open from public.batches where seller_id = v_me and status = 'open' limit 1;
  if v_open is not null then
    raise exception 'refused:%', 'pull_open_batch';
  end if;

  select coalesce(batch_size, 10) into v_size from public.settings where id = 1;
  v_size := greatest(1, least(coalesce(v_size, 10), 50));

  /* 0636: الليد اللي في تبريد (pool_clock_at لسه في المستقبل) مش بيتسحب */
  select array_agg(id) into v_ids from (
    select p.id
      from public.lead_pool p
      join public.leads l on l.id = p.id
     where not coalesce(l.is_test, false)
       and (l.pool_clock_at is null or l.pool_clock_at <= now())
       and not exists (select 1 from public.batch_leads bl
                        where bl.lead_id = l.id and bl.closed_at is null)
     order by p.entered_at asc
     limit v_size
  ) t;

  if v_ids is null or array_length(v_ids, 1) = 0 then
    raise exception 'البول فاضي، مفيش ليدز متاحة';
  end if;

  insert into public.batches (seller_id, status, size, opened_at)
  values (v_me, 'open', array_length(v_ids, 1), now())
  returning id into v_batch;

  insert into public.batch_leads (batch_id, lead_id, added_at)
  select v_batch, unnest(v_ids), now();

  /* LLD-506, LLD-890: the owner write is crm_claim_leads, not an inline update.
     One statement moves the set or none of it, it clears pool_flag, and it sets the
     pool clock the design reads (pool_clock_at, private_pool_until) instead of
     locked_until, which the design retires (0150). */
  perform public.crm_claim_leads(v_ids, v_me, 'pull', null);

  return query
    select l.id, l.full_name, l.phone_e164, l.project, coalesce(s.status_code, 'new')
      from public.leads l
      left join public.lead_state s on s.lead_id = l.id
     where l.id = any(v_ids);
end $function$;

-- ============================================================================
-- reverse
--
--   re-apply 0125:110-190 for close_batch and 0171 for pull_batch's token.
-- ============================================================================
