# Open readings, and the ones that were decided

A reading is a row where the requirement's sentence and the build disagreed about who does what,
and the disagreement was about intent rather than a defect a case could establish. Readings were
never settled by running something: they were put to the owner, and each one was decided by
amending the requirement's wording rather than deleting the row. The row stays, the sentence
narrows to what the product does and should do, and a case asserts that.

The live list is machine-readable in `e2e/open-readings.json` (readings still open, the decisions
already taken, and the harness notes). This file is the human log.

## Decided 2026-12-31, by the owner through main

| row | what was open | what was decided | what changed |
| --- | --- | --- | --- |
| S-PIPE-22.R10 | A lead added with no source is stored with `source_text = «إدخال يدوي»`. Does that violate «adding the lead does not imply a source»? | No. «إدخال يدوي» says he typed the lead in himself; it does not name a person and does not imply someone sent it to him. The default is intended. | `accept` amended to say the default is the expected value. `req/p20-source-field.spec.ts` asserts it, and the row closes. |
| O-AUDIT-02.R1 | The hook named `[data-testid=admin-audit-account]`, which is not an attribute: `crm-admin.js:1496` passes it to the audit table renderer as a cell value. Was a control meant to exist? | No. The audit table itself is the answer: the requirement is about the work being visible, not about a button. | `must` amended to say the table is the control. Hook points at `[data-testid=admin-audit]`. |
| O-AUDIT-03.R1 | Same, for `admin-audit-export`, `-dist` and `-settings` (`crm-admin.js:1501`, `:1521`, `:1527`). | Same: the table is the answer. | `must` amended, hook points at `[data-testid=admin-audit]`. |
| O-KPI-02.R2 | The sentence had two halves. The M1 half (voided attempts left out of every count) could not be exercised: `attempts.voided_at` exists and the app filters on it, but nothing in the migrations or the app writes it. | M1 is out of scope and no void path will be built for an attempt. An attempt is a call log, not money, which is why sales (0100, 0101) and payouts (0112, 0113) have void paths and attempts do not. `attempts.voided_at` is a leftover column. | `must` and `accept` narrowed to M3. `req/p26-kpi.spec.ts` asserts a no-answer raises calls and not answered. |
| O-USERS-05.R4 | The team report was said to mark a deactivated account, and no marker existed in the build. | No new marker. The account state the build already returns is the marker: `crm_kpi_seller` in team scope returns `state` as `active` or `inactive` next to `full_name`. | `must` amended to name that state. `req/p25-users.spec.ts` asserts the deactivated account stays in the report with its state. |

## Still open

Nothing. Every reading raised so far has been decided; the next one gets added to
`e2e/open-readings.json` with both sides written out in one line each, and is put to the owner the
same way.

## Harness notes worth keeping

- The local stack does not survive a pause: postgres, postgrest and the gateway all go, and
  `bash /workspace/harness/up.sh` has to be re-run before any spec. It comes back clean.
- `lead_status` has eleven codes; the follow-up result is «interested», not `follow_up`.
- `profiles` carries `profiles_username_format` (`^[a-z0-9._-]{3,32}$`) and the qa account's
  username is two characters, so any product function that updates that profile row fails on the
  constraint rather than on the rule under test. Cases that exercise those functions aim at a real
  seller.
- The test hooks answer only to the qa account; a case that needs to read the database while another
  role is signed in goes through PostgREST with the page's own token.
