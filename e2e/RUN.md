# Running the suite

## Command

    cd e2e
    npx playwright test                 # everything: the suite, then the login step
    npx playwright test --project=suite # the suite alone

Two projects, in order:

- `suite` — every spec except the login card, 2,514 cases.
- `login-hardening` — `tests/20-login-hardening.spec.ts`, 3 cases, which depends on `suite` and
  therefore starts only after it. It drives failed sign-ins; in the middle of the suite a locked
  account would leave every case behind it red on sign-in, which reads as a product failure and
  is the harness's own doing.

## Slices

There is no slice flag. A slice is a path or a grep, and either is safe because every case
opens the screen it needs:

    npx playwright test --project=suite req/gen/s-pipe.spec.ts
    npx playwright test --project=suite --grep '^S-PIPE'
    npx playwright test --project=suite req/gen          # every generated case
    npx playwright test --project=suite tests            # every hand-written case

Generated files live in `req/gen/`, one per area, named `s-pipe.spec.ts` for `S-PIPE`.

## Environment

The config reads `e2e/.env` or `e2e/.env.hos` if present, then the process environment.

| Name | Used for |
| --- | --- |
| `E2E_BASE_URL` | the app under test; defaults to the deployed URL in the config |
| `SUPABASE_URL`, `SUPABASE_ANON_KEY` | the project the app boots with; the pre-run seed and the oracle reads use these, falling back to the app's own config file |
| `E2E_SELLER_USERNAME`, `E2E_SELLER_PASSWORD` | the seller account the hand-written cases sign in as |
| `E2E_SEED_USERNAME`, `E2E_SEED_PASSWORD`, `E2E_SEED_EMAIL` | the account the oracle answers to (`qa`); every generated case and every fixture uses it. `E2E_SEED_EMAIL` defaults to `<user>@crm.local` |
| `E2E_OWNER_USERNAME`, `E2E_OWNER_PASSWORD` | the owner account, for rows read by the owner |
| `E2E_HOS_USERNAME`, `E2E_HOS_PASSWORD` | head of sales |
| `E2E_TL_USERNAME`, `E2E_TL_PASSWORD` | team lead |
| `E2E_DISABLED_USERNAME`, `E2E_DISABLED_PASSWORD` | a deactivated account, for the refusal rows |
| `E2E_WORKERS` | default 1: the cases share one account and one database |
| `E2E_HEADED` | run with a window |

If `E2E_SEED_*` is absent, the generated cases fall back to the seller account, and rows that
need the oracle's own permissions will fail for the harness's reason, not the product's.

## What the run does to the database

- `globalSetup` (`global-seed.ts`) signs in as the seed account and calls
  `test.test_seed_oracle_rows()`, which puts the marked rows into the tables the table
  read-backs stand on. It is idempotent: it removes its own markers first.
- `globalTeardown` (`global-reset.ts`) calls `test.test_reset_oracle_rows()`. It never throws,
  so a cleanup failure cannot hide the results; the next setup replaces its rows anyway.
- Individual rows name the fixture they need (`"seed"` in the hook table). It runs before the
  case signs in, and the file's `afterEach` undoes it whether the case passed or died.
- Cases also seed through `test.test_seed('batch_open' | 'lead_private_pool')`. Those are
  reset in the same `afterEach`.
- The run writes test rows into the database it points at. That is expected and accepted for
  this pass; the database is wiped and reloaded afterwards. **Point it at nothing you need.**

## Buckets

- `out-of-scope.json` — 6 rows: stress and the restore drill. Not run, by decision.
- `not-testable.json` — 3 rows: no screen, no control, nothing a case could assert.

## Reading a result

- A **skip** carries its reason in the case title. `recorded gap` means the row has no
  machine-checkable read-back yet; `unrendered` means the build does not paint the screen.
- A **failure** on "every selector in the hook is on screen" is a build question: the hook
  names a control the build does not carry.
- A **failure** naming `test_scalar`/`test_rows` is the oracle refusing a key: the migration
  that adds it is not applied.
- `e2e/verified-cases.json` holds the cases that were actually run and watched. A case that is
  runnable is not a case that passed.

## Known defects this run will show (not test work)

- `CRM_PEOPLE.renderLogs` is exported and nothing calls it: the distribution log screen is
  built and never mounted, so the `[data-kind=distribution]` rows fail on the screen.
- `CRM_REPORT.render` / `.open` are exported and nothing in `app.js` calls into `CRM_REPORT`:
  the report module has no mount point.
- The admin data tab (`admin-data-count`) is never opened; `app.js` mounts `CRM_ADMIN` for its
  kpi tab only.
- The team lead's data table paints plain `tr` rows with no row handle.
- `pool_days` has no caller (`S-PIPE-22.R6`): a team lead cannot set a per-seller pool window.
