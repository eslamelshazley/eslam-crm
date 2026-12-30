-- ============================================================================
-- 0197_the_test_objects_and_the_owner_guard.sql
--
-- Status: applied on the scratch chain only. Not deployed, not pushed.
--
-- What it does
--   1. Drops the permission matrix's test objects, pm_results and pm(), so a deploy
--      cannot carry them.
--   2. Closes the gap 0196's leads update policy opened. Before that policy there was
--      no direct staff path to a lead at all: every staff write went through a definer
--      function, and those functions are the only writers of owner_id (D5). With the
--      policy in place a direct update could move an owner and skip the assignment
--      function, its cap and cooling checks and its distribution audit row. The guard
--      now refuses an owner_id change unless internal() is set, which only the
--      assignment functions set.
--
-- Closes
--   LLD-331  an owner moves through the assignment functions and nowhere else
--
-- Design references
--   D5, S-PIPE-19.R1, S-PIPE-21.R1, O-AUDIT-04.R1
--
-- Dependencies
--   0196 (the policy and internal()), 0129 (the guard trigger), sql/60 (the test objects)
--
-- Behaviour changes to check before deploy
--   1. A staff update that changes owner_id directly is refused refused:lead_fields_locked.
--      crm_assign_lead, crm_claim_leads, crm_release_lead and the rest are unaffected:
--      they set crm.internal around the write, which is what internal() reads.
--   2. Dropping pm_results and pm() removes the matrix's results table. Running
--      sql/60 again recreates them.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- the test objects go
-- ----------------------------------------------------------------------------

drop function if exists public.pm(text, text, text, integer, integer);
drop function if exists public.pm(text, text, integer, integer);
drop table if exists public.pm_results;

-- ----------------------------------------------------------------------------
-- LLD-331 — the owner guard holds for staff too
-- ----------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.guard_lead_update()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin
  -- LLD-331: an owner moves through the assignment functions and nowhere else (D5).
  -- Before the leads update policy existed there was no direct path at all; now there
  -- is, so the guard has to hold for staff too, and internal() is what the assignment
  -- functions set.
  if new.owner_id is distinct from old.owner_id and not public.internal() then
    raise exception 'refused:%', 'lead_fields_locked' using errcode = 'P0001';
  end if;

  if auth.uid() is null or public.is_owner() or public.is_head_of_sales() or public.is_team_lead()
     or public.internal() then
    return new;
  end if;
  if new.owner_id is distinct from old.owner_id
     or new.locked_until is distinct from old.locked_until
     or new.list_id is distinct from old.list_id
     or new.phone_e164 is distinct from old.phone_e164
     or new.entered_at is distinct from old.entered_at then
    raise exception 'refused:%', 'lead_fields_locked' using errcode = 'P0001';
  end if;
  return new;
end;
$function$

-- ============================================================================
-- reverse
--
--   re-apply 0196:150-200 for guard_lead_update, whose owner check applies to sellers
--   only. The test objects come back by running sql/60_permission_matrix.sql.
-- ============================================================================
