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
