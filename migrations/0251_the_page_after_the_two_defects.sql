-- ============================================================================
-- 0251_the_page_after_the_two_defects.sql
-- Status: new, not applied
--
-- What it does
--   Sets the page to the numbers as they stand after four rows closed and two were measured
--   and failed: LLD layer 1,954 -> 1,957, the backward line from LLD to HLD 1,614/1,629 ->
--   1,617/1,629, and the code layer 1,297/1,293 -> 1,300/1,295.
--
-- Why the numbers moved
--   1. LLD-324 and LLD-1294 were amended to مفيش حاجه تتمسح rather than to a drop: the three
--      columns stay, nothing reads or writes them since 0228, and the backfills hold the
--      values elsewhere (0092 into logged_by, 0117 into the six meeting detail columns).
--   2. LLD-975 closed on the permission matrix's real run: 112 assertions, 0 failed, by role
--      H 28, O 26, S1 32, T1 26.
--   3. LLD-065 closed on the ledger case: 0110 and 0114 recorded with md5s, 0076 and 0079
--      absent.
--   4. LLD-991 does NOT close: its case, once scoped to #lead-panel[data-det=...], fails on
--      rp-dev, rp-with and rp-ag - the role-play block is a div.fld.rpbox with an h3, not a
--      fieldset.pbox with a legend. That is DEF-012, deferred by the owner's word that
--      software issues are handled afterwards, and the row is out of the count.
--
-- Numbering
--   Cut as 0251; 0250 was a draft of the same file and is superseded by this one. Nothing is
--   on main between 0242 and 0251.
--
-- Design references
--   A-SHELL-07.R1, 0242 (the numbers these replace), the owner's rulings of 31 Dec 2026.
--
-- Behaviour changes to check before deploy
--   1. Three rows' values and notes. No column, no policy, no view, no function.
--   2. Upserts by key.
-- ============================================================================

update public.traceability_layers
   set linked = 1957,
       note   = '1,957 complete of 1,968 measurable rows; 1,969 live, one guard outside the measure',
       updated_at = now()
 where layer = 'lld';

update public.traceability_links
   set covered = 1617,
       total   = 1629,
       note    = 'of the 1,629 LLD ids that have an HLD parent, 1,617 carry a counting link',
       updated_at = now()
 where key = 'lld_covering_hld';

update public.traceability_layers
   set items  = 1300,
       linked = 1295,
       note   = '1,300 distinct pointers on live rows; 1,295 reach a complete LLD row',
       updated_at = now()
 where layer = 'code';

-- ============================================================================
-- After applying:
--   select layer, items, linked, note from public.traceability_layers_public order by sort_order;
--   select sort_order, label, covered, total from public.traceability_links_public order by sort_order;
-- ============================================================================
