-- ============================================================================
-- Renumbered 0228 -> 0233 on 31 December 2026: it was written in the lld-db-open bundle
-- (72f22d8), where its number collided with a file on main. The SQL below is byte-identical to
-- the bundle's file (md5 b5aaf342d7f88372f4989b0210099de7); only this note and the closing ledger block are new. The block
-- frees the old number from the ledger, and only if the row it finds is these exact bytes.
-- 0233_an_inactive_seller_pulls_nothing.sql
-- Status: new, not applied
-- What it does: closes the account test pull_batch never made. It read the caller's role_code
-- and refused anyone who was not a 'seller' (0179:194-197), and never looked at active or
-- deleted_at, so a disabled or deleted account holding the seller role could still pull a batch
-- of leads. O-USERS-05.R1 is explicit: an inactive seller pulls nothing, keeps the leads they
-- already hold until a manager redistributes them.
-- The role test stays first and unchanged; the account test follows it and raises the same
-- token, so nothing the client shows changes for a caller who was already refused.
-- Closes: LLD-1268, and the pull half of O-USERS-05.R1.
-- Design references: O-USERS-05.R1, S-PIPE-01.R1, LLD-1001
-- Dependencies: 0179 (the installed body this one is taken from)
-- Behaviour changes to check before deploy: an inactive or deleted seller's pull is refused
-- where it used to work. That is the requirement; it is not a regression.
-- Reverse: 0179's pull_batch, applied again.
-- Selects that would block it: none - a function is replaced.
--   select id, username, active, deleted_at from public.profiles
--    where role_code = 'seller' and (not coalesce(active,true) or deleted_at is not null);
-- ============================================================================

begin;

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
  v_active boolean;
  v_deleted_at timestamptz;
begin
  if v_me is null then
    raise exception 'refused:%', 'not_authenticated' using errcode = 'P0001';   -- LLD-1001
  end if;

  select role_code, coalesce(active, true), deleted_at
    into v_role, v_active, v_deleted_at
    from public.profiles where id = v_me;
  if coalesce(v_role, '') <> 'seller' then
    raise exception 'refused:%', 'not_yours' using errcode = 'P0001';            -- LLD-1001
  end if;
  /* LLD-1268: an inactive or deleted account pulls nothing. The role test above says the
     account is a seller; this one says the account is still a working seller, which is what
     O-USERS-05.R1 means by "an inactive seller pulls nothing". Same refusal token as the role
     test, so no client message changes. */
  if not coalesce(v_active, true) or v_deleted_at is not null then
    raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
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
       -- LLD-889: a lead that has used its rolling attempt allowance is not a
       -- candidate. Without this the pull hands out a lead the save would refuse.
       and (select count(*) from public.attempts a
             where a.lead_id = l.id
               and a.voided_at is null
               and a.attempted_at > now() - make_interval(days =>
                     coalesce((select coalesce(s.attempt_window_days, s.attempts_window_days, 3)
                                 from public.settings s where s.id = 1), 3)))
           < coalesce((select coalesce(s.attempt_cap, s.max_attempts, 3)
                         from public.settings s where s.id = 1), 3)
       and not exists (select 1 from public.batch_leads bl
                        where bl.lead_id = l.id and bl.closed_at is null)
     order by p.entered_at asc
     limit v_size
  ) t;

  if v_ids is null or array_length(v_ids, 1) = 0 then
    raise exception 'refused:%', 'pool_empty' using errcode = 'P0001';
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

revoke execute on function public.pull_batch() from public, anon;
grant execute on function public.pull_batch() to authenticated;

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
   where number = '0228' and md5 = 'b5aaf342d7f88372f4989b0210099de7' and filename = '0228_an_inactive_seller_pulls_nothing.sql';
  get diagnostics v_freed = row_count;
  if v_freed = 1 then
    raise notice 'ledger: freed 0228, which held these exact bytes; 0233 will be recorded by the applier';
  else
    raise notice 'ledger: nothing freed at 0228 - it does not hold md5 b5aaf342d7f88372f4989b0210099de7. If it holds a different file, that file owns the number';
  end if;
end
$ledger$;
