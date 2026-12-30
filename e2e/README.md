# e2e — Playwright tests for the CRM

End-to-end tests that drive the real site in a real browser. Nothing here ships with the
app; the folder is for running and extending tests.

## Run it

```bash
cd e2e
npm install
npx playwright install chromium     # first time only
cp .env.example .env                # then fill in the account
npx playwright test
```

One line from the repo root:

```bash
cd e2e && npx playwright test
```

Against another address (a preview deploy, or a local server):

```bash
E2E_BASE_URL=http://127.0.0.1:8810 npx playwright test
```

One file, or with a browser you can watch:

```bash
npx playwright test tests/02-results.spec.ts
E2E_HEADED=1 npx playwright test
```

The command exits non-zero when anything fails, so CI is just the command.

### A clean clone, and a machine with no network

The tools are pinned exactly (`@playwright/test` 1.66.1, `typescript` 5.9.3, `@types/node`
22.20.8) and `package-lock.json` is committed, so `npm ci` installs the same tree every time.
Three things still come from outside the repository, and a runner that cannot get them cannot
run the suite:

- the packages: `npm ci` needs a network or an npm cache that already holds the locked
  versions (`npm ci --offline` works when the cache has them);
- the browser: `npx playwright install chromium` once per machine, or point
  `PLAYWRIGHT_BROWSERS_PATH` at a directory that already carries it;
- the account: `e2e/.env`, gitignored, never committed.

If a runner cannot install packages, ship it a prepared `node_modules` and browser directory.
Nothing in this folder can conjure either without a network.

### Who writes the generated files

`req/gen/*.spec.ts`, `test_map.json`, `coverage.md`, `coverage/coverage.json` and
`coverage/gen-summary.json` are written by one writer: the deploy agent, which regenerates
before every commit and pushes. A task that changes `hooks.json`, `hooks-alias.json`, the
scripts or a hand-written spec sends those and nothing else; carrying a regenerated copy
across at the same time makes two writers and a map that describes somebody's local tree
instead of the live build. Reading and measuring is still every agent's job — the audit, the
runnable row count and the covered/blocked split are reported as numbers, not as files.

### The harness register

`harness-cases.json` is the one file here that is hand-written rather than generated: it lists
the cases that name no requirement on purpose (a reachability check, a role's screens rendering,
a piece of UI no requirement states). Each entry carries the file, the exact case title and the
reason. `scripts/coverage.mjs` reads it, counts those rows as harness instead of as rows that
forgot their code, and refuses to write a map when a registered case is no longer in the tree.
Registering a case is not a way to silence a missing link: the reason has to say what the case
asserts and why no requirement carries it.

### Regeneration is part of the push

`req/gen/*.spec.ts`, `test_map.json` and `coverage.md` are generated:

```bash
node scripts/gen-cases.mjs     # rebuild the generated specs from hooks.json and the build
node scripts/coverage.mjs      # rebuild test_map.json and coverage.md from the case files
```

Both are deterministic apart from one `generated_at` field. A skip reason inside a generated
spec is a statement about the app in this tree: a build that adds, renames or removes an id or
a data-testid flips rows from gap to runnable or back. Run both before committing a change to
app.js and commit their output with it. `--check` exists on both and only holds against the
build it was generated from, which is why it is not a gate in CI.

## What comes out

- `e2e-report/html/` — the HTML report (`npx playwright show-report e2e-report/html`).
- `e2e-report/results.json` — the same results as JSON, for a machine to read pass/fail.
- `e2e-report/artifacts/<test>/` — for each failure: `failure.png`, `page.html` (the page
  exactly as it was) and `url.txt`.

## Env vars

| Variable | Needed | What it is |
| --- | --- | --- |
| `E2E_BASE_URL` | no | Site under test. Defaults to `https://eslam-crm.vercel.app`. |
| `E2E_SELLER_USERNAME` / `E2E_SELLER_PASSWORD` | yes | The seller account the suite signs in as. |
| `E2E_OWNER_USERNAME` / `E2E_OWNER_PASSWORD` | no | Owner-role account, used only by the CSV export test. Without it that test skips. |
| `E2E_WORKERS` | no | Parallel workers. Keep `1`: the tests share one account. |
| `E2E_ALLOW_PULL` | no | Set to `1` to let the batch test draw a batch. It moves real leads out of the general pool into the test account, so it is off by default. |
| `E2E_HEADED` | no | Set to `1` to watch the browser. |

Put them in `e2e/.env` (gitignored) or export them. No credential is ever committed.

**The suite writes real data on the account it signs in as**: it saves results, sets and
clears Do Not Call, and opens and closes lead panels. Use a dedicated QA seller account
whose leads are disposable, never the owner's account.

## Where things live

```
e2e/
  playwright.config.ts   base URL, reporters, timeouts, timezone
  fixtures.ts            the test/expect you import; saves screenshot + HTML on failure
  helpers.ts             everything a test needs: login, open a lead, pick a result,
                         read back which fields show, assert a field set, save, toasts
  expectations.ts        the approved field sets, one entry per result
  tests/                 one spec per area
```

## Adding a case

A new test should be a few lines. Import the fixtures and the helpers, skip when there is
no account, then say what you mean:

```ts
import { test, expect } from '../fixtures';
import { hasSeller, NO_SELLER, login, openLead, pickResult, expectFieldSet, saveResult, expectToast } from '../helpers';

test('ميتنج من غير مكان مايتحفظش', async ({ page }) => {
  test.skip(!hasSeller(), NO_SELLER);
  await login(page, 'seller');
  const { index } = await openLead(page);
  await pickResult(page, index, 'meeting_set');
  await saveResult(page, index, { status: 'meeting_set', meeting: new Date(Date.now() + 3600_000) });
  await expectToast(page, 'اتسجل');
});
```

Which file does a new case belong in? The one named for the area it covers:

| File | Area |
| --- | --- |
| `tests/00-smoke.spec.ts` | The login screen itself; needs no account. |
| `tests/01-auth.spec.ts` | Signing in and out, and what is left on the device afterwards. |
| `tests/02-results.spec.ts` | The result states, their field sets, and what Save refuses. |
| `tests/03-batch.spec.ts` | Drawing a batch, the open batch, and adding a client with the button (the new lead must be in the list at once and take a result). |
| `tests/04-dnc.spec.ts` | Do Not Call on and off. |
| `tests/05-tabs.spec.ts` | The follow-up, meeting and future-interest tabs. |
| `tests/06-calendar.spec.ts` | The calendar and opening a lead from an appointment. |
| `tests/07-csv.spec.ts` | CSV export. |

A new area gets a new file with the next number and the area in its name.


## Adding your own cases

Any `*.spec.ts` anywhere under `e2e/` runs — `tests/`, a new folder, a folder inside a
folder. The config scans `e2e/` for `**/*.spec.ts` and skips `node_modules`, `e2e-report`
and `test-results`, so a spec dropped in `e2e/extra/` or `e2e/claude/security/` is picked up
with no config change.

The shared modules live at the root of `e2e/`, so the import path depends on how deep the
file is:

```ts
// e2e/tests/anything.spec.ts          -> one folder down
import { test, expect } from '../fixtures';
import { login, openLead } from '../helpers';

// e2e/extra/anything.spec.ts          -> same depth, same paths
// e2e/claude/deep/anything.spec.ts    -> two folders down
import { test, expect } from '../../fixtures';
import { login, openLead } from '../../helpers';
```

A file is a few lines on top of the helpers:

```ts
import { test, expect } from '../fixtures';
import { hasSeller, NO_SELLER, login, openLead, saveResult, expectToast } from '../helpers';

test('حفظ نتيجة جديدة', async ({ page }) => {
  test.skip(!hasSeller(), NO_SELLER);
  await login(page, 'seller');
  const { index } = await openLead(page);
  await saveResult(page, index, { status: 'new', note: 'من الاختبار' });
  await expectToast(page, 'اتسجل');
});
```

What the helpers give you (`e2e/helpers.ts`):

| Helper | What it does |
| --- | --- |
| `login(page, 'seller' \| 'owner')` | signs in with the env credentials |
| `logout(page)` | opens the avatar menu and signs out |
| `openRail(page, key)` / `openSubTab(page, key)` | moves around the seller app |
| `openLead(page)` | opens the first lead, returns `{ panel, index, row }` |
| `openLeadByPhone(page, phone)` | opens a named lead |
| `pickResult(page, index, code)` | chooses a result in the open panel |
| `saveResult(page, index, {status, note, callback, meeting, dnc})` | fills and saves |
| `visibleFields(page, index)` | the field keys actually showing |
| `expectFieldSet(page, index, code)` | asserts against `expectations.ts` |
| `expectMeetboxFollowsMeeting(page, index, code)` | the meeting box rule |
| `expectOwnLead(page, index)` | fails unless the lead belongs to the signed-in account |
| `expectToast(page, text)` | the toast text |
| `setLang(page, 'ar' \| 'en')` / `expectLanguage(page, lang)` | switch language, then assert every visible label is in it |
| `localDateTime(date)` / `inHours(n)` | values for the date inputs |

Field sets live in `e2e/expectations.ts`, one entry per result — a new field is one line there.

## Adding a field to a result

Edit its entry in `expectations.ts` — that is the only place the field sets live:

```ts
interested: { code: 'interested', label: 'فولو',
  shown: [...RICH, 'cbwrap', 'notewrap'],
  hidden: ['mtgwrap', 'rlwrap', 'fnwrap'] },
```

A brand-new field key is added once to `FIELD_KEYS` in the same file, and every
field-set assertion starts covering it.

## Notes

- Tests run one at a time by default (`E2E_WORKERS=1`) because they share one account.
- Timezone is pinned to `Africa/Cairo` and the viewport to 1400×950 so screenshots and
  dates are comparable between runs.
- The suite drives the app the way a person does: real clicks and typing on the real UI,
  no database access and no shortcuts.

## Regression set

Cases that must pass on every fix carry the `@regression` tag: the core flows per role
(sign in, session, logout and its cache sweep, the approved result states, pulling and
closing a batch, do-not-call, the head-of-sales role) plus every case a shipped fix has
already touched (مردش and its undo, budget bands, the future-potential date).

    npm run test:regression     # npx playwright test --grep @regression   — 27 cases
    npm run test:full           # npx playwright test                      — everything

Report them as two lines, never one: the regression line says whether the fix broke
nothing, the full line says what else the app is doing today.

## Requirement coverage

`req/` mirrors the feature inventory: one spec per module H1-H8 and one case per
requirement code, so `--list` always shows all 164. requirements.json is the source of
truth and requirements.ts is generated from it.

    npm run test:coverage       # runs everything, writes coverage.md grouped by H1-H8

Every code comes out as passed, failed, skipped or NO TEST. A code with no case that ran
is printed as NO TEST rather than quietly counted as fine.
