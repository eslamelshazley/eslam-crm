-- ============================================================================
-- 0152_labels_split_guard.sql
-- Status: applied on live, 2026-12-31.
-- What it does: refuses a forced write to a label's distribution with the code the
-- screen already shows, and lets the two roles the design gives the labels screen
-- reach it.
--   LLD-836   a team lead's forced write is refused `err.split_not_yours`
--             (O-PIPE-05.R6, O-PIPE-05.R7)
--   LLD-1161  a team lead has no control, and a forced write is refused
--             `err.split_not_yours`
-- Where the write is: openLabelDist (app.js:8516, 8604) refuses a caller who is not
-- company-wide before it paints anything, then saves the label's distribution as a
-- `labels` update (app.js:8625) and a `routing` upsert per seller (app.js:8640). The
-- routing half now has its guard (0145, trg_routing_split). The label half had none,
-- and could not have one: `labels_write` is owner-only (0090:107), so a team lead's
-- forced write is stopped by the row policy with a generic denial and a head of
-- sales is stopped too, although the screen lets them save.
--
-- Two changes, and the second is what makes the first reachable:
--   1. `labels_write` becomes `is_staff()` for all, which is the design's own row for
--      the table (LLD.md 3.2.2: labels insert, update, delete -> is_staff()). A team
--      lead may still create, rename and delete a label; that is not the split.
--   2. `trg_labels_split` refuses, with `refused:split_not_yours`, any change to the
--      three columns that carry the distribution — dist_mode, dist_seller_id, auto —
--      by a caller who is not company-wide. On insert the same three are refused when
--      they are set at all.
-- Behaviour change to check: a team lead and a head of sales could not write the
-- `labels` table at all before this file (owner only). After it, a team lead can
-- rename a label and still cannot touch its distribution; a head of sales can save
-- the distribution, which the screen has been offering them all along.
-- ============================================================================

begin;

drop policy if exists labels_write on public.labels;
create policy labels_write on public.labels for all to authenticated
  using (public.is_staff())
  with check (public.is_staff());

create or replace function public.crm_labels_split_guard()
returns trigger
language plpgsql
security definer
set search_path = public
as $fn$
begin
  if public.is_company_wide() then
    return new;
  end if;

  if tg_op = 'INSERT' then
    if coalesce(new.dist_mode, 'none') <> 'none'
       or new.dist_seller_id is not null
       or coalesce(new.auto, false) then
      raise exception 'refused:%', 'split_not_yours' using errcode = 'P0001';
    end if;
    return new;
  end if;

  if new.dist_mode is distinct from old.dist_mode
     or new.dist_seller_id is distinct from old.dist_seller_id
     or new.auto is distinct from old.auto then
    raise exception 'refused:%', 'split_not_yours' using errcode = 'P0001';
  end if;

  return new;
end $fn$;

drop trigger if exists trg_labels_split on public.labels;
create trigger trg_labels_split
  before insert or update on public.labels
  for each row execute function public.crm_labels_split_guard();

commit;

-- reverse
-- begin;
--   drop trigger if exists trg_labels_split on public.labels;
--   drop function if exists public.crm_labels_split_guard();
--   drop policy if exists labels_write on public.labels;
--   create policy labels_write on public.labels for all to authenticated
--     using (public.is_owner()) with check (public.is_owner());
-- commit;
