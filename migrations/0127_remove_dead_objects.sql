-- ============================================================================
-- 0127_remove_dead_objects.sql
-- Applied: not applied — written 2026-12-30, waiting on the owner.
-- Status: applied on live, 2026-12-31.
-- What it does: removes the two functions in migrations/ that no LLD rule names and
-- that no code calls: crm_resale_interests and crm_delete_client_deal. The third dead
-- object, the policy_backup table, is in the file but commented out, because dropping
-- it also drops the only rollback copy of the pre-rewrite policies (see the block at
-- the end) and that is the owner's decision, not a cleanup.
-- Schema change: two drops. No column, no policy, no grant, no data is touched.
-- Design link: none. That is the finding: the reverse map over migrations/*.sql and
-- sql/*.sql at 745be45 found both functions with no LLD id, and grepping the shipped
-- js and every other SQL file found no caller for either.
-- ============================================================================
--
-- How each was established dead, so nobody has to redo it:
--
--   crm_resale_interests(uuid)   defined 0090_policy_rewrite.sql:132, granted to
--     authenticated at 0090:152. No caller in app.js, crm-*.js or crm-export.js, and no
--     reference in any other SQL file. app.js reads the resale_interests table directly
--     (5637 insert, 5760 select, 6140 insert, 6199 insert) and crm-intake.js reads it at
--     1687, so the function's own reader was bypassed rather than wired.
--     The alternative to dropping it is to move those four client reads onto it, which is
--     a screen change and a different decision.
--
--   crm_delete_client_deal(uuid) defined 0102b_client_deals.sql:190. Same evidence: no
--     caller in any js file, no reference in any SQL file. Note that 0102b:29 documents
--     it as part of the surface ("remove a wrong one, company-wide, soft delete,
--     audited"), so the capability was designed and the control was never built. Dropping
--     it closes the object; wiring a delete control on the client-deals screen is the
--     other way to close it, and it needs a decision about who may delete.
--
-- Neither drop is reversible from this repository: the bodies are in 0090 and 0102b, so
-- the reverse is to re-run those two files, which also re-creates everything else they
-- carry. That is the reason the two drops are one migration and not two.
-- ============================================================================

begin;

-- 1. the resale-interests reader nobody calls ---------------------------------
drop function if exists public.crm_resale_interests(uuid);

-- 2. the client-deal delete nobody calls --------------------------------------
drop function if exists public.crm_delete_client_deal(uuid);

-- 3. the policy rewrite's backup copy — a decision, so it stays ----------------
-- 0090_policy_rewrite.sql:25 created public.policy_backup and 0090:38 filled it with
-- every policy as it stood before the rewrite. Nothing reads it at run time, which is
-- why it is on the dead list, but 0090:168 names it as the reverse path ("restore every
-- policy from public.policy_backup, then ..."), so it is the only copy of the old
-- policies in existence. Dropping it is safe for the running system and unsafe for the
-- rollback. Owner's call. Uncomment to drop:
--
-- drop table if exists public.policy_backup;

commit;

-- ============================================================================
-- Not SQL, and therefore not in this file: the three files marked superseded that sit
-- in migrations/ and would run on any rebuild that globs the folder.
--
--   migrations/0092_lead_attribution.superseded-draft.sql
--   migrations/0098_suite_status_cases.superseded.sql
--   migrations/0099_freelancer_and_closed_deals.superseded.sql
--
-- Moving them out of the folder is a file operation for whoever owns the tree:
--   mkdir -p docs/superseded
--   git mv migrations/0092_lead_attribution.superseded-draft.sql docs/superseded/
--   git mv migrations/0098_suite_status_cases.superseded.sql      docs/superseded/
--   git mv migrations/0099_freelancer_and_closed_deals.superseded.sql docs/superseded/
--
-- Order matters, and this is the one hazard in that move. Comparing the objects created
-- in the three files against every non-superseded migration and sql/ file, exactly three
-- objects exist only in a superseded file: the audit_log policies audit_read and
-- audit_write, and the index audit_log_target, all three in 0099. Their live replacement
-- is 0123_audit_log.sql (the table, two indexes and audit_read_distribution), which is
-- itself still pending deploy. So the order is: apply 0123 first, then move the three
-- files. Moving them before 0123 leaves a fresh chain with no audit_log DDL and no
-- policy on it.
-- ============================================================================
