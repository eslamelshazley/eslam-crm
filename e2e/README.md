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
