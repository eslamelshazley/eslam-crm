-- ============================================================================
-- 0158_the_pool_view_and_the_english_status_name.sql
-- Status: applied on live, 2026-12-31.
-- What it does: two schema objects, one change each.
--   LLD-077  `lead_pool` redefined: the live view filters `locked_until` and a literal
--            list of seven statuses and reads neither `pool_clock_at` nor
--            `private_pool_until` nor the suppression list. The new definition reads
--            the clock the design actually runs on, the private pool window, the
--            blocked numbers, and `lead_status.behaviour` instead of the literal list
--            (D4, S-LEAD-21.R1).
--   LLD-112  `lead_status.name_en`: the design's 2.3.3 gives the table a bilingual
--            pair and the live table has `name_ar` only (0081:346-351).
--
-- Two deltas inside the view, both named because they change what a pull returns:
--   1. `has_resale` leads enter the pool. The live list excludes it; the design's D4
--      gives that result `behaviour = 'return'`, and the view now reads behaviour.
--   2. `pool_flag` is still not a filter. The column is NOT NULL DEFAULT false
--      (0081:379) and every lead sitting in the pool today carries false, because
--      nothing has ever set it on those rows; a view that required it would return an
--      empty pool and stop every pull on the first deploy. `owner_id is null` is what
--      the pool is, and it stays that until the live rows are re-flagged from
--      crm_release_lead, which does set the flag. That re-flag is a data step for the
--      owner, not something this file can do.
--
-- The English names are a fill, not an invention: `name_en` is added nullable, and a
-- value is written only where the design's own 2.3.3 table gives one. It gives none, so
-- the column is empty and the row is reported as needing his English labels rather than
-- me inventing eight.
-- ============================================================================

begin;

-- ---- LLD-077 ---------------------------------------------------------------
create or replace view public.lead_pool as
select l.id,
       l.full_name,
       l.phone_e164,
       l.project,
       l.entered_at,
       l.attempt_count
  from public.leads l
  left join public.lead_state s on s.lead_id = l.id
  left join public.lead_status ls on ls.code = coalesce(s.status_code, 'new')
 where l.owner_id is null
   and coalesce(l.is_dnc, false) = false
   and (l.pool_clock_at is null or l.pool_clock_at <= now())
   and (l.private_pool_until is null or l.private_pool_until <= now())
   and coalesce(ls.behaviour, 'return') = 'return'
   and not exists (select 1 from public.suppression sp where sp.phone_e164 = l.phone_e164)
   and not exists (select 1 from public.batch_leads bl
                    join public.batches b on b.id = bl.batch_id
                   where bl.lead_id = l.id and bl.closed_at is null and b.status = 'open')
   and not exists (select 1 from public.meetings m
                   where m.lead_id = l.id and m.scheduled_at > now());

-- ---- LLD-112 ---------------------------------------------------------------
alter table public.lead_status add column if not exists name_en text;

comment on column public.lead_status.name_en is
  'LLD-112: the English half of the pair. Added nullable; the eight English labels are the owner''s to give, and the app reads name_ar today.';

commit;

-- reverse
-- begin;
--   create or replace view public.lead_pool as  -- 0125:361-375, the live definition
--   alter table public.lead_status drop column if exists name_en;
-- commit;
