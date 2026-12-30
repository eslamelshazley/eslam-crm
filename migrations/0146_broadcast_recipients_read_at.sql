-- ============================================================================
-- 0146_broadcast_recipients_read_at.sql
-- Status: applied on live, 2026-12-31.
-- What it does: lets a recipient mark a broadcast read, and lets them change nothing
-- else on the row.
--   LLD-390  `broadcast_recipients` update: `user_id = auth.uid()` — the `read_at`
--             mark only, guarded by a trigger (S-BCAST-03.R1)
-- Live today the table has one policy, `brec_select` (0128:243), and no update
-- policy, so a recipient cannot set `read_at` at all: the unread badge cannot clear.
-- The guard is the second half of the row. A policy can see the row but not the
-- column, so the policy admits the recipient and the trigger refuses any change to
-- broadcast_id or user_id. read_at itself is not constrained: a recipient may set it
-- and clear it.
-- ============================================================================

begin;

drop policy if exists brec_update_read_at on public.broadcast_recipients;
create policy brec_update_read_at on public.broadcast_recipients for update to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

create or replace function public.crm_broadcast_recipient_guard()
returns trigger
language plpgsql
security definer
set search_path = public
as $fn$
begin
  if new.broadcast_id is distinct from old.broadcast_id
     or new.user_id is distinct from old.user_id then
    raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
  end if;
  return new;
end $fn$;

drop trigger if exists trg_broadcast_recipient_guard on public.broadcast_recipients;
create trigger trg_broadcast_recipient_guard
  before update on public.broadcast_recipients
  for each row execute function public.crm_broadcast_recipient_guard();

commit;

-- reverse
-- begin;
--   drop trigger if exists trg_broadcast_recipient_guard on public.broadcast_recipients;
--   drop function if exists public.crm_broadcast_recipient_guard();
--   drop policy if exists brec_update_read_at on public.broadcast_recipients;
-- commit;
