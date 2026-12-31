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
