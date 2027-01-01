# Rebuild notes: what the new build must not repeat

Written from the live app and the live database (public schema: 58 tables, 675 columns, 6 views),
not from the migrations. Each item is something that exists in the old build today.

## Data model

1. **`leads` holds state that belongs to other tables.** 33 columns, and `pull_count`, `pool_flag`,
   `pool_entered_at`, `pool_clock_at`, `private_pool_until`, `closed_at`, `closed_by`,
   `closed_sale_id` sit next to `lead_state` and `lead_events`. One lead row changes in five places
   when a seller works it. In the new build the lead row is identity and ownership only; state
   transitions go in one event table.
2. **`settings` is one row of 31 columns, one column per rule.** Every new rule added a column and a
   migration. Use key/value rows so a rule is data, not schema.
3. **Status order lived in code.** The result picker order was an array in the app while the list
   itself is rows in `lead_status`. Order is now the `sort` column and the app reads it; the new
   build must have exactly one source for order, and it is data.
4. **Duplicate status rows.** "New" appeared twice in the picker, because two rows carried the same
   label. `lead_status.code` should be the only identity and the picker keys on it.

## Writes and history

5. **Writes made from the database editor leave `lead_events` with no actor.** 40 rows from today had
   an empty actor and were labelled `system: test cleanup`. Every write in the new build goes through
   the app, and the event row carries the actor, always.
6. **Test activity is mixed into production logs.** The backup log carries a red `failed` row from a
   test run of a job that was broken at the time. Tests write to their own log, or are marked as
   tests; a real backup log holds real backups only.

## Screens and doors

7. **Two doors for the same thing.** The KPI lived in the Data strip and in a KPI strip; modules had
   their own nav and also asked the shell; distribution had a nav entry with no screen behind it. One
   door per thing, and removing the extra door removes the code behind it.
8. **Hiding a section took shared controls with it.** Hiding the Lead details box for sellers also
   hid the label chips and "+ ليبل", because they were inside that box. A hidden section must not
   own anything a role still needs; controls live outside the section they do not belong to.
9. **Refusals reported as faults.** Closing a batch with open leads is a refusal the seller is meant
   to act on, but it was reported at fault severity, so every refusal rang a notification
   (`refused:close_open_leads`). Refusals are work, not faults: log them at info.
10. **Data values translated by the dictionary.** Label names went through the translation dictionary,
    so English mode printed Arabic for data. The dictionary translates interface words only; names,
    labels and places come from the row.
11. **One language at a time.** Arabic strings leaking into English mode is a defect class the owner
    notices. When a word is missing in English, add the English, never fall back silently.

## Front end

12. **Modules injecting `<style>` blocks.** Module styles loaded after the shared sheet beat it on
    mobile; check computed styles at phone width, not just desktop.
13. **Dark theme applied by patching selectors.** The dark theme is a block of overrides. In the new
    build the theme is variables from the start, so a new screen cannot arrive light-on-dark.

## Still to do in the old app (not rebuild items)

- The QA accounts need cleaning (duplicates: two "QA Team Lead", one "QA Test" / `qa`). A backup table
  `qa_cleanup_backup_20270101` was attempted and blocked by the editor's RLS prompt; the SQL editor
  also blocks deletes behind a destructive-query confirmation. Finish with a backup that exists
  first, then remove the duplicates in dependency order (a seller points at one of the team leads).
- Nameless leads: **0 of 113** today, so nothing to clean there.
