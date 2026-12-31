-- ============================================================================
-- 0237_the_qa_head_of_sales_holds_the_flag.sql
-- Status: applied on live, 2026-12-31.
-- What it does: gives the QA head of sales the standing the three accounts in 0225 have.
-- The suite drives 09-hos and the manager fallback as a head of sales, and the fourth hook
-- account is qahos@crm.local. 0225 flags three names and its guard stops the chain on any
-- is_qa row outside them, so the fourth account needs its own file rather than an edit to
-- a migration the ledger has already recorded.
--
-- The account is not made here. 0225's own note says why: an auth user is made by a signup,
-- not by a migration, and a password cannot live in a repository file. What a rebuild was
-- missing is the row, so this file makes sure that when the qahos account exists its profile
-- carries role_code head_of_sales and holds is_qa, and when the account does not exist it
-- says so and changes nothing. A database built from the chain still has no accounts at all,
-- which is what 0225 intends.
--
-- Idempotent: the second run updates the same row to the same values and the guard passes.
-- On a fresh database, after the chain and after the qahos@crm.local account exists:
--   re-run this file, or
--   update public.profiles set is_qa = true where lower(username) = 'qahos';
-- Design references: 0225 (the flag and its guard), LLD-741 area (profiles), A-AUTH-08.
-- ============================================================================

do $$
declare
  v_id uuid;
begin
  if to_regclass('auth.users') is null then
    raise notice '0237: no auth schema on this database; nothing to flag';
    return;
  end if;

  select u.id into v_id from auth.users u where lower(u.email) = 'qahos@crm.local' limit 1;

  if v_id is null then
    raise notice '0237: no qahos@crm.local account on this database; nothing to flag';
    return;
  end if;

  insert into public.profiles (id, full_name, username, role_code, is_qa)
  values (v_id, 'QA Head of Sales', 'qahos', 'head_of_sales', true)
  on conflict (id) do update
     set role_code  = 'head_of_sales',
         is_qa      = true,
         updated_at = now();

  update public.profiles
     set username = 'qahos'
   where id = v_id
     and coalesce(username, '') = '';
end $$;

-- ----------------------------------------------------------------------------
-- the guard: the flag reaches the four hook accounts and no one else
-- ----------------------------------------------------------------------------

do $$
declare
  n_stray int;
  n_named int;
  n_flag  int;
begin
  select count(*) into n_stray
    from public.profiles
   where is_qa
     and lower(coalesce(username, '')) not in ('qa', 'qaseed', 'qaowner', 'qahos');
  if n_stray > 0 then
    raise exception '% profile(s) hold is_qa without being one of the four test accounts', n_stray;
  end if;

  select count(*) into n_named from public.profiles where lower(coalesce(username, '')) = 'qahos';
  if n_named > 1 then
    raise exception '% profiles carry the username qahos; the gate cannot pick one', n_named;
  end if;
  if n_named = 1 then
    select count(*) into n_flag
      from public.profiles where lower(coalesce(username, '')) = 'qahos' and is_qa;
    if n_flag = 0 then
      raise exception 'the qahos profile exists but does not hold is_qa';
    end if;
  end if;
end $$;
