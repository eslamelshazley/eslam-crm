-- ============================================================================
-- 0210_the_sweep_resolves_the_period.sql
-- Status: applied on live, 2026-12-31.
-- What it does: crm_pool_sweep now resolves each lead's pool period from the owner's
-- profile, which is the second read the design gives it (4.20: `leads` where owner_id is
-- not null and private_pool_until < now(), `profiles` for the period resolution).
-- Before this the sweep trusted leads.private_pool_until alone. That column is written as
-- pool_clock_at + the period resolved at write time (design 2.3.1), so a seller whose
-- period is raised afterwards keeps a clock set by the old period and loses the lead early;
-- a period lowered afterwards keeps the lead past the new one. The resolved period is
-- crm_resolve_pool_days(owner) - the seller, then their team lead, then settings - and the
-- sweep now waits for it as well as for the stored clock.
-- The stored column stays the first filter, so the leads_sweep index still drives the pass
-- and a consistent row (the normal case) behaves exactly as before: private_pool_until is
-- already that sum.
-- Closes: LLD-552.
-- Design references: 4.20, S-PIPE-22.R1, S-PIPE-20.R4
-- Dependencies: 0160 (this body), 0194 (pool_days on profiles)
-- Behaviour changes to check before deploy: a lead whose owner's period was raised after
-- its clock was set is released later than it is today; one whose period was lowered is
-- released earlier. Nothing else moves.
-- Reverse: 0160's definition of the same function, applied again.
-- Selects that would block it: none - a read-only function is replaced. To see who the new
-- condition holds back:
--   select l.id, l.private_pool_until, l.pool_clock_at,
--          l.pool_clock_at + make_interval(days => public.crm_resolve_pool_days(l.owner_id)) as resolved_until
--     from public.leads l
--    where l.owner_id is not null and l.private_pool_until < now();
-- ============================================================================

begin;

create or replace function public.crm_pool_sweep(p_limit integer default 500)
returns jsonb
language plpgsql
security definer
set search_path = public
as $fn$
declare
  v_lock boolean;
  v_ids uuid[];
  v_scanned integer := 0;
  v_released integer := 0;
  v_res jsonb;
begin
  v_lock := pg_try_advisory_lock(hashtext('crm_pool_sweep')::bigint);
  if not v_lock then
    return jsonb_build_object('scanned', 0, 'released', 0, 'skipped', true);
  end if;

  begin
    select array_agg(t.id) into v_ids
      from (select l.id
              from public.leads l
             where l.owner_id is not null
               and l.private_pool_until is not null
               and l.private_pool_until < now()
               -- LLD-552: the period the design says to resolve from profiles, not only the
               -- clock that was set with the period as it stood then.
               and now() >= coalesce(l.pool_clock_at, l.private_pool_until)
                            + make_interval(days => public.crm_resolve_pool_days(l.owner_id))
               -- LLD-1053: a lead with a callback still ahead of it stays owned. The
               -- pool clock expiring is idleness, and a callback is an appointment.
               and not exists (select 1 from public.lead_state s
                                where s.lead_id = l.id
                                  and s.callback_at is not null
                                  and s.callback_at > now())
             order by l.private_pool_until
             limit greatest(1, coalesce(p_limit, 500))) t;

    v_scanned := coalesce(array_length(v_ids, 1), 0);

    /* one call, one statement per table, one audit row for the whole pass — not a
       release call per lead */
    if v_scanned > 0 then
      v_res := public.crm_release_leads(v_ids, 'sweep', 'pool clock expired');
      v_released := coalesce((v_res ->> 'released')::int, 0);
    end if;

    perform pg_advisory_unlock(hashtext('crm_pool_sweep')::bigint);
  exception when others then
    perform pg_advisory_unlock(hashtext('crm_pool_sweep')::bigint);
    raise;
  end;

  return jsonb_build_object('scanned', v_scanned, 'released', v_released, 'skipped', false);
end $fn$;

commit;
