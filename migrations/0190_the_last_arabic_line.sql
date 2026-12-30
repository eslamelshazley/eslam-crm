-- ============================================================================
-- 0190_the_last_arabic_line.sql
--
-- Status: applied on the scratch chain only. Not deployed, not pushed.
--
-- What it does
--   crm_delete_client_deal still carries two Arabic refusals in 0102b:197 and :201.
--   On a database that has run 0127 it does not exist at all — 0127:44 drops it as a
--   dead object, which is why nothing calls it and why 0187 and 0188 never saw it.
--   This file replaces the function with codes *only where it still exists*, so a
--   database that has not run 0127 gets the fix and one that has is left alone rather
--   than having a dead function resurrected.
--
-- Closes
--   LLD-015  the last Arabic refusal in the tree, in the only shape that is honest
--            about the function being gone
--
-- Design references
--   LLD.md 4.11, 0127 (dead objects)
--
-- Dependencies
--   0102b (the function), 0127 (its removal)
--
-- Behaviour changes to check before deploy
--   1. On a database at 0127 or later: nothing. The function does not exist and this
--      file says so with a notice.
--   2. On a database before 0127: two refusals change from Arabic sentences to
--      refused:not_yours and refused:deal_not_found.
-- ============================================================================

do $$
begin
  if to_regprocedure('public.crm_delete_client_deal(uuid)') is null then
    raise notice 'crm_delete_client_deal was dropped by 0127:44; nothing to rewrite';
    return;
  end if;

  execute $f$
    create or replace function public.crm_delete_client_deal(p_id uuid)
    returns jsonb
    language plpgsql security definer set search_path = public
    as $body$
    declare
      v_me uuid := auth.uid();
      v_row public.client_deals;
    begin
      if v_me is null then
        raise exception 'refused:%', 'not_authenticated' using errcode = 'P0001';
      end if;
      if not public.is_company_wide() then
        raise exception 'refused:%', 'deal_not_yours' using errcode = 'P0001';
      end if;
      select * into v_row from public.client_deals where id = p_id and deleted_at is null;
      if v_row.id is null then
        raise exception 'refused:%', 'deal_not_found' using errcode = 'P0001';
      end if;

      update public.client_deals
         set deleted_at = now(), deleted_by = v_me
       where id = p_id;

      perform public.crm_audit_write(
        p_kind         => 'account',
        p_target_table => 'client_deals',
        p_target_id    => p_id,
        p_field        => 'delete',
        p_old          => v_row.client_phone,
        p_new          => null,
        p_meta         => jsonb_build_object('unit_no', v_row.unit_no, 'project', v_row.project,
                                             'price', v_row.price));

      return jsonb_build_object('id', p_id, 'deleted', true);
    end $body$;
  $f$;
end $$;

-- ============================================================================
-- reverse
--
--   re-apply 0102b:190-224 on a database that has not run 0127. On one that has, there
--   is nothing to reverse.
-- ============================================================================
