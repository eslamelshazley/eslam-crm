-- ============================================================================
-- 0186_the_resale_code_is_assigned.sql
--
-- Status: applied on the scratch chain only. Not deployed, not pushed.
--
-- What it does
--   resale_units.code is nullable text with a format check and nothing that writes it,
--   so a unit saved from the screen has no code and the row's rule ("the code comes
--   back from the server") has nothing behind it. A sequence and a before-insert
--   trigger assign RS-0001 upward when the caller does not supply one, and leave a
--   supplied code alone.
--
-- Closes
--   LLD-942  the resale unit's code is assigned by the server on insert
--
-- Design references
--   S-RESALE-02.R3, 2.3 (resale_units), the resale_units_code_fmt check
--
-- Dependencies
--   0120 (resale_units), 0081 (the format check this must satisfy)
--
-- Behaviour changes to check before deploy
--   1. A unit inserted without a code now gets one instead of null. A caller that
--      tested for a null code to mean "not yet saved" will not see one.
--   2. The sequence starts above the highest RS- number already in the table, so an
--      existing code is never reissued.
--   3. Two simultaneous inserts get two codes, because nextval is not transactional.
-- ============================================================================

create sequence if not exists public.resale_units_code_seq;

do $$
declare
  v_max integer;
begin
  select coalesce(max(nullif(regexp_replace(code, '\D', '', 'g'), '')::integer), 0)
    into v_max
    from public.resale_units
   where code ~ '^RS-[0-9]{4,}$';

  if v_max > 0 then
    perform setval('public.resale_units_code_seq', v_max, true);
  end if;
end $$;

create or replace function public.resale_units_code_assign()
returns trigger
language plpgsql
security definer
set search_path = public
as $fn$
begin
  if new.code is null or btrim(new.code) = '' then
    new.code := 'RS-' || lpad(nextval('public.resale_units_code_seq')::text, 4, '0');
  end if;
  return new;
end $fn$;

drop trigger if exists trg_resale_units_code on public.resale_units;
create trigger trg_resale_units_code
  before insert on public.resale_units
  for each row execute function public.resale_units_code_assign();

-- ============================================================================
-- reverse
--
--   drop trigger if exists trg_resale_units_code on public.resale_units;
--   drop function if exists public.resale_units_code_assign();
--   drop sequence if exists public.resale_units_code_seq;
-- ============================================================================
