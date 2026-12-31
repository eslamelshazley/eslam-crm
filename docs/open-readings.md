# Open readings

Questions and ordering facts that a person has to settle or know, kept here so the next run
does not have to rediscover them. A requirement question belongs here with the code it
touches; a case that changes state another case depends on belongs here with its name.

## Case order and side effects

- **S-NOTIF-02.R1-a** (e2e/req/h3-calendar-and-notifications.spec.ts) marks every notification
  on the qa account read, which is the action its requirement describes. Any case that needs an
  unread notice must run before it, or the seed must put the unread rows back. Written 31 Dec 2026.
- **A-SHELL-02.R3-a** (e2e/req/h1-access-and-shell.spec.ts) writes a phone and an email to the qa
  profile, asserts them, then writes the originals back in the same case. A run that dies between
  the two halves leaves the profile holding a throwaway number.
- **S-REQ-02.R2-a** (e2e/req/h4-resale-and-team.spec.ts) approves one real pending contact request
  so that it can then be refused a second time. It consumes a fixture: whatever needs a pending
  request on the qa seller's own unit should run before it.
- **A-SHELL-07.R3-a** intercepts `sw.js` with a worker whose cache names a newer build and asserts
  one reload. It cannot assert that the tab then shows the new build, because the served
  `index.html` in a test is still the old one; only a real deploy makes that half true.

## Fixtures added on 31 December 2026

- **test.test_seed_reminder(p_minutes)** and **test.test_reset_reminder(p_lead)** (migration 0263)
  exist so the reminder cases can put a meeting at a chosen distance from now. The seed writes a
  lead, its lead_state and a meeting on the caller, nothing else; the reset takes all three away.
  A case that seeds one and dies before its cleanup leaves a «QA reminder seed» lead behind.
- **S-LABEL-03.R4-a** writes a share split on the first label and then restores the label's
  previous mode and percentages in the same case. It writes routing rows, so a run that dies in
  the middle leaves that label split between two sellers.

## Settled

- **S-NOTIF-05.R2 · the reminder window.** Settled 31 December 2026 by the owner. The requirement
  says a reminder shows from fifteen minutes before an event until sixty minutes after it; the
  build fires once near the time and skips any event whose time has already passed unless it was
  snoozed (`checkMeetings`: `mins <= 0 && mode !== 'snooze'` returns). The build is right: a
  reminder for a meeting that is already over tells him something he knows. So the row now reads
  "once, near the time, and it does not chase a time that has passed", S-NOTIF-05.R3 keeps the
  honest half both agree on (a window that passed while the tab was closed produces nothing on
  reopen), and the sixty-minutes-after half is not a gap to close.
  The exception is deliberate and is the point of S-NOTIF-05.R4: a snoozed reminder does fire for
  a past time, because he asked to be reminded again. It looks like a contradiction of the rule
  above and is not one.

## The team lead

- **Migration 0264** adds `test.test_create_team_lead(username, password)`. It writes rows only: an
  auth user the app's sign-in accepts (email is `username@crm.local`) and a profile with
  `role_code='team_lead'`. It refuses to run twice on the same username, so it cannot quietly
  change the password of an account a case depends on. The password is a parameter and is in no
  file; whoever provisions the account runs the function once and puts the pair in `.env` as
  `E2E_TL_USERNAME` and `E2E_TL_PASSWORD`. Until then S-LABEL-03.R6-a skips and says so.
- **S-LABEL-03.R6-a does not perform the team-lead write.** It proves the mode and seller pickers
  are hidden from that role and that a non-100 total is refused with nothing written. The write
  itself is proven by S-LABEL-03.R4-a as the owner, because a team lead's share save cannot be
  undone from inside the suite: unchecking every seller is refused, and there is no delete hook
  for a routing row. A case that wrote one would leave a share on a real label for good.

## Decided 2026-12-31, by the owner through main

Each was decided by amending the requirement's wording rather than deleting the row: the row stays,
the sentence narrows to what the product does and should do, and a case asserts that. The decisions
are also in `e2e/requirements-atomic.json` under `decisions`, and in `e2e/open-readings.json`.

| row | what was open | what was decided | what changed |
| --- | --- | --- | --- |
| S-PIPE-22.R10 | A lead added with no source is stored with `source_text = «إدخال يدوي»`. Does that violate «adding the lead does not imply a source»? | No. «إدخال يدوي» says he typed the lead in himself; it names nobody and does not imply someone sent it to him. The default is intended. | `accept` amended. `req/p20-source-field.spec.ts` asserts the default, and the row closes. |
| O-AUDIT-02.R1 | The hook named `[data-testid=admin-audit-account]`, which is not an attribute: `crm-admin.js:1496` passes it to the audit table renderer as a cell value. Was a control meant to exist? | No. The audit table itself is the answer; the requirement is about the work being visible, not about a button. | `must` amended. Hook points at `[data-testid=admin-audit]` (`crm-admin.js:1414`), and the read-back is a row of `audit_log`, the same shape O-AUDIT-01.R3 and O-AUDIT-05.R1 already use. |
| O-AUDIT-03.R1 | Same, for `admin-audit-export`, `-dist` and `-settings` (`crm-admin.js:1501`, `:1521`, `:1527`). | Same: the table is the answer. | `must` amended, hook points at the table. |
| O-KPI-02.R2 | The M1 half (voided attempts left out of every count) could not be exercised: `attempts.voided_at` exists and the app filters on it in three places, but nothing in the migrations or the app writes it. | M1 is out of scope and no void path will be built for an attempt. An attempt is a call log, not money, which is why sales (0100, 0101) and payouts (0112, 0113) have void paths and attempts do not. The column is a leftover. | `must` and `accept` narrowed to M3. `req/p26-kpi.spec.ts` asserts a no-answer raises calls and not answered. |
| O-USERS-05.R4 | The team report was said to mark a deactivated account, and no marker existed in the build. | No new marker. The account state the build already returns is the marker: `crm_kpi_seller` in team scope returns `state` as `active` or `inactive` next to `full_name`. | `must` amended. `req/p25-users.spec.ts` asserts the deactivated account stays in the report with its state. |

## What the case counts mean

- **2,449 of 2,454 case rows name a requirement.** A row names one code, in its title; a case that
  names two requirements is one row and two links, and today no title does.
- **487 of those rows can run.** The rest are skipped at collection, almost all of them generated
  scaffolding parked on a requirement whose hook the build does not carry.
- **5 rows name no requirement at all**, and each is registered in `harness-cases.json` with the
  reason none states what it asserts. They are not coverage and are not counted as such.
- The requirement-side figure is separate: **269 of 351 requirements have at least one case that
  can run**. The two numbers answer different questions and must not be printed as one line.
