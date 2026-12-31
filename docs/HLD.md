# High-Level Design: Brokerage CRM

Status: draft for review, 30 December 2026. No code, no deploy.
Audience: the person who will write the low-level design, then the build.


**Requirement codes, 31 December 2026.** The requirement set split 56 of its requirements and retired the old codes. Every citation of a retired code in this document has been rewritten to the parts the split created, and the old code is kept in parentheses beside them so a reader following an older note can still find the line. Source: `requirements.json` at the requirements head, its `retired` and `changeList` lists. 179 citations rewritten in this file.

## 1. How to read this document
Three inputs sit behind every statement here, and they are kept apart on purpose.

| Input | What it is | Where it comes from |
| --- | --- | --- |
| Requirements | What the system must do. Codes such as `S-PIPE-01.R5`, `S-PIPE-01.R6`, `S-PIPE-01.R7` (was `S-PIPE-01.R1`) are cited on every design statement. | `requirements.json` at the requirements head: 349 requirements, 162 sub-features, 27 areas, 8 modules `H1`-`H8`, definitions `D1`-`D9`, the permission matrix, and decisions `Q1`-`Q5` |
| The system as built | What exists today: schema, functions, screens. | `github.com/eslamelshazley/eslam-crm` at commit `67149a2`, the SQL in `sql/53`-`sql/59`, `app.js`, `sw.js`, `index.html`, `config.js`; the live app at https://eslam-crm.vercel.app |
| This design | The target the LLD is written against. | Sections 3 to 9 |

Section numbers are navigation only. The design unit is the rule id in `traceability.json`: every rule there has an HLD or LLD id of its own, and the ids are what the page, the code map and the test map key on. No section number in this document is an id.

Conventions:

- `A-AUTH-08.R4`, `A-AUTH-08.R5` (was `A-AUTH-08.R1`) style codes are requirement codes. `D1`-`D9` are the definitions in the requirement set. `M1`-`M9` are its metrics. `Q1`-`Q5` are its recorded decisions.
- **Live** marks something that exists in the repository or the database today. **New** marks something the target adds. **Partly** marks something that exists but does not meet the requirement.
- Requirement text is not restated here. Each statement points at the codes it serves, and the codes carry the wording.
- The set grew twice on 30 December, first with the `A-UI` area and `D8`, then with the `O-FREE` area and `D9`. Codes are stable across that work.

**What this document is for.** This document fixes the shape of the system at a level the LLD can be cut along: the roles and where their authority is enforced, the runtime components, the entities and their relationships, the module boundaries, the core flows, and the constraints that hold across all of them. It answers three questions the LLD would otherwise answer by accident: what runs where, what owns which data, and what a write is allowed to do in one transaction.

**What is in scope.**

- The eight modules `H1`-`H8` as the requirement set defines them, covering 349 requirements in 27 areas.
- The database, its access rules, its functions and its scheduled jobs.
- The web application, its install and cache behaviour, and its device storage.
- The operating surface: deploy, rollback, backup, retention.

## 2. Purpose and scope
The purpose and what is in scope are stated in section 1; this section holds what the document leaves out.

### 2.3 Out of scope
- Native iOS and Android apps. The installable web app is the delivery model (`A-SHELL-06.R1`).
- Telephony. The app opens a `tel:` link and a `wa.me` link and records what the seller did; it does not carry the call (`S-LEAD-15.R1`, `S-LEAD-16.R1`).
- Payroll and commission payout. Commission is computed and shown (`S-DEAL-01.R3`, `S-DEAL-01.R4` (was `S-DEAL-01.R2`)); moving money is not in the requirement set.
- Multi-company tenancy. One company, one database, one settings row.
- A marketing site, a public listing portal, or a customer-facing login.
- Data migration from any other CRM. The only intake is import and manual entry (`O-IMPORT-01` to `O-IMPORT-04`).
- The visual design system beyond the lead panel. The panel's boxes are specified (`D8`, `A-UI-01` to `A-UI-08`) and are designed here because they decide what the seller can reach without scrolling. The rest of the visual language is not.

## 3. Users, roles and where access is enforced
### 3.1 The four roles
| Code | Role | Scope of their data | Home | Notes |
| --- | --- | --- | --- | --- |
| `S` | Seller | Own leads only | Pipeline, batch tab | Works a batch, records results, holds a private pool |
| `T` | Team lead | Their team and themselves | Team pipeline | Reads the team's clients, distributes and reassigns inside the team, cannot change a result or a note (`O-PIPE-07.R4`, `O-PIPE-07.R5`, `O-PIPE-07.R6` (was `O-PIPE-07.R3`)) |
| `H` | Head of sales | Whole company | Management screens | Runs the numbers, owns campaign routing with the owner (`O-PIPE-05.R6`, `O-PIPE-05.R7` (was `O-PIPE-05.R2`)) |
| `O` | Owner | Whole company | Management screens plus admin | Users, import, distribution, settings, backup (`O-USERS`, `O-OPS`) |

The role lives on the profile row and decides three things: the screens the rail offers, the landing tab, and the scope the database applies (`A-AUTH-06.R1`, `A-AUTH-06.R2`). The rail is presentation only. The screen is never the gate (`A-AUTH-08.R4`, `A-AUTH-08.R5` (was `A-AUTH-08.R1`)).

**Live:** three role codes only, `seller`, `team_lead`, `owner`, with the owner seeing everything. There is no head-of-sales role and no separate management rail for it. **Target:** four roles, `H` distinct from `O` (`A-AUTH-06.R1`).

### 3.2 The permission matrix is a database contract
The matrix in the requirement set (14 data kinds by 8 operations, each cell read as seller / team lead / head of sales / owner) is the contract. Its acceptance rule is that a cell holds when it is forced, not when it is hidden (`A-AUTH-08.R2`).

The design enforces it in three layers, and each layer has a job the others cannot do.

| Layer | What it decides | Where it lives | Serves |
| --- | --- | --- | --- |
| Row-level security | Which rows a signed-in user may read or write, per table, per operation | Postgres policies on every table in `public` | `A-AUTH-08.R4`, `A-AUTH-08.R5` (was `A-AUTH-08.R1`), `A-AUTH-08.R2`, `O-PIPE-07.R1`, `O-PIPE-07.R2` |
| Function-level check | Whether this specific state change is allowed, for this caller, on this row, in this state | The first block of every state-changing function | `A-AUTH-08.R4`, `A-AUTH-08.R5` (was `A-AUTH-08.R1`) |
| Screen | Which controls are offered | The app | Nothing on its own |

Row-level security is the outer wall. It answers "can this person see this row at all", cheaply, for every read the app makes directly. It cannot answer "may this person move this lead to that result right now", because that depends on the old value, the caller's relation to the lead, the batch state and the clock. That is the function's job, and the function re-checks it even though the policy already passed. A function that trusts the policy is one `security definer` mistake away from letting a seller write another team's lead.

The helper predicates that policies are built from, all live today:

| Helper | Answers |
| --- | --- |
| `my_role()` | The caller's `role_code` |
| `is_owner()`, `is_team_lead()`, `is_staff()` | Role tests, `is_staff` meaning team lead and above |
| `in_my_team(lead_id)` | Whether the lead's owner reports to the caller |
| `can_view_lead(lead_id)` | The read predicate for one lead, used by policies and by the CIL photo bucket |
| `can_edit_lead_labels(lead_id)` | The label rule (`S-LEAD-19.R1`, `S-LEAD-19.R2`) |
| `seller_can_work(...)`, `crm_scope_ok(...)` | The write-side scope tests |
| `notif_push_enabled(event)` | Whether the caller has that phone switch on (`S-NOTIF-03.R6`, `S-NOTIF-03.R7` (was `S-NOTIF-03.R5`)) |

Three rules make this hold as the schema grows.

1. **Every table has RLS on, and no table is readable by `anon`.** A new table without a policy is a bug, not an omission.
2. **Every function that changes state is `security definer` with `set search_path = public`, and starts by resolving the caller and the row.** It raises on a mismatch instead of returning silently, except where the requirement names a refusal message.
3. **No function is executable by `PUBLIC` or `anon`.** `sql/56` revokes execute from `public` and `anon` on every function in `public`, then grants `authenticated` back function by function. New functions follow the same pattern: revoke both, grant `authenticated`, nothing else.

A team lead reads every client of their team: contact data, the result, the note, the attempt count, follow-ups and meetings, on the team pipeline screens (`O-PIPE-07.R1`). The same data for a seller outside the team is refused (`O-PIPE-07.R2`).

### 3.3 The internal flag
Some writes are the system's, not the user's: the routing function clearing an owner when a result releases a lead, a deleted account returning its leads to the pool (`O-USERS-03.R2`), a sweep returning a stale lead to the pool (`S-PIPE-22.R4`, `S-PIPE-22.R5`, `S-PIPE-22.R6`, `S-PIPE-22.R7`, `S-PIPE-22.R8` (was `S-PIPE-22.R1`)). Those writes must pass an ownership policy that would refuse a seller doing the same thing by hand.

The mechanism is a transaction-local setting, `crm.internal`, set to `on` around the write and back to `off` after (`sql/57`, `sql/59`). The ownership policy admits the write when the flag is on. The flag is set only inside a `security definer` function, is scoped to the transaction, and is never reachable from the client.

The LLD must keep this as the only bypass, name it once, and forbid any new use of it outside a function that a requirement authorises.

### 3.4 What the function-level check must cover
Every operation below is a state change with a rule attached. Each one is a function, not a table write from the app. The last column is the code that makes it a function.

| Operation | Rule the function enforces | Serves |
| --- | --- | --- |
| Save a result | Caller owns the lead or is staff in scope; status, attempt, meeting and DND change together | `S-LEAD-10.R1`, `A-AUTH-08.R4`, `A-AUTH-08.R5` (was `A-AUTH-08.R1`) |
| Pull a batch | Seller only, for themselves; skip blocked and cooling leads; respect the load cap; one batch at a time | `S-PIPE-01.R5`, `S-PIPE-01.R6`, `S-PIPE-01.R7` (was `S-PIPE-01.R1`), `S-PIPE-01.R4`, `D1`, `O-DIST-06.R2`, `O-DIST-06.R3`, `O-DIST-06.R4` (was `O-DIST-06.R1`) |
| Close a batch | Refuse while any lead has no result or attempt; release the rest in the same transaction | `S-PIPE-17.R1`, `S-PIPE-03.R3` |
| Assign a lead to a seller | The single assignment operation: owner, pull count, pool flag, claim. It never writes the source | `D5`, `O-PERF-02.R1`, `D3` |
| Return leads to the pool | Clear owner, reset result, clear callback, close the open batch row, notify | `O-DIST-02.R2` |
| Route campaign or label leads | Routing mode, shares, caps, skip inactive sellers | `S-LABEL-03.R4`, `S-LABEL-03.R5`, `S-LABEL-03.R6` (was `S-LABEL-03.R1`), `O-PIPE-05.R6`, `O-PIPE-05.R7` (was `O-PIPE-05.R2`) |
| Record a sale | Create once per lead, refuse a second, compute commission from the split | `S-DEAL-01.R1`, `S-DEAL-01.R3`, `S-DEAL-01.R4` (was `S-DEAL-01.R2`) |
| Record the freelancer's commission | Computed once, in the same function and transaction as the seller's, as its own amount that reduces neither the seller's commission nor the split | `O-FREE-03.R2`, `O-FREE-03.R3`, `O-FREE-03.R4` (was `O-FREE-03.R1`) |
| Decide a request | Lister or staff; refuse a second decision | `S-REQ-02.R3`, `S-REQ-02.R4`, `S-REQ-02.R5` (was `S-REQ-02.R1`), `S-REQ-02.R2` |
| Punch attendance | Geofence, one in and one out per day, lateness stored at write time | `S-ATT-01.R1`, `S-ATT-01.R2`, `O-ATT-02.R2` |
| Delete an account | Not self, not an owner; soft delete; return leads to the pool | `O-USERS-03.R4`, `O-USERS-03.R5` (was `O-USERS-03.R1`), `O-USERS-03.R2` |
| Purge retained data | 36 months from last activity, cascade to the rows that hang off the lead | `O-OPS-04.R1`, `D7` |

**Live:** the first five exist as functions (`crm_save_result`, `pull_batch`, `close_batch`, `crm_lead_result_routing`, `crm_return_to_pool`, `crm_route_leads`). A request decision is a direct table update from the app, guarded by policy only. There is no assignment function that every path calls, no sale function, no freelancer commission, no purge function, and no per-seller load cap. **Target:** one assignment function behind every path (`D5`), and a function behind each row of the table above.

### 3.5 The freelancer is not a role
A freelancer brings leads from outside the company and exists in one register: a name, a phone, and one commission term, either a percentage of the sale or a fixed amount per closed sale (`O-FREE-01.R2`, `O-FREE-01.R3` (was `O-FREE-01.R1`)). They never have an account, never sign in, hold no lead and record no attempt. The register and `profiles` do not overlap: a freelancer is never a user and a user is never a freelancer, and the permission matrix does not mention them (`O-FREE-06.R1`).

They are recorded on the lead at intake, shown read only in بيانات الليد beside the source and who logged it, and carried through to the sale, where the commission is computed once (`O-FREE-02.R2`, `O-FREE-02.R3`, `O-FREE-02.R4` (was `O-FREE-02.R1`), `O-FREE-03.R2`, `O-FREE-03.R3`, `O-FREE-03.R4` (was `O-FREE-03.R1`)). They are therefore a fact about a lead and about a sale, not a party who acts in the system.

## 4. Architecture
### 4.1 Components
| Component | What it is | What it owns | Serves |
| --- | --- | --- | --- |
| Web app | One static single-page app: `index.html`, `app.js`, `styles.css`, `i18n.js`, `config.js`, `sw.js`, `manifest.webmanifest`, three vendor libraries, icons | Screens, drafts, language, theme, the saved tab, the build number | `A-SHELL`, all seller and manager screens |
| Hosting | Vercel, static files, no server runtime | The files and the deploy | `A-SHELL-07.R2`, `A-SHELL-07.R3` (was `A-SHELL-07.R1`) |
| Auth | Supabase Auth, email and password | The session and the login identity | `A-AUTH-01`, `A-AUTH-07` |
| Database | Supabase Postgres, row-level security on every table | Every fact the business counts | everything |
| Functions | Postgres functions, `security definer`, the atomic operations | The state changes that must not half-happen | `A-AUTH-08.R4`, `A-AUTH-08.R5` (was `A-AUTH-08.R1`) |
| Triggers | Row triggers that write notifications and route leads | Notices and routing with no screen open | `S-NOTIF`, `S-LABEL-03`, `O-PIPE-05.R6`, `O-PIPE-05.R7` (was `O-PIPE-05.R2`) |
| Scheduled jobs | Jobs that run without a user: the private pool sweep, the push sender, the retention purge | Time-based state changes | `S-PIPE-22.R4`, `S-PIPE-22.R5`, `S-PIPE-22.R6`, `S-PIPE-22.R7`, `S-PIPE-22.R8` (was `S-PIPE-22.R1`), `S-NOTIF-04.R1`, `O-OPS-04.R1` |
| Edge function `admin-users` | The one piece of code outside the database, because creating a login needs the service key | Account creation, deletion, password reset | `O-USERS-01`, `O-USERS-02`, `O-USERS-03` |
| Storage bucket `cil` | CIL proof photos, private | One folder per lead, read gated by `can_view_lead` | `S-LEAD-12.R3`, `S-LEAD-12.R4` (was `S-LEAD-12.R2`) |
| Storage bucket `resale` | Unit photos, public link | The photo set on a unit card | `S-RESALE-02.R2` |
| Push | A service worker subscription per device, VAPID keys | Delivery of a notice to the phone | `S-NOTIF-04.R1` |

There is no API server of our own. The app talks to PostgREST and to functions over one origin, with the signed-in user's token. That is why the access rules sit in the database and why the LLD has no server tier to design.

### 4.2 How one call travels
The path a seller's save takes, which is the path most writes take:

1. The app calls `crm_save_result` with the lead id and the panel's fields.
2. The function resolves the caller from the token, reads the lead's owner, and refuses if the caller neither owns the lead nor is staff in scope.
3. It calls the routing function, which decides whether the lead leaves the private pool.
4. It writes `lead_state`, the attempt, the meeting and the DND flag inside one transaction.
5. Triggers on `leads` and `attempts` write notification rows for the people affected.
6. The app paints from the returned JSON and refetches the tab it is on.

Every write in the system has this shape or is a plain table write that a policy already decides.

### 4.3 Direct reads, function writes
| Operation | Path | Why |
| --- | --- | --- |
| Read a lead list, a calendar range, a KPI page, the data table | Direct query | Row-level security decides the rows; the app filters and pages |
| Read notifications, labels, units, requests, knowledge | Direct query | Read-only, policy-scoped |
| Save a result | Function | Four tables in one transaction (`S-LEAD-10.R1`) |
| Pull, close a batch | Function | Selection, claiming, release (`D5`, `O-PERF-02.R1`) |
| Assign, reassign, return to pool | Function | One assignment operation (`D5`) |
| Create or delete an account | Edge function | Needs the service key |
| Punch attendance | Function | Geofence, one punch per kind per day |
| Mark all read, tick DND, save a phone switch, save a note draft | Direct write | One row, one field, no rule beyond scope |
| Delete an account's leads, purge retained data | Function or job | Multi-table and time-based |

The rule behind the table: **one row and one field is a direct write; more than one table, or a rule that depends on the old value, is a function.** The LLD must apply it to every screen it cuts, and it must not let a screen assemble a multi-table change out of direct writes. `crm_save_result` exists because the live app used to do exactly that, and a failure halfway left a lead with a result and no attempt.

### 4.4 Identity and the shell
- The login card takes a username and a password. The app maps the username to `username@crm.local` and signs in through Supabase Auth (`A-AUTH-01.R1`).
- A wrong username and a wrong password give one message (`A-AUTH-02.R1`). A password under six characters is refused before the call (`A-AUTH-02.R2`). The project's minimum is eight, set on the auth project, which is the stricter of the two.
- After sign-in the app reads the profile row: name, username, role, manager, active flag. `active = false` signs the user out with the blocked message (`A-AUTH-05.R1`).
- Boot restores an existing session and skips the card, with two retries and a fallback to the card (`A-AUTH-07.R1`, `A-AUTH-07.R2`).
- Sign-out clears every `localStorage` key for that user except `crm_build`, `crm_lang` and `crm_theme`, and leaves both screens empty so a reload cannot repaint the previous user's data (`A-AUTH-04.R1`, `A-AUTH-04.R2`).

The last rule is live but failing: the cached screens, the drafts and the saved tab survive a sign-out on the current build. The fix is in flight. It matters more than it looks, because the device holds a lot: drafts per lead and field, the saved tab, the ROI sheet, column choices, saved filters.

The password field is masked, with an eye toggle that reveals what was typed (`A-AUTH-01.R2`).

«خروج» in the avatar menu ends the session, and that menu is the only place the control lives (`A-AUTH-03.R1`).

### 4.5 The service worker and the build stamp
The app installs as a home-screen app and updates itself (`A-SHELL-06.R1`, `A-SHELL-07.R2`, `A-SHELL-07.R3` (was `A-SHELL-07.R1`)). The mechanism, live today:

| Piece | Behaviour |
| --- | --- |
| Build stamp | `window.CRM_BUILD` in `index.html`, the `BUILD` constant in `sw.js`, and a `?v=` query on every asset link. All three move together. |
| Cache | One cache named after the build. Activating a new worker deletes every other cache. |
| Document | Network first, always. The cached page is only the offline fallback, so a new build is never served from cache while online. |
| Assets | Cache first, which is safe because the asset URL carries the build. |
| Activation | The worker calls `skipWaiting` and `clients.claim`. |
| Stale tab | A page whose stamp differs from the stored one reloads once, and reloads once more when a new worker takes control. |

The target keeps this design and adds one rule the live code does not have: **the three stamps are written by one step at deploy time, never by hand.** A build where they disagree reloads the app in a loop.

The install row is offered only where the browser supports the prompt and is hidden once the app runs standalone (`A-SHELL-06.R1`).

### 4.6 Push notifications
| Step | What happens |
| --- | --- |
| Key | A VAPID public key sits in `config.js`; the private key sits with the sender, never in the repo or the app |
| Subscribe | The app registers the service worker, subscribes with the key, and stores endpoint, `p256dh`, `auth` and user agent in `push_subscriptions` for that user |
| Gate | The per-event phone switch (`notification_settings.push`) decides whether the user gets this event at all (`S-NOTIF-03.R6`, `S-NOTIF-03.R7` (was `S-NOTIF-03.R5`)) |
| Send | A scheduled sender reads the notice rows that are not yet pushed and sends one push per device |
| Receive | The worker shows the notification; a click focuses an open window or opens one at the notice's target |
| Failure | Unsupported browser, denied permission and missing key each get their own explanation, never a silent failure (`S-NOTIF-04.R2`) |

In-app reminders are a separate mechanism and stay on the device: a reminder pops only while the app is open, between 15 minutes before and 60 minutes after the time, once per event, and a window that passed while the app was closed is not replayed (`S-NOTIF-05.R1`, `S-NOTIF-05.R3`, `S-NOTIF-05.R4` (was `S-NOTIF-05.R2`)).

### 4.7 Scheduled jobs
| Job | What it does | Serves | State |
| --- | --- | --- | --- |
| Private pool sweep | Returns a lead whose clock ran out to the general pool, unowned and flagged | `S-PIPE-22.R4`, `S-PIPE-22.R5`, `S-PIPE-22.R6`, `S-PIPE-22.R7`, `S-PIPE-22.R8` (was `S-PIPE-22.R1`), `S-PIPE-20.R4` | Function `release_stale_leads` exists in the database; the app never calls it |
| Cooling release | Ends a cooling period with nobody acting, so the lead is pullable again | `D1`, `S-PIPE-20.R4` | Not present |
| Push sender | Reads unpushed notices and delivers them | `S-NOTIF-04.R1` | Function `notif_pending_push` exists; the sender is outside the repository |
| Retention purge | Deletes leads and their dependent rows 36 months after the last activity | `O-OPS-04.R1`, `D7` | Not present |
| Backup | Daily database backup on the plan, plus a weekly dump kept a month | `O-OPS-01.R5`, `O-OPS-01.R6` (was `O-OPS-01.R1`), `O-OPS-01.R3` | Not present in the repository |

Two design rules for this table. **Every job is idempotent and safe to run twice**, because a scheduled job that overlaps itself is normal, not an error. **Every job writes through the same functions the screens use**, so a lead released by the sweep and a lead released by a seller produce the same row state and the same history.

### 4.8 The clock
Every screen reads time in Cairo (`A-SHELL-10.R1`): the calendar day, the follow-up time, the meeting time, the notice time, the report ranges, the attendance day.

The design is one conversion point. The database stores `timestamptz`. The app renders through one helper that formats in `Africa/Cairo`, and one helper that derives a day key in `Africa/Cairo`. Nothing else is allowed to build a date string. A day column that a report groups by (`attendance.work_day`) is written at punch time in Cairo, not derived at read time.

## 5. Data model at entity level
- Primary keys are `uuid`, except `attempts` (a bigint id) and `profiles` (the auth user id).
- Every table carries `created_at`; rows that people edit carry `updated_at` and `updated_by`.
- Every table has row-level security on. No table is readable by `anon`.
- Deletion is soft where history matters, and hard only through the purge. The rule is in 5.9.
- A column marked **New** does not exist yet; the LLD decides its exact type and default.

### 5.2 The lead and what hangs off it (`H2`, `H7`)
Owned by `H2`. `leads.list_id` is the one `H7` pointer into this group.

| Entity | Purpose and key columns | Relationships | State |
| --- | --- | --- | --- |
| `leads` | One row per client: `id`, `full_name`, `phone_e164`, `project`, `owner_id`, `case_owner_id`, `attempt_count`, `last_attempt_at`, `entered_at`, `is_dnc`, `dnc_reason`, `future_note`, `locked_until` | `owner_id` to `profiles`; the parent of every other lead table | Live |
| `leads.pull_count` | How many times the lead has been pulled or handed over | Written by the assignment operation | Live in the database, never read or shown by the app (`S-PIPE-19.R2`) |
| `leads.source_seller_id`, `leads.source_campaign_id` | Who or what the lead came from, chosen by the person adding it, written once and never rewritten. Being the adder does not make you the source | Never written by a pull, handover, reassignment or return to the pool | New (`D3`) |
| `leads.logged_by` | The account that logged the lead, recorded automatically at creation, by hand or by import, and never editable, a manager included. Distinct from the source and from the owner | To `profiles`; shown read only in بيانات الليد | New. `leads.case_owner_id` holds the adder on the add-client path today and is a different fact (`S-PIPE-14.R7`, `S-PIPE-14.R8` (was `S-PIPE-14.R3`)) |
| `leads.pool_entered_at`, `leads.in_pool_flag` | The private pool clock's start and the «متاح في البول» flag | Read by the sweep and the pool count | New (`S-PIPE-22.R4`, `S-PIPE-22.R5`, `S-PIPE-22.R6`, `S-PIPE-22.R7`, `S-PIPE-22.R8` (was `S-PIPE-22.R1`), `Q1`) |
| `leads.cooling_until` | When a cooling period ends | Read by the pull selection | New (`D1`) |
| `leads.list_id` | The import list the lead arrived on | To `lists` | New (`O-IMPORT-01.R1`) |
| `leads.freelancer_id` | The freelancer recorded on the lead at intake, carried to the sale | To `freelancers` | New (`O-FREE-02.R2`, `O-FREE-02.R3`, `O-FREE-02.R4` (was `O-FREE-02.R1`)) |
| `lead_state` | The current result and the fields that result needs: `lead_id`, `status_code`, `callback_at`, `budget_band`, `budget_other`, `payment_type`, `down_payment_code`, `down_payment_other`, `interest_type`, `interest_area`, `note` | One row per lead | Live |
| `lead_status` | The eight results: `code`, `name_ar`, `sort` | Referenced by `lead_state.status_code` | Live |
| `attempts` | Every recorded call or message: `lead_id`, `seller_id`, `batch_id`, `channel`, `outcome`, `note`, `attempted_at`, voided flag | Many per lead; the batch it happened in | Live; void columns partly (`S-PIPE-06.R3`) |
| `batches` | One pull: `seller_id`, `size`, `status`, `opened_at` | Many `batch_leads` | Live |
| `batch_leads` | A lead inside a batch: `batch_id`, `lead_id`, `added_at`, `closed_at` | Join to `leads` | Live |
| `batch_leads.result` | The per-batch result, kept apart from the cap | Read by the batch history | Partly: derivable from the batch's own attempts; a column makes it explicit (`S-PIPE-17.R3`, `S-PIPE-17.R4` (was `S-PIPE-17.R2`)) |
| `meetings` | One row per lead (`S-LEAD-05.R3`): `lead_id`, `seller_id`, `scheduled_at`, `kind`, `held`, `note` | One per lead | Live |
| `meetings` detail columns | `approach_code`, `developer_name`, `project_name`, `place_code`, `direct_sales_name`, `feedback` | Written with the meeting | Partly: the app writes JSON into `meetings.result` and the columns only when they exist |
| `roleplays` | A developer or agent roleplay on a lead: `lead_id`, `author_id`, `kind`, `result`, `with_id` | Many per lead | Live |
| `lead_cil` | The CIL answer and proof: `lead_id`, `needs_cil`, `photo_path`, `seller_name`, `sent_at` | One per lead; photo in the `cil` bucket | Live |
| `sales` | One sale per lead (`S-DEAL-01.R1`): `lead_id` unique, `unit_id`, `amount`, `sale_date`, `closing_seller_id`, `source_seller_id`, `split_pct_closing`, `split_pct_source`, and the freelancer's `freelancer_id`, `freelancer_term_kind`, `freelancer_term_value`, `freelancer_commission` | To `leads`, `resale_units`, `profiles`, `freelancers` | New |
| `sale_splits_history` | Every split change: who, when, old, new | To `sales` | New, or carried by the audit table (`S-DEAL-01.R3`, `S-DEAL-01.R4` (was `S-DEAL-01.R2`)) |

Two structural decisions are settled by the requirement set and must not be re-litigated in the LLD. A lead has one `lead_state` row and one meeting, not many (`S-LEAD-05.R3`). And an attempt is per batch for history while the cap counts every attempt across batches, so the per-batch grouping is a filter on `attempts.batch_id`, not a second table (`D2`, `S-LEAD-13.R3`).

A roleplay belongs to a lead and an author: a developer's roleplay is his own, and a shared one names the other agent and shows for both under «رول بلاي مشترك معاك» (`S-LEAD-18.R3`, `S-LEAD-18.R4` (was `S-LEAD-18.R1`)). The author or a manager deletes it, and the delete takes that roleplay only: the lead and its other roleplays are untouched (`S-LEAD-18.R2`).

### 5.3 Labels, lists and routing (`H5`, `H7`)
`labels`, `lead_labels` and `routing` belong to `H5`. `lists` and `suppression` belong to `H7`.

| Entity | Purpose and key columns | Relationships | State |
| --- | --- | --- | --- |
| `labels` | `id`, `name`, `kind` (list, campaign, project, segment), `auto`, `dist_mode`, `dist_seller_id` | Many-to-many to leads | Live |
| `lead_labels` | `lead_id`, `label_id` | The join | Live |
| `routing` | Per label and seller: `share_pct`, `priority`, `daily_cap`, `active` | To `labels`, `profiles` | Live |
| `lists` | An imported list: `name`, `vendor`, `price`, `purchased_at`, `row_count`, `imported_by`, kind | Many leads | Live |
| `suppression` | Numbers that must never be handed out: `phone_e164`, source, reason, who blocked, when | Read by pull, import and add | Live; reason and author columns are partly |

`routing` carries two different settings that the requirement set keeps apart and the design must not merge: a label's distribution shares (`S-LABEL-03.R4`, `S-LABEL-03.R5`, `S-LABEL-03.R6` (was `S-LABEL-03.R1`)) and a campaign's routing mode, priority and caps (`O-PIPE-05.R6`, `O-PIPE-05.R7` (was `O-PIPE-05.R2`)). The first belongs to a team lead and above, the second to the head of sales and the owner.

Automatic routing is turned on per campaign and routes a new lead by the label's mode — one fixed seller, round robin in priority order up to each seller's cap, or the percentage shares — and only to a seller under their own load cap (`O-PIPE-05.R6`, `O-PIPE-05.R7` (was `O-PIPE-05.R2`)).

A label is created, renamed and deleted with its kind by a team lead and above; a create reaches every picker, and a delete leaves no lead still carrying it (`S-LABEL-01.R1`). The delete is one transaction: the label's lead links, its routing rows and the label go together or not at all, so a delete that fails halfway leaves the label with its leads untouched (`S-LABEL-01.R3`). A share set must total 100% and is refused and saved nowhere otherwise, and an inactive seller takes no lead from the split (`S-LABEL-03.R7`, `S-LABEL-03.R8` (was `S-LABEL-03.R2`)). Routing by shares sends each lead to the seller furthest below their share of the running total counted since the shares were set, skipping an inactive seller and one already at their daily cap; when no seller is eligible the lead stays in the pool, the screen says so and the exception list shows it (`S-LABEL-03.R4`, `S-LABEL-03.R5`, `S-LABEL-03.R6` (was `S-LABEL-03.R1`)).

Each label shows the number of leads carrying it, read from `lead_labels`, and that figure moves by exactly the number of leads an assignment adds or removes (`S-LABEL-01.R2`, `S-LABEL-02.R1`). A label is added to or removed from the leads chosen on the labels screen in one operation that writes `lead_labels` and repaints those rows' chips (`S-LABEL-02.R1`).

A team lead and above add or remove a label on any lead they can see, and the row's chips repaint from the write (`S-LEAD-19.R1`). A seller has no label control, and a forced write is refused with `err.label_edit` (`S-LEAD-19.R2`).

### 5.4 Resale and requests (`H4`)
All six tables and the `resale` bucket belong to `H4`.

| Entity | Purpose and key columns | Relationships | State |
| --- | --- | --- | --- |
| `resale_units` | `id`, `code` (`RS-0001`), `title`, `project`, `area`, `unit_type`, `size_sqm`, `bedrooms`, `price`, `payment_type`, `down_payment_code`, `down_payment_min`, `down_payment_other`, `remaining_amount`, `finish`, `rent_estimate`, `delivery_date`, `status`, `photos`, `notes`, `created_by` | Many interests, one owner record | Live |
| `resale_unit_owner` | The owner's name, phone and note, behind the request gate: `unit_id`, `owner_name`, `owner_phone`, `owner_note` | One per unit | Live |
| `resale_interests` | A client interested in a unit: `unit_id`, `lead_id`, `client_name`, `client_phone`, `note`, `added_by` | To `leads` and `resale_units` | Live |
| `contact_requests` | A request for the owner's number: `unit_id`, `requester_id`, `lister_id`, `status`, `decided_by`, `decided_at`, `reminded_at`, `remind_count` | To unit, requester, lister | Live |
| `broadcasts` | `sender_id`, `audience`, `body`, `recipient_count` | Many recipients | Live |
| `broadcast_recipients` | `broadcast_id`, `user_id`, `read_at` | Read tracking per person | Live |

The unit code is generated on the server so two simultaneous saves cannot collide (`S-RESALE-02.R3`), and the remaining amount is derived, never typed (`S-RESALE-06.R1`).

### 5.5 Notifications (`H3`)
All three tables belong to `H3`. The defaults the switches start from belong to `H6` because they are company settings.

| Entity | Purpose and key columns | Relationships | State |
| --- | --- | --- | --- |
| `notifications` | `user_id`, `event`, `title`, `body`, `target_type`, `target_id`, `read_at`, `created_at` | To the user; the target points at a lead, request or broadcast | Live; a pushed flag is new |
| `notification_settings` | `user_id`, `push` (one switch per event), `updated_at` | One row per user | Live |
| `push_subscriptions` | `user_id`, `endpoint`, `p256dh`, `auth`, `ua` | Many per user | Live |
| Settings defaults | The default switch per event and per role | Read at account creation | New, in `settings` (`S-NOTIF-03.R6`, `S-NOTIF-03.R7` (was `S-NOTIF-03.R5`), `O-OPS-03.R1`) |

The event set is one list of nine codes, and each role's screen is a filter over it (`S-NOTIF-03.R1`, `S-NOTIF-03.R3`). A second list written beside the first is the failure mode the requirement names. The nine codes are fixed, because they are what the app raises; who receives each one, how urgent it is and whether it asks for an action are the owner's settings and not design values.

| Event code | What raises it | Recipients as seeded | Priority as seeded | Needs action as seeded |
| --- | --- | --- | --- | --- |
| `lead_new` | a lead is assigned outside a pull, or a batch lands | seller, team lead, head of sales, owner | low | no |
| `lead_moved` | a lead is taken away from its seller | seller, team lead, head of sales, owner | low | no |
| `meeting_soon` | a meeting is 30 minutes away | seller, team lead, head of sales, owner | high | yes |
| `request_waiting` | a contact request waits for its decider | seller, team lead, head of sales, owner | high | yes |
| `request_reply` | a request is approved or refused | the requester | normal | yes |
| `reminder_due` | a follow-up or a callback falls due | seller, team lead, head of sales, owner | high | yes |
| `broadcast` | a team lead or a manager sends a broadcast | seller, team lead, head of sales, owner | low | no |
| `label_change` | a label is added to a seller's lead | seller, team lead, head of sales, owner | low | no |
| `batch_open` | a batch opens for the team | team lead, head of sales, owner | normal | no |

The four columns above are the **seed**, and nothing more. `settings.notif_defaults` holds, per event code, a boolean per role plus `priority` (`high`, `normal`, `low`) and `action`, and the owner edits any of the three: the recipient list, the priority and the action flag are settings, not constants of the design (`O-OPS-03.R1`, `S-NOTIF-03.R3`). A user's `notification_settings.push` row is their own override of the boolean for themselves, and neither level may remove an event from the list, only turn it off for a role or a person (`S-NOTIF-03.R6`, `S-NOTIF-03.R7` (was `S-NOTIF-03.R5`)). Every change to the defaults writes one settings-log row with the old and the new value (`O-AUDIT-05.R1`).

### 5.6 People, attendance and settings (`H8`, `H6`)
`profiles`, `profile_phone_history`, `office_points` and `attendance` belong to `H8`. `settings` belongs to `H6` (`O-OPS-03.R1`); the attendance screens read two of its columns and write none of the company values.

| Entity | Purpose and key columns | Relationships | State |
| --- | --- | --- | --- |
| `profiles` | `id` (auth user), `username`, `full_name`, `email`, `phone_e164`, `phone_raw`, `role_code`, `team_lead_id`, `active`, deleted flag | `team_lead_id` to `profiles`, the org chart | Live; head-of-sales role and soft delete are new |
| `profile_phone_history` | `profile_id`, `phone_e164`, `phone_raw`, `replaced_by`, `replaced_at` | To `profiles` | Live |
| `office_points` | `label`, `lat`, `lng`, `radius_m`, `active` | Read by the punch | Live |
| `attendance` | `profile_id`, `work_day`, `check_in_at`, `check_out_at`, distance, `late_minutes`, `early_minutes` | One row per user per day | Live; lateness and distance columns are partly |
| `settings` | One row: `office_label`, `office_lat`, `office_lng`, `office_radius_m`, `work_start`, `work_end`, and the target additions: `batch_size`, `attempt_cap`, `cooling_hours`, `private_pool_days`, `pool_alert_days`, notification defaults per role, holiday list | Read by functions and screens | Partly |

Lateness is stored on the punch when it is written, so a later change to the work hours does not rewrite a past day (`O-ATT-01.R3`, `O-ATT-01.R4` (was `O-ATT-01.R1`)). That is a design constraint, not a preference: the punch computes it, and the screen only displays it.

The company settings live in one place the owner controls: the work hours, the holiday list, the office points, and the notification defaults per event and per role that each user's own switches start from (`O-OPS-03.R1`, `S-NOTIF-03.R6`, `S-NOTIF-03.R7` (was `S-NOTIF-03.R5`)).

### 5.7 Reporting, audit and saved views (`H6`, `H5`)
`targets`, the four logs and `saved_filters` belong to `H6`. The knowledge tables belong to `H5` and are listed here only because they are reference data with no flow of their own.

| Entity | Purpose and key columns | Relationships | State |
| --- | --- | --- | --- |
| `lead_events` | The lead's audit trail: `lead_id`, `actor_id`, `at`, and the nine audited fields, the result, the DND flag, the owner, the phone, the note, the callback time, the meeting details, the labels and the split on a deal, each written as `field`, `old_value`, `new_value`, `reason` | To `leads` | Live; the change detail is new (`O-AUDIT-01.R3`, `O-AUDIT-01.R4` (was `O-AUDIT-01.R1`)) |
| Account log | Role, manager, disable, enable, phone, password reset: who, when, old, new | To `profiles` | New (`O-AUDIT-02.R1`) |
| Export log | Who exported, when, which filters or range | Standalone | New (`O-AUDIT-03.R1`) |
| Distribution log | Who gave which leads, to whom, how many, when, why | To `leads`, `profiles` | New (`O-AUDIT-04.R1`) |
| Settings log | Every company setting change, old and new | To `settings` | New (`O-AUDIT-05.R1`) |
| `saved_filters` | A named filter set for the data table: `user_id`, `name`, `payload` | Per user | Live |
| `targets` | A monthly target per seller and per team for leads worked, meetings and sales | To `profiles` | New (`O-KPI-06.R1`) |
| `knowledge_pages`, `knowledge_files`, `map_points` | Reference text per node, files stored in the row, map pins | Tree by `node_key` | Live |

Four logs behind one audit surface is the design: one table or four, the LLD decides, but the read rules differ by log and the requirement set names each audience in its note on the audit row of the permission matrix (`O-AUDIT-01.R3`, `O-AUDIT-01.R4` (was `O-AUDIT-01.R1`) to `O-AUDIT-05.R1`).

A manager reads a lead's trail newest first with the person, the time and the change, and filters it by person and by date (`O-AUDIT-01.R2`).

### 5.8 Pools and campaigns are views, not tables
There is no `pool` table and no `campaign` table, and the target keeps it that way.

- **The general pool** is `leads where owner_id is null and is_dnc = false and (cooling_until is null or cooling_until < now())`. It exists today as the `lead_pool` view, and the app already falls back to the same predicate when the view is missing.
- **A seller's private pool** is `leads where owner_id = seller` minus the leads in an open batch, on a clock (`S-PIPE-22.R4`, `S-PIPE-22.R5`, `S-PIPE-22.R6`, `S-PIPE-22.R7`, `S-PIPE-22.R8` (was `S-PIPE-22.R1`)). It is a predicate over `leads`, not a table, because a lead must never exist twice.
- **A campaign** is a label with `kind = 'campaign'` plus its `lists` row and its `routing` rows (`O-PIPE-05`).

A separate table for any of the three would create a second copy of a lead, which `S-PIPE-22.R4`, `S-PIPE-22.R5`, `S-PIPE-22.R6`, `S-PIPE-22.R7`, `S-PIPE-22.R8` (was `S-PIPE-22.R1`) forbids in as many words.

### 5.9 Deletion and retention
Two different operations, and the design must not let one stand for the other.

| Operation | What it does | Serves |
| --- | --- | --- |
| Delete an account | Soft delete: mark deleted, set inactive, block sign-in, keep the profile row so batches, roleplays and audit keep the person's name, hold the username, return the leads to the pool unowned | `O-USERS-03.R4`, `O-USERS-03.R5` (was `O-USERS-03.R1`), `O-USERS-03.R2` |
| Delete a customer's data | Mask the name and phone, keep the record anonymised so counts still add up, keep attempts, meetings and audit under it, put the number on the suppression list permanently | `O-OPS-04.R3` |
| Retention purge | 36 months after the last activity, delete the lead with its attempts, meetings, details and audit rows in one pass | `O-OPS-04.R1`, `D7` |

The retention rule is per data type (`D7`), and the document states no period for the notification log. That row is open, not invented here, and it is on the LLD's decision list.

A user reads, exports and prints only the leads their role and scope allow, and each export records its scope, so privacy follows the same rules as the screens (`O-OPS-04.R2`).

### 5.10 Freelancers (`H7`)
A person outside the company who brings leads. Not a user, not a seller: they hold nothing and sign in to nothing (`O-FREE-01.R2`, `O-FREE-01.R3` (was `O-FREE-01.R1`), `O-FREE-06.R1`).

| Entity | Purpose and key columns | Relationships | State |
| --- | --- | --- | --- |
| `freelancers` | The one register: `id`, `name`, `phone_e164`, `term_kind` (a percentage of the sale, or a fixed amount per closed sale), `term_value`, `active`, `created_by` | Referenced by `leads` and `sales` | New (`O-FREE-01.R2`, `O-FREE-01.R3` (was `O-FREE-01.R1`)) |
| `leads.freelancer_id` | The freelancer recorded on the lead at intake | To `freelancers` | New (`O-FREE-02.R2`, `O-FREE-02.R3`, `O-FREE-02.R4` (was `O-FREE-02.R1`)) |
| `sales` freelancer columns | `freelancer_id`, `freelancer_term_kind`, `freelancer_term_value`, `freelancer_commission`: who, the term as it stood when the sale was recorded, and the amount computed from it | To `freelancers` | New (`O-FREE-03.R2`, `O-FREE-03.R3`, `O-FREE-03.R4` (was `O-FREE-03.R1`)) |
| `freelancer_payouts` | What is owed and what has been paid per freelancer per period: `freelancer_id`, `period`, `amount`, `paid_at`, `paid_by` | To `freelancers` | New (`O-FREE-05.R2`, `O-FREE-05.R3` (was `O-FREE-05.R1`)) |

Three rules decide the shape.

1. **The sale keeps the term it used.** The term is copied onto the sale when it is recorded, not read live from the register. A later change to the register applies to later sales only and never rewrites a recorded sale (`O-FREE-04.R1`, `O-FREE-03.R2`, `O-FREE-03.R3`, `O-FREE-03.R4` (was `O-FREE-03.R1`)).
2. **The freelancer's commission is its own amount.** It is computed once, in the same function and the same transaction as the seller's, and it reduces neither the seller's commission nor the split between the closing and the source seller (`O-FREE-03.R2`, `O-FREE-03.R3`, `O-FREE-03.R4` (was `O-FREE-03.R1`)).

Only the owner and the head of sales add, change or remove a freelancer; a team lead and a seller are refused, and every change leaves an audit row naming who made it and when (`O-FREE-01.R2`, `O-FREE-01.R3` (was `O-FREE-01.R1`), `O-AUDIT-01`).
3. **The statement is derived, not maintained.** A period's statement is the sale lines for that freelancer in that period, each with its recorded commission, plus the paid mark. Marking paid is the owner's act and records who and when (`O-FREE-05.R2`, `O-FREE-05.R3` (was `O-FREE-05.R1`)). The statement counts the leads they brought, and only the owner and the head of sales can open it (`O-FREE-05.R2`, `O-FREE-05.R3` (was `O-FREE-05.R1`)).

The sale's own screen shows five figures and the arithmetic between them: the amount, the seller's commission, the split, the freelancer's commission, and the net left to the company after the seller's and the freelancer's (`O-FREE-03.R2`, `O-FREE-03.R3`, `O-FREE-03.R4` (was `O-FREE-03.R1`)). Every figure that reports what a deal or a source produced counts the freelancer's commission as a cost, not as a share of the seller's (`O-IMPORT-05.R1`, `O-KPI-02.R1`).

### 5.11 Knowledge and the ROI calculator
The knowledge map draws its pins inside Egypt and lists the areas and projects beneath it, and the caption counts them; choosing a name from that list centres the map on its pin (`S-KNOW-01.R1`, `S-KNOW-01.R2`). Every knowledge section opens, and every nested level under it opens, without an error card, and a node with nothing under it shows an honest empty state rather than an error (`S-KNOW-02.R1`).

The ROI calculator keeps one sheet per user on the device and computes four figures by the formula shown on the screen: each year's value from the previous year's value and that year's own growth rate, that year's ROI against the amount paid, the cumulative ROI over the years shown, and the average yearly ROI. Three years at 10% growth on 10,000,000 give 13,310,000 at the end and a cumulative ROI of 33.1%. Changing one year's rate changes that year and the totals after it and leaves the earlier years alone, and a reload restores the sheet (`S-TOOLS-01.R1`, `S-TOOLS-01.R3`, `S-TOOLS-01.R4` (was `S-TOOLS-01.R2`)).

A manager adds a knowledge point with a name and its coordinates, and a seller has no control to add one: the matrix decides it, and the design adds no second rule (`S-KNOW-03.R2`, `S-KNOW-03.R3` (was `S-KNOW-03.R1`), `§Permission matrix`).

### 5.12 The tables one by one, and the access each policy states

Sections 5.2 to 5.11 group the entities. This section gives each table of the live schema a row of its own, because the LLD writes one rule per column, per policy, per function, per trigger and per index, and each of those rules needs a design statement about its own table to point at. Nothing here is designed anew: the columns are the columns in `migrations/0081_live_baseline.sql` and the migrations after it, and the access is what the `create policy` statements in `migrations/` say, last definition per policy name, which is what the database holds.

A row serves the requirement codes whose text names that table, or one of its columns, in a clause about what the table records or who may touch it; where no code does that, the codes that name the table at all. Every access row serves `A-AUTH-08.R4`, which requires row-level security on every table; `A-AUTH-08.R2` is added where the permission matrix covers the table; and any code that states access for that table by name is added on top. The wider list of codes that merely name a table is kept per table in `traceability.json` under `table_rows`.

Three more rows point at `pm_results`, the permission matrix's own results table, which 0197 drops; it is a test object and has no live table to point at.

Seven tables are named by no requirement code and get no row here: `batch_leads`, `cil_requests`, `client_deals`, `freelancer_adjustments`, `knowledge_files`, `policy_backup` and `suite_status`. `suite_status` is the test harness's own status table and `policy_backup` its copy of the policies; the other five are named by no code at all. That is a finding about the requirement set, not an omission in this section: a row written for one of them would serve nothing, or would have to invent the requirement it serves.

**The tables.**

| Id | Table | What it holds | Serves |
| --- | --- | --- | --- |
| `HLD-528` | `attempts` | One row per call or message on a lead: `lead_id`, `seller_id`, `batch_id`, `channel`, `outcome`, `attempt_no`, `attempted_at`, the note and `voided_at`. Many per lead, grouped by the batch it happened in; the cap counts every attempt across batches, so the batch is a filter and not a second table (`D2`, `S-LEAD-13.R3`). Live; the undo is the one `voided_at` column, and the row itself is never deleted (`S-PIPE-06.R3`). | `A-AUTH-08.R4`, `O-OPS-04.R1`, `O-OPS-04.R3`, `O-PIPE-07.R4`, `O-USERS-03.R5`, `S-DEAL-01.R1`, `S-LEAD-10.R1`, `S-LEAD-13.R2`, `S-LEAD-13.R3`, `S-LEAD-15.R4`, `S-LEAD-15.R5`, `S-PIPE-01.R5`, `S-PIPE-05.R3`, `S-PIPE-06.R1`, `S-PIPE-06.R3`, `S-PIPE-15.R4`, `S-PIPE-17.R1`, `S-PIPE-20.R1`, `S-PIPE-22.R4`, `S-REQ-02.R2` |
| `HLD-530` | `attendance` | One row per person per working day: `profile_id`, `work_day`, `check_in_at`, `check_out_at`, the two office points it was punched against, the distance, and `late_minutes` and `early_minutes` stamped at write time (0116), so a later change to the work hours does not rewrite a past punch (`O-ATT-01.R4`). | `O-ATT-03.R1`, `S-ATT-01.R1`, `S-ATT-01.R2` |
| `HLD-532` | `audit_log` | The account, export, distribution and settings trail: `at`, `actor_id`, `action`, `entity`, `entity_id`, `detail`. The lead's own trail is `lead_events`, not this table (`O-AUDIT-01.R3`, `O-AUDIT-02.R1`, `O-AUDIT-03.R1`, `O-AUDIT-04.R1`, `O-AUDIT-05.R1`). | `O-FREE-01.R3`, `O-OPS-04.R1`, `O-OPS-04.R3`, `O-USERS-03.R4`, `O-USERS-03.R5`, `S-DEAL-01.R4`, `S-DEAL-02.R6` |
| `HLD-534` | `backup_jobs` | One row per backup the app ran: `kind`, `tables`, `total_rows`, `file_name`, `file_bytes`, who ran it and when, so a backup is a record rather than a promise (`O-OPS-01.R3`). | `O-OPS-01.R3`, `O-OPS-01.R4`, `O-OPS-01.R5` |
| `HLD-536` | `batches` | One pull: `seller_id`, `size`, `status`, `opened_at`, `closed_at`. The size it opened with is kept, so a later change to the company batch size does not rewrite an open batch (`S-PIPE-16.R6`), and one open batch per seller is a unique index rather than a rule in the app (`S-PIPE-01.R4`). | `O-KPI-05.R1`, `O-USERS-03.R2`, `O-USERS-03.R4` |
| `HLD-538` | `broadcast_recipients` | One row per person a broadcast went to: `broadcast_id`, `user_id`, `read_at`. The row is what read tracking counts (`S-BCAST-01.R2`, `S-BCAST-02.R1`). | `S-BCAST-01.R2`, `S-BCAST-01.R4`, `S-NOTIF-03.R3` |
| `HLD-540` | `broadcasts` | One broadcast: `sender_id`, `sender_name`, `body`, `audience`, `recipient_count`, `created_at`. The recipients are rows in `broadcast_recipients`, so the count is a stored figure and the read marks live beside it (`S-BCAST-02.R1`, `S-BCAST-03.R1`). | `S-BCAST-02.R1`, `S-BCAST-03.R1`, `S-NOTIF-01.R2`, `S-NOTIF-03.R1` |
| `HLD-542` | `contact_requests` | A request for a unit's owner number: `unit_id`, `requester_id`, `lister_id`, `status`, `note`, `decided_by`, `decided_at`. One pending request per unit and requester is a unique index, so a second tap does not queue a second request (`S-REQ-02.R2`). | `S-RESALE-04.R1` |
| `HLD-545` | `freelancers` | The one register: `name`, `phone_e164`, `term_kind` (a percentage of the sale or a fixed amount per closing), `term_value`, `active`, and who created and changed it. A freelancer is not an account and cannot be turned into one (`O-FREE-01.R2`, `O-FREE-06.R1`). | `O-FREE-01.R2`, `O-FREE-02.R2`, `O-FREE-02.R4`, `O-FREE-03.R2`, `O-FREE-03.R3`, `O-FREE-04.R1`, `O-FREE-06.R1` |
| `HLD-547` | `knowledge_pages` | Reference text per node of the knowledge tree: `node_key`, `title`, `body`, `updated_by`, `updated_at`. The tree's levels are nodes in this table, not separate tables (`S-KNOW-02.R1`). | `S-KNOW-02.R1` |
| `HLD-549` | `labels` | `id`, `name`, `kind` (list, campaign, project, segment), `auto`, `dist_mode`, `dist_seller_id`, and who created it. A label's leads are `lead_labels` rows and its routing is `routing` rows, so deleting a label has to take both (`S-LABEL-01.R1`, `S-LABEL-01.R3`). | `A-UI-08.R1`, `O-DATA-05.R1`, `O-IMPORT-01.R1`, `S-LABEL-01.R3`, `S-LABEL-03.R4`, `S-LABEL-03.R6`, `S-PIPE-08.R3` |
| `HLD-551` | `lead_cil` | The CIL answer and its proof: `lead_id`, `needs_cil`, `seller_id`, `seller_name`, `sent_at`, `photo_path`, `updated_at`. One row per lead, and the photo lives in the `cil` bucket while this row holds its path (`S-LEAD-12.R3`, `S-LEAD-12.R4`). | `A-UI-08.R1`, `O-OPS-01.R4`, `S-LEAD-12.R4` |
| `HLD-553` | `lead_events` | The lead's own trail: `lead_id`, `event_type`, `at`, `actor_id`, `batch_id`, `from_value`, `to_value`, `note` and `meta`, where the field name and the extra detail of a change live. A manager reads it newest first and filters it by person and date (`O-AUDIT-01.R2`, `O-AUDIT-01.R3`, `O-AUDIT-01.R4`). | `S-PIPE-22.R3`, `S-PIPE-22.R7` |
| `HLD-555` | `lead_labels` | The join between a lead and a label: `lead_id`, `label_id`, `added_at`, `added_by`. A label's lead count and a lead's chips are both read from here (`S-LABEL-02.R1`, `S-LABEL-01.R2`). | `S-LABEL-02.R1`, `S-LEAD-19.R1` |
| `HLD-557` | `lead_state` | The current result and the fields that result needs: `lead_id`, `status_code`, `callback_at`, `budget_band`, `payment_type`, `down_payment_code`, `interest_type`, `interest_area`, `note`, `next_step`, `updated_by`. One row per lead, written in the same save as the result (`S-LEAD-10.R1`, `S-LEAD-11.R2`). | `A-UI-02.R1`, `A-UI-03.R2`, `S-LEAD-01.R1` |
| `HLD-559` | `lead_status` | The result list itself: `code`, `name_ar`, `kind`, `sort`. The eight results are rows here, so a ninth is a data change and not a code change in five places (`D4`). | `S-LEAD-21.R1` |
| `HLD-561` | `leads` | One row per client: `full_name`, `phone_e164`, `phone_raw`, `project`, `owner_id`, `case_owner_id`, `logged_by`, `source_seller_id`, `source_campaign_id`, `list_id`, `freelancer_id`, `attempt_count`, `last_attempt_at`, `next_action_at`, `entered_at`, `pull_count`, `pool_flag`, `pool_entered_at`, `pool_clock_at`, `private_pool_until`, `is_dnc`, `dnc_reason`, `dnc_at`, `future_note`, `locked_until`, `is_test`. The design's `cooling_until` is the New column this row records (`D1`); `logged_by` is live and is the account that logged the lead (`S-PIPE-14.R7`). It is the parent of every other lead table, and the one row every path that gives a lead to a seller writes (`D3`, `D5`, `S-PIPE-19.R1`, `S-PIPE-22.R4`). | `A-AUTH-08.R4`, `A-SHELL-01.R1`, `A-SHELL-10.R1`, `A-UI-01.R1`, `A-UI-02.R1`, `A-UI-03.R2`, `A-UI-06.R1`, `A-UI-07.R1`, `A-UI-08.R1`, `A-UI-09.R1`, `O-AUDIT-01.R3`, `O-AUDIT-01.R4`, `O-AUDIT-04.R1`, `O-DATA-04.R1`, `O-DATA-04.R5`, `O-DATA-05.R1`, `O-DATA-06.R1`, `O-DIST-01.R1`, `O-DIST-02.R2`, `O-DIST-03.R5`, `O-DIST-06.R2`, `O-FREE-01.R3`, `O-FREE-02.R2`, `O-FREE-02.R4`, `O-FREE-03.R2`, `O-FREE-05.R3`, `O-IMPORT-01.R1`, `O-IMPORT-03.R1`, `O-IMPORT-05.R2`, `O-KPI-01.R3`, `O-KPI-02.R1`, `O-KPI-05.R1`, `O-KPI-05.R2`, `O-OPS-04.R1`, `O-OPS-04.R2`, `O-OPS-04.R3`, `O-OVER-01.R3`, `O-OVER-01.R4`, `O-PERF-01.R2`, `O-PERF-03.R1`, `O-PIPE-02.R1`, `O-PIPE-05.R7`, `O-PIPE-07.R4`, `O-USERS-03.R2`, `O-USERS-05.R3`, `S-BCAST-01.R4`, `S-DEAL-01.R1`, `S-DEAL-01.R4`, `S-DEAL-02.R2`, `S-DEAL-02.R4`, `S-LABEL-01.R3`, `S-LABEL-03.R4`, `S-LABEL-03.R5`, `S-LABEL-03.R6`, `S-LEAD-01.R1`, `S-LEAD-05.R3`, `S-LEAD-06.R1`, `S-LEAD-07.R1`, `S-LEAD-09.R3`, `S-LEAD-11.R2`, `S-LEAD-12.R1`, `S-LEAD-13.R2`, `S-LEAD-13.R3`, `S-LEAD-14.R2`, `S-LEAD-18.R3`, `S-LEAD-20.R1`, `S-LEAD-21.R1`, `S-PIPE-01.R3`, `S-PIPE-02.R2`, `S-PIPE-04.R4`, `S-PIPE-05.R1`, `S-PIPE-05.R3`, `S-PIPE-05.R4`, `S-PIPE-06.R2`, `S-PIPE-08.R3`, `S-PIPE-10.R2`, `S-PIPE-11.R1`, `S-PIPE-13.R1`, `S-PIPE-14.R6`, `S-PIPE-14.R7`, `S-PIPE-15.R2`, `S-PIPE-15.R3`, `S-PIPE-15.R4`, `S-PIPE-15.R5`, `S-PIPE-15.R6`, `S-PIPE-17.R1`, `S-PIPE-18.R5`, `S-PIPE-19.R1`, `S-PIPE-19.R2`, `S-PIPE-20.R1`, `S-PIPE-20.R5`, `S-PIPE-21.R4`, `S-PIPE-22.R10`, `S-PIPE-22.R3`, `S-PIPE-22.R4`, `S-PIPE-22.R5`, `S-PIPE-22.R6`, `S-PIPE-22.R7`, `S-RESALE-02.R5`, `S-RESALE-03.R1` |
| `HLD-564` | `map_points` | The pins under the map: `name_ar`, `name_en`, `developer`, `area`, `lat`, `lng`, `kind`, and who created one. The map and its caption are drawn from these rows (`S-KNOW-01.R1`, `S-KNOW-01.R2`). | `S-KNOW-01.R1`, `S-KNOW-01.R2` |
| `HLD-566` | `meetings` | One row per lead, never two: `lead_id`, `seller_id`, `scheduled_at`, `kind`, `held`, `result`, `note`, and the six detail columns `approach_code`, `developer_name`, `project_name`, `place_code`, `direct_sales_name` and `feedback` that 0121 added. The app writes the same facts as JSON into `result` as well, and the design keeps one store for them (`S-LEAD-05.R3`, `S-LEAD-05.R5`, `S-LEAD-17.R2`). | `A-AUTH-08.R4`, `A-UI-04.R1`, `A-UI-05.R1`, `A-UI-06.R1`, `O-AUDIT-01.R3`, `O-DIST-02.R2`, `O-IMPORT-05.R2`, `O-KPI-05.R1`, `O-OPS-04.R1`, `O-OPS-04.R3`, `O-PIPE-03.R1`, `O-PIPE-07.R4`, `O-USERS-03.R5`, `S-CAL-06.R1`, `S-DEAL-01.R1`, `S-LEAD-05.R2`, `S-LEAD-05.R3`, `S-LEAD-05.R4`, `S-LEAD-05.R5`, `S-LEAD-10.R1`, `S-LEAD-17.R2`, `S-PIPE-02.R2`, `S-PIPE-04.R4`, `S-PIPE-13.R1`, `S-PIPE-15.R4`, `S-PIPE-15.R5`, `S-PIPE-19.R2` |
| `HLD-568` | `notification_settings` | One row per user and event: `user_id`, `push`, `updated_at`. The user's own switch is the row, and the role default it starts from lives in the settings (`S-NOTIF-03.R2`, `S-NOTIF-03.R6`). | `O-OPS-03.R1`, `S-NOTIF-03.R7` |
| `HLD-570` | `notifications` | The notification log: `user_id`, `event`, `title`, `body`, `target_type`, `target_id`, `read_at`, `created_at`, and the pushed flag the design adds. The bell and the badge read it (`S-NOTIF-01.R1`, `S-NOTIF-02.R1`). | `O-OPS-03.R1` |
| `HLD-572` | `office_points` | The places a punch is allowed: `label`, `lat`, `lng`, `radius_m`, `active`, and who created one. A paused point stops accepting punches, and the punch is refused outside every active radius (`O-ATT-02.R1`, `O-ATT-02.R2`). | `O-AUDIT-05.R1`, `O-OPS-03.R1` |
| `HLD-574` | `ops_faults` | A failed operation or a screen error as a row: `at`, `kind`, `message`, `context`, `build`, `actor_id`, so a fault is reported to the managers instead of waiting for a complaint (`O-OPS-02.R1`, `O-OPS-02.R2`). | `O-OPS-02.R1` |
| `HLD-576` | `profile_phone_history` | Every phone a person has had: `profile_id`, `phone_e164`, `phone_raw`, `replaced_by`, `replaced_at`, so a changed number leaves the old one readable (`O-USERS-02.R4`). | `O-USERS-02.R4` |
| `HLD-578` | `profiles` | The account: `id` (the auth user), `username`, `full_name`, `email`, `phone_e164`, `phone_raw`, `role_code`, `team_lead_id`, `active`, and the timestamps. The role on this row is what the rail and the policies read (`A-AUTH-06.R1`, `O-USERS-02.R3`). | `A-SHELL-02.R3`, `O-AUDIT-02.R1`, `O-DATA-07.R1`, `O-FREE-06.R1`, `O-OPS-04.R3`, `O-USERS-01.R1`, `O-USERS-02.R4`, `O-USERS-03.R2`, `O-USERS-03.R4`, `O-USERS-03.R5`, `O-USERS-05.R4`, `S-NOTIF-03.R6`, `S-NOTIF-03.R7`, `S-PIPE-14.R7` |
| `HLD-580` | `push_subscriptions` | The device registrations a push goes to: `user_id`, `endpoint`, `p256dh`, `auth`, `ua`, `last_ok_at`. One person may have several (`S-NOTIF-04.R1`). | `S-NOTIF-04.R1` |
| `HLD-582` | `resale_interests` | A client interested in a unit: `unit_id`, `lead_id`, `client_name`, `client_phone`, `note`, `added_by`. It is what stops one unit being sold twice (`S-RESALE-03.R1`). | `S-PIPE-15.R3` |
| `HLD-584` | `resale_unit_owner` | The owner's name, phone and note for a unit, behind the request gate: `unit_id`, `owner_name`, `owner_phone`, `owner_note`, `added_by`. The number stays hidden until a request is approved (`S-REQ-02.R5`, `D6`). | `S-REQ-02.R5`, `S-RESALE-04.R1` |
| `HLD-586` | `resale_units` | A unit for resale: `code` (`RS-0001`), `title`, `project`, `area`, `unit_type`, `size_sqm`, `bedrooms`, `price`, `payment_type`, the down-payment columns, `remaining_amount`, `photos`, `finish`, `delivery_date` and `status`. The code is generated on the server and unique, so two units saved at the same moment cannot share one (`S-RESALE-02.R3`, `S-RESALE-02.R4`). | `O-DIST-02.R2`, `S-DEAL-01.R1`, `S-DEAL-02.R4`, `S-LEAD-07.R1`, `S-PIPE-15.R3`, `S-RESALE-02.R2`, `S-RESALE-02.R3`, `S-RESALE-02.R4`, `S-RESALE-03.R1`, `S-RESALE-05.R1` |
| `HLD-588` | `retention_policy` | One row per data type: `table_name`, `keep_months`, `enabled`, `updated_by`, `updated_at`. It is how the purge reads D7 rather than holding the periods in code (`O-OPS-04.R1`, `D7`). | `O-AUDIT-01.R4`, `O-OPS-04.R1` |
| `HLD-590` | `roleplays` | A developer or agent roleplay on a lead: `lead_id`, `author_id`, `kind`, `result`, `with_id`. A shared roleplay names the other agent and shows for both (`S-LEAD-18.R3`, `S-LEAD-18.R4`). | `O-USERS-03.R2`, `O-USERS-03.R4`, `S-LEAD-18.R3`, `S-LEAD-18.R4` |
| `HLD-592` | `roles` | The role list the app reads: `code`, `name_ar`, `rank`. A role is a row, not an enum, so the head-of-sales role is a data change (`A-AUTH-06.R1`). | `A-AUTH-06.R2`, `A-AUTH-08.R2`, `A-AUTH-08.R5`, `O-AUDIT-02.R1`, `O-DIST-03.R5`, `O-OPS-03.R1`, `O-OPS-04.R2`, `O-USERS-01.R1`, `O-USERS-02.R3`, `S-NOTIF-03.R6`, `S-NOTIF-03.R7` |
| `HLD-594` | `routing` | Per label and seller: `share_pct`, `priority`, `daily_cap`, `active`, and the campaign mode the design adds. It is the settings a router walks a lead out by, and today no code reads them (`S-LABEL-03.R4`, `S-LABEL-03.R6`, `O-PIPE-05.R6`). | `O-PIPE-05.R7`, `S-LABEL-01.R3`, `S-LABEL-03.R4`, `S-LABEL-03.R6`, `S-LABEL-03.R7`, `S-PIPE-15.R4`, `S-PIPE-21.R4` |
| `HLD-597` | `sales` | One sale per lead: `lead_id` unique, `unit_id`, `amount`, `sale_date`, `closing_seller_id`, `source_seller_id`, `split_pct_closing`, `split_pct_source`, the commission columns, the freelancer's `freelancer_id`, term and commission, and the void columns. The second sale on a lead is refused by the unique key, not by the screen (`S-DEAL-01.R1`, `S-DEAL-01.R3`, `O-FREE-03.R2`). | `O-AUDIT-01.R3`, `O-DIST-03.R5`, `O-DIST-06.R2`, `O-FREE-01.R2`, `O-FREE-01.R3`, `O-FREE-02.R4`, `O-FREE-03.R2`, `O-FREE-04.R1`, `O-FREE-06.R1`, `O-IMPORT-05.R2`, `O-PIPE-05.R7`, `S-BCAST-01.R4`, `S-DEAL-01.R1`, `S-DEAL-01.R4`, `S-DEAL-02.R2`, `S-DEAL-02.R4`, `S-DEAL-02.R6`, `S-LABEL-03.R6`, `S-NOTIF-03.R1` |
| `HLD-599` | `saved_filters` | A named filter set for the data table: `user_id`, `name`, `payload`, so a saved set reopens the same rows (`O-DATA-02.R1`). | `O-DATA-06.R1` |
| `HLD-601` | `settings` | One row for the company: `batch_size`, `lock_hours`, `max_attempts`, `attempts_window_days`, `first_attempt_hours`, `final_status_hours`, `unlock_percent`, `retention_months`, `pool_alert_days`, `office_label`, `office_lat`, `office_lng`, `office_radius_m`, `work_start`, `work_end`, `notif_defaults` and the two sale rates. Every signed-in user reads the same row, so a batch size changed once reaches every pull (`S-PIPE-16.R3`, `S-PIPE-16.R5`, `O-OPS-03.R1`). | `O-ATT-01.R4`, `O-AUDIT-05.R1`, `O-OPS-03.R1`, `S-NOTIF-03.R6`, `S-NOTIF-03.R7`, `S-PIPE-01.R3` |
| `HLD-603` | `suppression` | The numbers that must never be handed out: `phone_e164`, `reason`, `source`, `created_at`, `created_by`. The pull, the import and the add-client path all test it, and a lead on it is out of every pull until a manager lifts the block (`S-LEAD-14.R2`, `O-DND-01.R3`, `O-DND-01.R4`). | `A-UI-08.R1`, `O-AUDIT-01.R3`, `O-IMPORT-03.R5`, `O-OPS-04.R3`, `S-LEAD-03.R3`, `S-LEAD-09.R3`, `S-LEAD-14.R1`, `S-LEAD-14.R2`, `S-LEAD-20.R1`, `S-PIPE-05.R1`, `S-PIPE-05.R4`, `S-PIPE-15.R2`, `S-PIPE-15.R4`, `S-PIPE-15.R6` |
| `HLD-605` | `targets` | A monthly target per seller and per team for leads worked, meetings and sales: `scope`, `seller_id`, `period_month`, `metric`, `target_value`. The actual against it is computed, never stored (`O-KPI-06.R1`, `O-KPI-06.R2`). | `O-KPI-06.R1` |
| `HLD-099` | `lists` | Stated above in this section, and kept as the row it already was. | `A-SHELL-01.R1`, `A-UI-01.R1`, `O-DATA-02.R1`, `O-DATA-04.R2`, `O-DATA-06.R1`, `O-DIST-02.R2`, `O-DIST-04.R1`, `O-FREE-01.R2`, `O-FREE-02.R2`, `O-IMPORT-01.R1`, `O-IMPORT-02.R1`, `O-IMPORT-05.R1`, `O-IMPORT-05.R2`, `O-OPS-01.R5`, `O-OPS-02.R2`, `O-OPS-04.R3`, `O-PERF-01.R2`, `O-USERS-02.R3`, `O-USERS-03.R4`, `O-USERS-03.R5`, `S-KNOW-01.R2`, `S-KNOW-03.R2`, `S-LEAD-03.R3`, `S-LEAD-09.R3`, `S-NOTIF-03.R3`, `S-PIPE-05.R3`, `S-PIPE-07.R1`, `S-PIPE-14.R4`, `S-PIPE-15.R3`, `S-PIPE-17.R1`, `S-REQ-01.R1`, `S-RESALE-01.R1`, `S-RESALE-06.R1` |
| `HLD-090` | `sale_split_history` | Stated above in this section, and kept as the row it already was. | `S-DEAL-01.R3`, `S-DEAL-01.R4` |
| `HLD-168` | `freelancer_payouts` | Stated above in this section, and kept as the row it already was. | `O-FREE-05.R2`, `O-FREE-05.R3` |

**The access, table by table.**

| Id | Table | What the policies allow | Serves |
| --- | --- | --- | --- |
| `HLD-529` | `attempts` | A caller reads an attempt only where they can view its lead (`attempts_read`); a seller adds one on a lead they may work and only as themselves, staff on a lead they can see (`attempts_insert`); no policy updates or deletes an attempt by hand, so a void goes through the save that wrote it. | `A-AUTH-08.R2`, `A-AUTH-08.R4`, `O-DND-01.R2`, `O-PIPE-07.R1`, `O-PIPE-07.R4`, `O-USERS-03.R5` |
| `HLD-531` | `attendance` | A caller reads their own punches, the owner and the head of sales read all of them, and a team lead reads their team's (`attendance_read`, 0137); no policy writes a punch by hand, so the punch is a function's write (`S-ATT-01.R1`). | `A-AUTH-08.R2`, `A-AUTH-08.R4` |
| `HLD-533` | `audit_log` | Read by action: an account row is read by the owner, and an export, settings or distribution row by team lead and above (`audit_read_account`, `audit_read_export`, `audit_read_settings`, `audit_read_distribution`); no policy writes it by hand, so the writer is the function that makes the change. | `A-AUTH-08.R2`, `A-AUTH-08.R4`, `O-FREE-01.R3`, `O-USERS-03.R4`, `O-USERS-03.R5` |
| `HLD-535` | `backup_jobs` | The owner reads and writes it (`backup_jobs_owner_all`); no other role sees a backup row. | `A-AUTH-08.R4` |
| `HLD-537` | `batches` | A seller reads their own batches, the owner and the head of sales read all, and a team lead reads the batches of the sellers in their team (`batches_read`, 0130); no policy writes one, so `pull_batch` and `close_batch` own the write. | `A-AUTH-08.R4`, `O-USERS-03.R2`, `O-USERS-03.R4` |
| `HLD-539` | `broadcast_recipients` | A recipient reads and marks read only their own row, the owner reads every row (`brec_select`, `brec_update_read_at`); nothing inserts one by hand, so the broadcast trigger writes them. | `A-AUTH-08.R4`, `S-BCAST-01.R4` |
| `HLD-541` | `broadcasts` | A sender reads their own broadcasts, a recipient reads the ones addressed to them and the owner reads all (`bcast_select`); a team lead or a manager inserts, held to their own scope (`bcast_insert`, `S-BCAST-01.R4`); nothing updates or deletes a broadcast. | `A-AUTH-08.R4` |
| `HLD-543` | `contact_requests` | A requester inserts their own request and reads their own, the lister and staff read the ones they must decide (`contact_requests_insert`, `contact_requests_read`); the decision is a function's write, not an update by hand (`S-REQ-02.R3`). | `A-AUTH-08.R2`, `A-AUTH-08.R4` |
| `HLD-544` | `freelancer_payouts` | Team lead and above read, insert and update a payout (`fp_read`, `fp_insert`, `fp_update`); a seller sees none of it. | `A-AUTH-08.R4` |
| `HLD-546` | `freelancers` | Any signed-in user reads the register, because a seller picks from it (`freelancers_read`); only team lead and above write it (`freelancers_write`, `O-FREE-01.R3`); a seller cannot create one or change a term (`O-FREE-02.R3`). | `A-AUTH-08.R4`, `O-FREE-02.R3` |
| `HLD-548` | `knowledge_pages` | Any signed-in user reads a page (`kp_read`); team lead and above insert and update one (`kp_write`, `kp_update`); a seller has no write (`S-KNOW-03.R3`). | `A-AUTH-08.R4` |
| `HLD-550` | `labels` | Any signed-in user reads a label (`labels_read`); the owner writes any label, and team lead and above insert, update and delete one (`labels_write`, `labels_insert_staff`, `labels_update_staff`, `labels_write_tl`, `labels_delete_staff`); the delete is guarded by a function that takes the links and the routing rows with it (`S-LABEL-01.R3`). | `A-AUTH-08.R2`, `A-AUTH-08.R4`, `O-PIPE-07.R5`, `S-LEAD-19.R1`, `S-LEAD-19.R2` |
| `HLD-552` | `lead_cil` | A caller reads it where they can view the lead (`lead_cil_read`); a seller writes it on a lead they may work and staff on a lead they can see (`lead_cil_write`, `lead_cil_update`). | `A-AUTH-08.R4` |
| `HLD-554` | `lead_events` | A caller reads a lead's events where they can view the lead (`lead_events_read`); nothing writes it by hand, so the audit triggers are its only writer (`crm_lead_field_audit`, `crm_lead_label_audit`). | `A-AUTH-08.R2`, `A-AUTH-08.R4` |
| `HLD-556` | `lead_labels` | A caller reads a link where they can view the lead; only a caller who may edit labels inserts, updates or deletes one, which is the owner and the team lead (`lead_labels_read`, `lead_labels_insert_boss`, `lead_labels_update_boss`, `lead_labels_delete_boss`, `S-LEAD-19.R1`, `S-LEAD-19.R2`). | `A-AUTH-08.R2`, `A-AUTH-08.R4`, `S-LEAD-19.R1` |
| `HLD-558` | `lead_state` | A caller reads it where they can view the lead and updates it where they may work the lead, staff where they can view it, and the internal flag admits the system's own write (`lead_state_read`, `lead_state_update`). | `A-AUTH-08.R2`, `A-AUTH-08.R4` |
| `HLD-560` | `lead_status` | Every signed-in user reads the list (`status_read`); the owner writes it (`status_write`). | `A-AUTH-08.R2`, `A-AUTH-08.R4` |
| `HLD-562` | `leads` | A caller reads a lead where `can_view_lead(id)` admits it or owns it (`leads_read`, `leads_read_own`), and staff read a lead with no owner (`leads_select_unassigned_staff`); an insert is the caller as owner and logged-by, or staff (`leads_insert`); team lead and above updates a lead they can view, and the internal flag admits the system's own write (`leads_update_staff`); no policy deletes a lead, so a lead leaves only through the purge, and a seller changes one only through a function (`A-AUTH-08.R4`, `O-PIPE-07.R1`, `O-PIPE-07.R2`, `O-PIPE-07.R6`). | `A-AUTH-08.R2`, `A-AUTH-08.R4`, `A-SHELL-01.R1`, `O-DATA-04.R5`, `O-DATA-06.R1`, `O-DND-01.R4`, `O-FREE-01.R3`, `O-OPS-04.R2`, `O-PIPE-05.R7`, `O-PIPE-06.R3`, `O-PIPE-07.R1`, `O-PIPE-07.R2`, `O-PIPE-07.R4`, `O-PIPE-07.R5`, `O-PIPE-07.R6`, `O-USERS-03.R2`, `O-USERS-05.R3`, `S-BCAST-01.R4`, `S-LEAD-19.R1`, `S-REQ-02.R4`, `S-RESALE-02.R5` |
| `HLD-563` | `lists` | Any signed-in user reads a list (`lists_read`); the owner writes one (`lists_write`); a lead keeps its `list_id` when the list is deleted, so the lead outlives the list it came on (`O-IMPORT-01.R1`). | `A-AUTH-08.R2`, `A-AUTH-08.R4` |
| `HLD-565` | `map_points` | Any signed-in user reads a pin (`map_points_read`); team lead and above insert, update and delete one (`map_points_insert`, `map_points_update`, `map_points_delete`, `S-KNOW-03.R2`, `S-KNOW-03.R3`). | `A-AUTH-08.R4` |
| `HLD-567` | `meetings` | A caller reads a meeting where they can view its lead (`meetings_read`); a seller inserts and updates their own on a lead they may work, staff within scope, and the internal flag admits the system's own write (`meetings_insert`, `meetings_update`); nothing deletes a meeting by hand. | `A-AUTH-08.R2`, `A-AUTH-08.R4`, `O-PIPE-07.R1`, `O-PIPE-07.R4`, `O-PIPE-07.R6`, `O-USERS-03.R5` |
| `HLD-569` | `notification_settings` | A user reads and writes only their own row (`notif_set_own`); no other role sees it. | `A-AUTH-08.R2`, `A-AUTH-08.R4` |
| `HLD-571` | `notifications` | A user reads and marks read only their own notifications (`notif_select_own`, `notif_update_own`); the writer is the trigger or the function that raises the event. | `A-AUTH-08.R4` |
| `HLD-573` | `office_points` | Every signed-in user reads the points, because the punch tests them (`office_points_read`); the owner writes them (`office_points_write`). | `A-AUTH-08.R2`, `A-AUTH-08.R4`, `O-ATT-02.R2` |
| `HLD-575` | `ops_faults` | Team lead and above read a fault (`ops_faults_read`); any signed-in user may insert one, because the client reports its own failures (`ops_faults_insert`). | `A-AUTH-08.R4` |
| `HLD-577` | `profile_phone_history` | A person reads their own history, the owner reads all, and a team lead reads their team's (`profile_phone_history_read`); the owner or the person inserts the row when the phone changes (`profile_phone_history_insert`). | `A-AUTH-08.R2`, `A-AUTH-08.R4` |
| `HLD-579` | `profiles` | A person reads their own row and their own team lead's, the owner reads all, a team lead reads their team, and the head of sales reads all (`profiles_read`, `profiles_read_team_lead`, `profiles_read_hos`); a person updates their own row and the owner any row (`profiles_update_self`); a new account is a function's write, and a role or team change is refused unless the internal flag is set (`guard_profile_update`). | `A-AUTH-05.R1`, `A-AUTH-08.R2`, `A-AUTH-08.R4`, `O-USERS-03.R2`, `O-USERS-03.R4`, `O-USERS-03.R5` |
| `HLD-581` | `push_subscriptions` | A user reads and writes only their own subscriptions (`push_sub_own`). | `A-AUTH-08.R4` |
| `HLD-583` | `resale_interests` | Any signed-in user reads an interest, and a caller who can view the lead inserts or deletes one (`resale_interests_read`, `resale_interests_insert`, `resale_interests_delete`). | `A-AUTH-08.R2`, `A-AUTH-08.R4` |
| `HLD-585` | `resale_unit_owner` | Team lead and above read and write it; a seller reads it only after an approved request for that unit or when they created the unit (`resale_unit_owner_read`, `resale_unit_owner_insert`, `resale_unit_owner_update`). | `A-AUTH-08.R2`, `A-AUTH-08.R4` |
| `HLD-587` | `resale_units` | Any signed-in user reads a unit (`resale_units_read`); any signed-in user inserts one, because a seller creates it from the lead's resale result (`resale_units_insert`, `S-RESALE-02.R5`); the creator or team lead and above updates it (`resale_units_update`, `S-RESALE-05.R1`); nothing deletes one. | `A-AUTH-08.R2`, `A-AUTH-08.R4`, `S-REQ-02.R4` |
| `HLD-589` | `retention_policy` | Team lead and above read it (`retention_policy_read`); no policy writes it by hand, so the purge reads it and a change to a period is a function's write (`O-OPS-04.R1`, `D7`). | `A-AUTH-08.R4` |
| `HLD-591` | `roleplays` | A caller reads a roleplay they wrote, one they are named in, or any on a lead they can view; the author or a manager deletes that roleplay only (`roleplays_read`, `roleplays_insert`, `roleplays_delete`, `S-LEAD-18.R2`). | `A-AUTH-08.R4`, `O-USERS-03.R2`, `O-USERS-03.R4` |
| `HLD-593` | `roles` | Every signed-in user reads the list (`roles_read`); the owner writes it (`roles_write`). | `A-AUTH-08.R2`, `A-AUTH-08.R4`, `A-AUTH-08.R5`, `O-OPS-04.R2`, `S-REQ-02.R4` |
| `HLD-595` | `routing` | Team lead and above read the routing rows, a campaign's mode is written by team lead and above and a label's share likewise, and the owner writes any row (`routing_read`, `routing_write`, `routing_campaign_write`, `routing_share_write`, `O-PIPE-05.R7`). | `A-AUTH-08.R2`, `A-AUTH-08.R4`, `O-PIPE-05.R7` |
| `HLD-596` | `sale_split_history` | A caller reads the history of a sale where they can view that sale's lead (`ssh_read`); nothing writes it by hand (`ssh_write` is `false`), so the sale function writes it. | `A-AUTH-08.R2`, `A-AUTH-08.R4` |
| `HLD-598` | `sales` | A caller reads a sale where they can view its lead (`sales_read`); no policy writes one, so the sale is a function's write and no role can edit a split by hand (`sales_write` is `false`, `S-DEAL-01.R4`). | `A-AUTH-08.R2`, `A-AUTH-08.R4`, `O-FREE-01.R3`, `O-PIPE-05.R7`, `O-PIPE-06.R3`, `S-BCAST-01.R4`, `S-REQ-02.R4` |
| `HLD-600` | `saved_filters` | A user reads, inserts, updates and deletes only their own saved filters (`saved_filters_select`, `saved_filters_insert`, `saved_filters_update`, `saved_filters_delete`). | `A-AUTH-08.R2`, `A-AUTH-08.R4`, `O-DATA-06.R1` |
| `HLD-602` | `settings` | Any signed-in user reads the row (`settings_read`); team lead and above updates it (`settings_write`); the change is written to the audit log with who made it (`O-AUDIT-05.R1`). | `A-AUTH-08.R2`, `A-AUTH-08.R4` |
| `HLD-604` | `suppression` | Any signed-in user reads the list, because a seller must see that a number is blocked (`suppression_read`); team lead and above inserts (`suppression_insert`); the owner deletes, which is how a block is lifted (`suppression_delete`, `O-DND-01.R2`). | `A-AUTH-05.R1`, `A-AUTH-08.R2`, `A-AUTH-08.R4`, `O-DND-01.R3`, `O-DND-01.R4`, `O-PIPE-07.R6` |
| `HLD-606` | `targets` | Team lead and above reads and writes a target (`targets_read`, `targets_write`); a seller reads their own through the numbers screen and writes none. | `A-AUTH-08.R2`, `A-AUTH-08.R4` |


## 6. Module map
Each module below is one cut for the LLD. The requirement counts are the ones in the current set. "Functions" means the database functions and jobs the module needs, whether or not they exist yet.

### H1 Access and the shell (35 requirements, areas `A-AUTH`, `A-SHELL`, `A-UI`)
| | |
| --- | --- |
| Screens | Login card, avatar menu, my account, header search, language switch, theme, install row, update notice, crash screen, and the box frame every lead panel is built from |
| Functions | Auth sign-in and session restore, `crm_update_my_contact`, `crm_directory`, the `admin-users` edge function, the sign-out purge, the build check |
| Tables | `profiles`, `profile_phone_history` |
| Codes | `A-AUTH-01` to `A-AUTH-08`, `A-SHELL-01` to `A-SHELL-10`, `A-UI-01` to `A-UI-08` |

The LLD cut here is small and load-bearing: the role-to-rail map for four roles, the device key inventory with its sign-out rule (`A-AUTH-04.R1`), the build stamp, and the box frame that every lead surface reuses (`A-UI-06.R1`). The box frame is the one piece of the panel that belongs to this module and not to `H2`, because the calendar day list shows the same boxes.

The header search reads `leads` directly as the user types, from two characters, so row-level security decides what it can return, and picking a result opens the panel on the tab that owns the lead and scrolls it into view (`A-SHELL-01.R1`, `A-SHELL-01.R2`).

«حسابى» saves a phone and an email on the profile through `crm_update_my_contact`, and refuses a phone or an email already used by another account (`A-SHELL-02.R3`, `A-SHELL-02.R4` (was `A-SHELL-02.R1`)). A phone is normalised to `+20` form before it is saved, so a number typed as `01xxxxxxxxx` is stored as `+201xxxxxxxxx` (`A-SHELL-02.R2`).

The stored theme is applied before the first paint, so a reload in dark shows dark from the first frame (`A-SHELL-03.R1`).

The language switch rewrites every visible label, placeholder, `aria-label` and `title` from the dictionary with no reload, the choice is kept per device and booted in, and the dictionary covers the management screens too, table headers and empty states included (`A-SHELL-04.R1`, `A-SHELL-04.R2`, `A-SHELL-05.R1`).

A screen that throws is caught at the tab boundary: the user sees the toast, the rail stays usable, and the app lands them on the pipeline tab (`A-SHELL-08.R1`).

### H2 Working the pipeline (87 requirements, areas `S-PIPE`, `S-LEAD`, `S-DEAL`)
| | |
| --- | --- |
| Screens | Pipeline tabs: batch, campaign, future interest, follow-up, meeting, held meetings. Lead panel with its eight boxes. Add-client popup. Call history. CIL box. Roleplay. Resale unit form opened from «ريسيل». Closed deals. Sale form |
| Functions | `pull_batch`, `close_batch`, the assignment operation (`D5`), `crm_save_result`, `crm_lead_result_routing`, void-attempt undo, create-sale, the private pool sweep |
| Tables | `leads`, `lead_state`, `lead_status`, `attempts`, `batches`, `batch_leads`, `meetings`, `roleplays`, `lead_cil`, `sales` |
| Codes | `S-PIPE-01` to `S-PIPE-22`, `S-LEAD-01` to `S-LEAD-21`, `S-DEAL-01`, `S-DEAL-02` |

This is the largest cut and the centre of the system: 87 requirements over 45 sub-features. The LLD should split it into three working parts along the codes: the batch lifecycle (`S-PIPE-01` to `S-PIPE-19`), the panel and its results (`S-LEAD-01` to `S-LEAD-21`, `D8`), and the deal (`S-DEAL-01`, `S-DEAL-02`).

The panel's box model is a design constraint, not a layout detail: eight boxes in a fixed order, each field in exactly one box, the result box never hidden on a lead the seller owns whether or not it came from a batch, and the required field plus «سجّل» reachable without scrolling on a phone (`D8`, `A-UI-01.R1`, `A-UI-02.R1`, `A-UI-03.R2`, `A-UI-03.R3` (was `A-UI-03.R1`), `A-UI-04.R1`).

### H3 Calendar and notifications (18 requirements, areas `S-CAL`, `S-NOTIF`)
| | |
| --- | --- |
| Screens | Month grid, week view, day list, seller picker, bell and badge, notification list, per-event switches, reminder popup |
| Functions | `notif_write`, the lead trigger, the request reminder, the push sender job |
| Tables | `meetings`, `lead_state.callback_at`, `notifications`, `notification_settings`, `push_subscriptions` |
| Codes | `S-CAL-01` to `S-CAL-06`, `S-NOTIF-01` to `S-NOTIF-05` |

The nine event codes, their seeded recipients, priority and action flag, and the rule that the owner sets all three, are stated once in 5.5; this module map only points at it (`S-NOTIF-03.R3`).

Two clocks live here and must not be confused: the in-app reminder, which pops only while the app is open inside a 15 minute before and 60 minute after window and keeps its state on the device (`S-NOTIF-05.R3`, `S-NOTIF-05.R4` (was `S-NOTIF-05.R2`)), and the push, which is delivered by a job and has no window.

### H4 Resale and team coordination (17 requirements, areas `S-RESALE`, `S-REQ`, `S-BCAST`)
| | |
| --- | --- |
| Screens | Units list and filter, unit form, unit card, interested clients, requests in three lists, requests popup, broadcast composer, sent list with read receipts |
| Functions | Server-side unit code, decide-request (a function, not a table write), send-broadcast, `remind_contact_request` |
| Tables | `resale_units`, `resale_unit_owner`, `resale_interests`, `contact_requests`, `broadcasts`, `broadcast_recipients`, bucket `resale` |
| Codes | `S-RESALE-01` to `S-RESALE-06`, `S-REQ-01` to `S-REQ-03`, `S-BCAST-01` to `S-BCAST-03` |

Two rules shape the cut. A seller has no resale tab of their own and saves a unit from inside the lead's «ريسيل» result, while a manager saves from the resale screen; the form, the fields and the code are the same (`S-RESALE-02.R4`, `S-RESALE-02.R5` (was `S-RESALE-02.R1`), `S-RESALE-03.R1`). And the decision on a request belongs to the unit's lister whatever their role is, or to a team lead and above, with the owner's number hidden until the decision (`S-REQ-02.R3`, `S-REQ-02.R4`, `S-REQ-02.R5` (was `S-REQ-02.R1`)).

### H5 Labels, knowledge and tools (12 requirements, areas `S-LABEL`, `S-KNOW`, `S-TOOLS`)
| | |
| --- | --- |
| Screens | Labels screen, label picker, label shares, campaign upload and routing, knowledge map, knowledge sections, ROI calculator |
| Functions | `crm_route_leads`, label delete in one transaction, share validation, automatic routing by mode |
| Tables | `labels`, `lead_labels`, `routing`, `lists`, `knowledge_pages`, `knowledge_files`, `map_points` |
| Codes | `S-LABEL-01` to `S-LABEL-03`, `S-KNOW-01` to `S-KNOW-03`, `S-TOOLS-01` |

The cut must keep two settings apart that today share one table: a label's routing shares, changed by a team lead and above (`S-LABEL-03.R4`, `S-LABEL-03.R5`, `S-LABEL-03.R6` (was `S-LABEL-03.R1`)), and a campaign's routing mode, priority and caps, changed by the head of sales and the owner (`O-PIPE-05.R6`, `O-PIPE-05.R7` (was `O-PIPE-05.R2`)).

### H6 Management views and reporting (61 requirements, areas `O-PIPE`, `O-OVER`, `O-KPI`, `O-DATA`, `O-AUDIT`, `O-OPS`, `O-PERF`)
| | |
| --- | --- |
| Screens | Overview, KPI range and seller filter, per-seller table, funnel and result mix, targets, team numbers, data table with filters and columns, saved filters, CSV export, audit trail, exception list, error monitor, company settings, backup status |
| Functions | Export with its log, the retention purge, target upsert, report queries or views |
| Tables | Reads every table; owns `targets`, the four logs, `saved_filters`, `settings` |
| Codes | `O-PIPE-01` to `O-PIPE-07`, `O-OVER-01` to `O-OVER-03`, `O-KPI-01` to `O-KPI-06`, `O-DATA-01` to `O-DATA-06`, `O-AUDIT-01` to `O-AUDIT-05`, `O-OPS-01` to `O-OPS-04`, `O-PERF-01` to `O-PERF-04` |

This module is where the metric definitions decide the schema. Every screen here reads `M1` to `M9` and nothing else, and the company total is distinct leads, never the sum of the seller rows (`M6`, `O-KPI-01.R3`).

### H7 Lead intake and distribution (27 requirements, areas `O-IMPORT`, `O-DIST`, `O-DND`, `O-FREE`)
| | |
| --- | --- |
| Screens | Import form, file upload with column mapping, paste box, import report, owner add-client form, list report, distribution buckets, reassignment, seller load, blocked numbers, freelancer register, freelancer statement |
| Functions | Import, the assignment operation, return to pool, lift a block, distribution log, the freelancer statement and its paid mark |
| Tables | `lists`, `leads`, `suppression`, `labels`, `lead_labels`, `routing`, `freelancers`, `freelancer_payouts` |
| Codes | `O-IMPORT-01` to `O-IMPORT-05`, `O-DIST-01` to `O-DIST-06`, `O-DND-01`, `O-FREE-01` to `O-FREE-06` |

The import report is the one screen with an arithmetic contract: the categories never overlap and always add up to the rows read (`O-IMPORT-03.R5`). The load cap is per seller, default 50, and every path into a seller checks it (`O-DIST-06.R2`, `O-DIST-06.R3`, `O-DIST-06.R4` (was `O-DIST-06.R1`), `Q3`). A team lead sets it for the sellers in their team; the head of sales and the owner set it for any seller (`O-DIST-06.R2`, `O-DIST-06.R3`, `O-DIST-06.R4` (was `O-DIST-06.R1`)). The freelancer register is the only place a person outside the company exists: a name, a phone and one term, no account (`O-FREE-01.R2`, `O-FREE-01.R3` (was `O-FREE-01.R1`), `O-FREE-06.R1`).

### H8 People and attendance (15 requirements, areas `O-USERS`, `O-ATT`)
| | |
| --- | --- |
| Screens | Users list, new user, edit user, disable, reset password, phone history, org chart, attendance log, office points, work hours, punch |
| Functions | `admin-users` edge function, `crm_attendance_punch`, delete-account |
| Tables | `profiles`, `profile_phone_history`, `office_points`, `attendance`, `settings` |
| Codes | `O-USERS-01` to `O-USERS-05`, `O-ATT-01` to `O-ATT-03`, `S-ATT-01` |

Deleting an account is a soft delete with a defined blast radius: the account is marked and blocked, the profile row stays so history keeps the name, the leads return to the pool unowned, and the username is held (`O-USERS-03.R4`, `O-USERS-03.R5` (was `O-USERS-03.R1`), `O-USERS-03.R2`).

## 7. Core flows
Each flow is written as a sequence the LLD can turn into calls. The codes are the acceptance.

### 7.1 The pull and its batch (`S-PIPE-01`, `S-PIPE-02`, `S-PIPE-03`, `S-PIPE-16`, `S-PIPE-17`, `S-PIPE-19`, `D1`, `D2`, `D5`, `O-DIST-06.R2`, `O-DIST-06.R3`, `O-DIST-06.R4` (was `O-DIST-06.R1`), `O-PERF-02.R1`)
1. The seller presses «اسحب سحبة». The app calls `pull_batch` with no arguments that identify the seller; the function takes the seller from the token (`S-PIPE-01.R5`, `S-PIPE-01.R6`, `S-PIPE-01.R7` (was `S-PIPE-01.R1`)).
2. The function refuses if the seller already has an open batch and points at closing it (`S-PIPE-01.R4`).
3. The function refuses if the seller owns at or over their load cap (`O-DIST-06.R2`, `O-DIST-06.R3`, `O-DIST-06.R4` (was `O-DIST-06.R1`)).
4. It reads the batch size from `settings`, 10 until changed, and takes what is left if the pool is short rather than refusing (`S-PIPE-16.R3`, `S-PIPE-16.R4` (was `S-PIPE-16.R1`), `S-PIPE-01.R3`).
5. It selects candidates from the general pool: owner null, not blocked, not suppressed, cooling period ended, attempt cap not reached (`D1`, `D2`).
6. It claims each candidate inside the transaction so two simultaneous pulls cannot take the same lead (`O-PERF-02.R1`, `D5`).
7. For each claimed lead it sets the owner, adds one to the pull count, and clears the pool flag. It writes no source (`D5`, `D3`).
8. It opens the batch with its size and its `batch_leads` rows and returns them (`S-PIPE-02.R1`).
9. The batch tab shows the open batch's leads unioned with the seller's owned leads that have no result, newest first, 300 at a time with a control for the rest (`S-PIPE-04.R3`, `S-PIPE-04.R4` (was `S-PIPE-04.R1`)). It shows the batch count and the owned count as two figures, never one (`S-PIPE-04.R2`).
10. Closing calls `close_batch`. It refuses while any lead has no result and no attempt, and names those leads (`S-PIPE-17.R1`). Otherwise it releases the rest and closes the batch in one transaction (`S-PIPE-03.R1`, `S-PIPE-03.R3`). The close asks for confirmation first, and on success the app drops its cached batch so the tab reloads from the server (`S-PIPE-03.R1`).

A lead pulled in a second batch starts that batch at جديد with its own attempts, while the earlier batch keeps its own history readable (`S-PIPE-17.R3`, `S-PIPE-17.R4` (was `S-PIPE-17.R2`), `S-LEAD-13.R3`).

A save that changes nothing writes nothing: pressing save without touching the result, the DNC tick, the note, the callback, the budget, the payment, the type, the area or the meeting time returns the lead unchanged, and no attempt, no lead event and no meeting update is written (`S-PIPE-15.R4`).

A pull the server refuses leaves the list exactly as it was and shows the server's message, so a refusal never empties the screen (`S-PIPE-01.R2`). The batch tab is never called empty while the batch still holds leads: when every lead in it has moved on to follow-up, meeting commitment or future interest, the tab says so and names how many moved on instead of showing the empty-batch card, and the header figure counts the batch's own leads, not only the ones still waiting (`S-PIPE-02.R2`). The batch size is a company setting that the head of sales and the owner change within 1 to 50: every seller pulls the new number from their next pull, a batch already open keeps the size it opened with, a team lead cannot change it, and each change is recorded with who made it and when (`S-PIPE-16.R5`, `S-PIPE-16.R6`, `S-PIPE-16.R7` (was `S-PIPE-16.R2`), `O-AUDIT-01`).

### 7.2 The call and the result (`S-LEAD-10`, `S-LEAD-15.R4`, `S-LEAD-15.R5` (was `S-LEAD-15.R3`), `S-PIPE-06`, `S-LEAD-01`, `S-LEAD-02` to `S-LEAD-09`, `D4`, `D8`)
1. The seller opens a row. The panel paints the eight boxes in the fixed order, showing the ones the stored result asks for (`D8`, `A-UI-02.R1`, `A-UI-03.R2`, `A-UI-03.R3` (was `A-UI-03.R1`)). بيانات الليد opens the panel read only: name, phone, who logged it, the source, the freelancer and the labels (`S-PIPE-14.R7`, `S-PIPE-14.R8` (was `S-PIPE-14.R3`), `D3`, `O-FREE-02.R2`, `O-FREE-02.R3`, `O-FREE-02.R4` (was `O-FREE-02.R1`)).
2. «اتصال» opens a `tel:` link and «واتساب» opens `wa.me`. Neither writes anything; the channel of the last button pressed is remembered for the save (`S-LEAD-15.R1`, `S-LEAD-16.R1`, `S-LEAD-15.R4`, `S-LEAD-15.R5` (was `S-LEAD-15.R3`)).
3. The seller picks a result. The result's own fields appear and the others stay hidden (`S-LEAD-02.R1` to `S-LEAD-09.R2`, `S-LEAD-09.R3` (was `S-LEAD-09.R1`)).
4. «سجّل» calls `crm_save_result`. The function checks scope, calls the routing function, then writes the state, the attempt, the meeting if any, the DND flag and the suppression row in one transaction. A failure writes nothing (`S-LEAD-10.R1`, `S-PIPE-03.R3`).
5. The routing rule runs: a lead leaving follow-up or meeting commitment for any other result returns to the general pool, and the final-states table decides whether the number is also blocked (`S-PIPE-15.R2`, `D4`).
6. A meeting result creates the meeting in the same save and updates the existing one if there is one, never a second (`S-LEAD-05.R4`, `S-LEAD-05.R5` (was `S-LEAD-05.R1`), `S-LEAD-05.R3`).
7. The app closes the panel and confirms with «اتسجل» (`S-LEAD-10.R2`).
8. «مردش» from the row records a no-answer attempt, offers an eight second undo, and the undo voids the attempt on the server within two minutes and for the caller only (`S-PIPE-06.R1`, `S-PIPE-06.R3`). A second «مردش» on the same lead in the same batch is refused; a later batch may record a fresh one (`S-PIPE-06.R2`).

One panel is open at a time: opening a second lead closes the first and paints the second's own fields (`S-LEAD-01.R1`). The DND tick saves as it is pressed and reverts when the save fails, and the row chip follows the tick (`S-LEAD-14.R1`). Adding a client from the pipeline creates the lead from the popup with name and phone, puts it in the list at once, and may set a result in the same action — meeting, follow-up or future interest — which lands the lead in that tab with the clock running; the source is whatever the user types, naming anyone or nobody, and adding a lead never makes the adder its source (`S-PIPE-14.R4`, `S-PIPE-14.R5`, `S-PIPE-14.R6` (was `S-PIPE-14.R1`), `S-PIPE-22.R4`, `S-PIPE-22.R5`, `S-PIPE-22.R6`, `S-PIPE-22.R7`, `S-PIPE-22.R8` (was `S-PIPE-22.R1`), `D3`). The add refuses a phone the system already holds, keeps the popup open, says «موجود بالفعل» and creates nothing (`S-PIPE-14.R2`).
9. A lead the seller added by hand has no batch and still shows the result box and its picker, because the picker never hides on a lead the seller owns (`A-UI-03.R2`, `A-UI-03.R3` (was `A-UI-03.R1`), `S-PIPE-22.R9`, `S-PIPE-22.R10` (was `S-PIPE-22.R2`)).

### 7.3 The follow-up and its clock (`S-PIPE-11`, `S-LEAD-04`, `S-PIPE-22`, `D2`, `S-NOTIF-05`, `Q5`)
1. Saving follow-up requires a next-call time and refuses without one (`S-LEAD-04.R2`).
2. The follow-up tab lists the seller's interested leads, most overdue first, then by callback time, with a count of due today, late and coming (`S-PIPE-11.R1`, `S-PIPE-11.R3`).
3. A reminder pops inside its window while the app is open, once per event, with snooze and dismiss (`S-NOTIF-05.R1`, `S-NOTIF-05.R3`, `S-NOTIF-05.R4` (was `S-NOTIF-05.R2`)).

A seller with no follow-ups opens the tab on its empty message, never an error card (`S-PIPE-11.R2`).
4. Every such lead sits in the seller's private pool on a clock that restarts on a recorded attempt or a saved result, and runs from the later of the last activity and the lead's next scheduled date (`S-PIPE-22.R4`, `S-PIPE-22.R5`, `S-PIPE-22.R6`, `S-PIPE-22.R7`, `S-PIPE-22.R8` (was `S-PIPE-22.R1`), `D2`, `Q5`).
5. When the clock runs out, the sweep returns the lead to the general pool unowned and flagged. The first seller who pulls it takes it through the assignment operation, the previous seller stays on the lead's history, and the source is not touched (`S-PIPE-22.R4`, `S-PIPE-22.R5`, `S-PIPE-22.R6`, `S-PIPE-22.R7`, `S-PIPE-22.R8` (was `S-PIPE-22.R1`), `S-PIPE-22.R3`, `Q1`).
6. A lead that returns to the pool goes back at جديد, keeps its link to any resale unit, and keeps only its block (`S-PIPE-15.R3`, `D4`, `D6`).

### 7.4 Meeting commitment, held, sale (`S-LEAD-05`, `S-LEAD-17`, `S-CAL-06`, `S-DEAL-01`, `S-DEAL-02`, `O-FREE-03.R2`, `O-FREE-03.R3`, `O-FREE-03.R4` (was `O-FREE-03.R1`), `M5`, `M8`, `Q2`, `D9`)
1. Meeting commitment requires the meeting time and writes the meeting row in the same save (`S-LEAD-05.R4`, `S-LEAD-05.R5` (was `S-LEAD-05.R1`)).
2. The meeting details stay locked until «الميتنج تم» is ticked; then they save onto the meeting and appear under the event in the calendar day list (`S-LEAD-17.R1`, `S-LEAD-17.R2`, `S-CAL-06.R1`).
3. Marking it held is what moves a meeting into the held-meetings tab, one row per lead (`S-PIPE-13.R1`, `M5`).
4. A sale is a record of its own, created once from a held meeting, carrying amount, unit, date and the closing seller (`S-DEAL-01.R1`). A second sale on the same lead is refused.
5. The commission is computed from the amount and the split, in one place only (`S-DEAL-01.R3`, `S-DEAL-01.R4` (was `S-DEAL-01.R2`)).
6. The owner or the head of sales sets the split, either one alone, before or after the save, and both may change it; every change is recorded (`S-DEAL-01.R3`, `S-DEAL-01.R4` (was `S-DEAL-01.R2`), `S-DEAL-02.R2`, `Q2`).
7. The closed-deals tab reads and corrects the sale, and never creates a second one (`S-DEAL-02.R4`, `S-DEAL-02.R5`, `S-DEAL-02.R6` (was `S-DEAL-02.R1`)).
8. The source seller is shown and never edited; a correction corrects the closing seller only (`D3`).
9. When the lead carries a freelancer, the sale records that freelancer and the term as it stands at that moment, and computes the freelancer's commission in the same function and the same transaction as the seller's (`O-FREE-03.R2`, `O-FREE-03.R3`, `O-FREE-03.R4` (was `O-FREE-03.R1`)).
10. The freelancer's commission is its own amount. It reduces neither the seller's commission nor the closing and source split (`O-FREE-03.R2`, `O-FREE-03.R3`, `O-FREE-03.R4` (was `O-FREE-03.R1`)).
11. The sale shows the amount, the seller's commission, the split, the freelancer's commission and the net left to the company (`O-FREE-03.R2`, `O-FREE-03.R3`, `O-FREE-03.R4` (was `O-FREE-03.R1`)).
12. The freelancer's statement for a period is derived from those sale lines, and the owner marks it paid with who and when (`O-FREE-05.R2`, `O-FREE-05.R3` (was `O-FREE-05.R1`)).
13. A later change to the register's term applies to later sales only and never rewrites a recorded sale (`O-FREE-04.R1`).

### 7.5 Distribution and reassignment (`O-DIST-01` to `O-DIST-06`, `S-PIPE-21`, `D5`, `O-AUDIT-04`, `Q3`)
1. The distribution screen lists unassigned leads in buckets with a count each, and shows each seller's load as owned leads, open batches and late follow-ups, as separate figures (`O-DIST-01.R1`, `O-DIST-05.R1`).
2. Handing selected leads to a seller calls the assignment operation for each, so owner, pull count and pool flag move together (`O-DIST-02.R1`, `D5`).

A handover puts the leads straight into the seller's own list with no batch opened, where they take results like a hand-added lead, do not count toward a batch's close, and add one pull each (`S-PIPE-21.R7`, `S-PIPE-21.R8` (was `S-PIPE-21.R2`), `D5`). A handover that takes a seller to twice their team's average owned leads or more warns before it runs and still runs when confirmed; it is never blocked (`S-PIPE-21.R3`). The owner ticks a whole bucket or some of its leads, and the selected count equals the ticks (`O-DIST-01.R1`).
3. A seller at or over their cap receives nothing from any path (`O-DIST-06.R2`, `O-DIST-06.R3`, `O-DIST-06.R4` (was `O-DIST-06.R1`), `Q3`).
4. Returning selected leads to the pool clears the owner, resets the result, clears the callback date, closes the open batch row and notifies the previous seller, while a booked meeting stays as history and the unit link survives (`O-DIST-02.R2`, `D6`).
5. Reassignment picks a seller, ticks their leads, asks for a reason, shows how many will move, and refuses a move that would leave one lead with two owners (`O-DIST-03.R4`, `O-DIST-03.R5` (was `O-DIST-03.R1`), `O-DIST-03.R6`, `O-DIST-03.R7` (was `O-DIST-03.R2`)).
6. Every handover writes a distribution log row: who, to whom, how many, when, why (`O-AUDIT-04.R1`).
7. A team lead distributes inside their team only; the head of sales and the owner anywhere (`O-DIST-04.R1`, `S-PIPE-21.R4`, `S-PIPE-21.R5`, `S-PIPE-21.R6` (was `S-PIPE-21.R1`)).

### 7.6 Resale and the owner's number (`S-RESALE`, `S-REQ`, `D6`)
1. The seller picks «ريسيل» in the panel and saves the unit from the form inside the lead. No review step stands in front of the unit (`S-LEAD-07.R1`, `S-RESALE-02.R4`, `S-RESALE-02.R5` (was `S-RESALE-02.R1`)).
2. The server generates the code, so two simultaneous saves get two codes (`S-RESALE-02.R3`).
3. Saving the unit links the lead to it as an interested client (`S-RESALE-03.R1`, `D6`).
4. Asking for the owner's number raises a request. The number stays hidden until a decision (`S-REQ-01.R1`, `S-REQ-02.R3`, `S-REQ-02.R4`, `S-REQ-02.R5` (was `S-REQ-02.R1`)).
5. The lister decides, whatever their role, or a team lead and above. A second decision is refused and the first stands with its author and time (`S-REQ-02.R3`, `S-REQ-02.R4`, `S-REQ-02.R5` (was `S-REQ-02.R1`), `S-REQ-02.R2`).
6. The link survives a change of owner, a reset to جديد and a return to the pool; the card names whoever holds the lead now (`D6`).

### 7.7 Notifications (`S-NOTIF-01` to `S-NOTIF-05`)
1. A trigger on `leads` writes a notice when a lead is assigned to a seller outside a pull, and one when a lead is taken away. A lead arriving through a pull writes nothing, so a batch does not flood the seller (live behaviour, `S-NOTIF-01.R1`).
2. A request, a broadcast and a label change write their own notices through `notif_write`.
3. The bell and the rail badge read the unread count; marking all read drops it (`S-NOTIF-02.R1`).
4. Each role's switch list is a filter over one event list, and the owner's list is the manager set plus the owner events, never a second list (`S-NOTIF-03.R1`).
5. A switch saves on the account immediately and reverts if the save fails (`S-NOTIF-03.R2`, `S-NOTIF-03.R6`, `S-NOTIF-03.R7` (was `S-NOTIF-03.R5`)).
6. The push sender delivers to the devices whose switch is on, and every failure mode is explained (`S-NOTIF-04.R1`, `S-NOTIF-04.R2`).

7. The notification list is the user's own notices, newest first, and the unread count shows on the bell and on the rail. The number is the unread items, and it clears as they are read (`S-NOTIF-01.R1`).
8. Picking a notice routes to its screen: a request to the requests tab, a broadcast to the broadcast, a reminder to the calendar, anything else to the list (`S-NOTIF-01.R2`).

### 7.8 Reporting (`M1` to `M9`, `O-OVER`, `O-KPI`, `O-DATA`)
1. The range is Cairo time, inclusive of both days, today starting at midnight, and the 7 and 30 day windows count back from now (`O-KPI-01.R1`).
2. Each figure is computed on its own definition and its own date: calls on the attempt time, answered on the lead's first non-voided non-«مردش» attempt, qualified on the save that first took it there, meetings on the scheduled time, sales on the sale date, batches on the open date (`M1` to `M9`).
3. Voided attempts leave every count (`M1`, `O-KPI-02.R2`).
4. The company total is distinct leads and the seller rows are their own column, never added together and never presented as a check on each other (`M6`, `O-KPI-01.R3`).
5. A rate is one range with one numerator and one denominator (`M7`, `O-KPI-03.R1`). The funnel runs pulled, answered, follow-up, meeting, held meeting, sale, and each rate is a step over the one before it in the same range (`O-KPI-03.R1`).
6. The data table applies every filter in the query and reports the true count, on the dates each filter names, combining rather than replacing (`O-DATA-01.R1`, `O-DATA-01.R2`).
7. The export holds exactly the rows the filters show, not the page, with a UTF-8 BOM, an Arabic header row, formula characters neutralised, and its scope recorded in the export log (`O-DATA-04.R1` to `O-DATA-04.R5`, `O-DATA-04.R6` (was `O-DATA-04.R4`), `O-AUDIT-03.R1`).

### 7.9 Manager pipeline reads
A manager reads the batches in scope — the team for a team lead, the company for the head of sales and the owner — each with its size and its state (`O-PIPE-01.R1`). A manager reads the interested leads in scope with the callback time, the seller, a late flag and how long each is late, and the count of late ones per seller (`O-PIPE-02.R1`). A manager reads the meetings in scope with the time, the seller, the held state, the saved result, and a late flag for a meeting whose time passed and was not marked held (`O-PIPE-03.R1`). A manager reads the held meetings in scope newest first with the seller and the details (`O-PIPE-04.R1`).

A campaign list is uploaded or pasted into a new or existing campaign label, dropping duplicates and blocked numbers (`O-PIPE-05.R1`). A team lead distributes a campaign's leads by hand to the sellers in their team through the one assignment operation, without changing the campaign's routing (`O-PIPE-05.R3`, `D5`). Each campaign reports the leads in it, how many were handed out, how many are left, the attempts, the answers, the interested leads and the meetings (`O-PIPE-05.R4`). A team lead reads the future-interest list; the head of sales and the owner change a future-interest lead's status, date and note, and the seller sees the change at their next load (`O-PIPE-06.R2`, `O-PIPE-06.R3` (was `O-PIPE-06.R1`)).

### 7.10 The management screens' rules
The overview shows the pool count, the week's calls, the qualified count and the week's meetings, each on its own definition and all for the same week, with the open batch count and the owned-lead count as two separate figures (`O-OVER-01.R1`). It lists the five newest leads, each with a way into the data screen (`O-OVER-01.R2`). The same figures roll up by team, by seller and for the general pool on one dashboard, and the company figure stays distinct rather than the sum of the rows (`M6`, `O-OVER-01.R3`). The pool figures count on the leads' own dates and not on the screen's load time: how long each lead in the general pool has waited, and how many were never pulled and never called (`O-OVER-01.R4`). One exception list holds the five cases that need a manager — late follow-ups, sellers with no calls in the day, batches open longer than the owner's limit, meetings whose time passed unheld, and leads never pulled — each with its count and a way into the rows behind it (`O-OVER-03.R1`).

The per-seller table shows batches (`M9`), distinct leads (`M6`), answered (`M2`), qualified (`M4`), follow-ups and meetings (`M5`), per seller and in total, on those definitions and nothing else (`O-KPI-02.R1`). The result mix is shown per seller, so a seller burning leads on «مش مهتم» and «رقم غلط» is visible without opening a lead (`O-KPI-03.R2`). A team lead reads the same numbers for their team, and beside them the size of the general pool and how many leads each seller holds open in a batch (`O-KPI-05.R1`, `O-KPI-05.R2`). The period's numbers and the seller's current state stay apart: an inactive or absent seller still shows the period they worked, marked with their state, and a seller with no activity shows zero rather than disappearing from the table (`O-KPI-05.R3`).

A monthly target is set per seller and per team for leads worked, meetings and sales, and the screen shows the actual against it and the share met (`O-KPI-06.R1`). Two periods, two teams or two sellers are compared side by side on the same definitions the KPI table uses (`O-KPI-06.R2`).

A filter set is saved with a name and reapplied exactly, and a saved set belongs to the user who saved it (`O-DATA-02.R1`); every filter clears in one press (`O-DATA-02.R2`). Any sortable column sorts in both directions and paging keeps the sort (`O-DATA-03.R1`), and the chosen columns are remembered per user (`O-DATA-03.R2`). Voided attempts leave the exported counts exactly as they leave the screen's, so the file and the screen agree (`M1`, `O-DATA-04.R3`). A label is added to a lead from its data row and the row repaints with it (`O-DATA-05.R1`). A team lead reads the same data table limited to their team: the same filters, sorting, paging, saved filters and export, over their team's leads only (`O-DATA-06.R1`). The search row stays on screen at all times, so a profile that never saved a filter still has the search box, and a term carried in from the global search shows in that box rather than filtering invisibly (`O-DATA-07.R1`).

### 7.11 The calendar and the day list (`S-CAL-01` to `S-CAL-06`)
The calendar is a flow of its own and no section owned it: it reads two dates per lead, the next callback and the meeting, and it is the only screen where a day rather than a lead is the unit.

1. The month grid draws one cell per day with a dot per event and a legend for meeting and follow-up, and every day and time on it is read in Cairo time, so a meeting at 23:30 Cairo lands on its own day whatever the device clock says (`S-CAL-01.R1`, `A-SHELL-10.R1`).
2. The grid loads only the events inside the visible range, so a meeting or a callback from the next month does not appear in this one (`S-CAL-01.R2`).
3. Month and week switch without losing the selected day, and both views show the same events for the same days (`S-CAL-02.R1`).
4. One press steps one month or one week and keeps the view, and the title and the grid follow the range (`S-CAL-04.R1`).
5. Picking a day lists its events. Picking an event opens the lead behind it on the tab that owns it, follow-up or meeting, for a seller and for a team lead on their team's calendar (`S-CAL-03.R1`).
6. The seller picker gives a team lead their team plus themselves, and gives an owner or the head of sales any seller. Picking one leaves only that seller's events on the grid (`S-CAL-05.R1`). The matrix already carries this scope in its «Meeting and its details» row, whose read cell is own / team / company / company, so the calendar adds no row of its own.
7. The day list renders the saved meeting details under the event with a held or not-held chip, and an empty meeting shows no summary (`S-CAL-06.R1`, `S-LEAD-17.R2`).

### 7.12 Resale, requests and broadcasts
**The units list.** The list shows code, price, size, rooms, finishing and status, newest first, and the count in the header equals the rows on screen (`S-RESALE-01.R1`). The status filter narrows the rows and the header count follows the filter, so the number on screen is always the number of units in the current filter and never a stale total (`S-RESALE-01.R2`). A unit's status is changed on the unit itself and nowhere else, and a unit set to «متباع» leaves «متاح» with no second edit (`S-RESALE-05.R1`). Photos are stored on the unit and the card shows them in the order they were added (`S-RESALE-02.R2`). There is one unit form: a manager opens it from the resale screen and a seller from the lead's «ريسيل» result, the required fields are the same in both, and saving gives the unit the next code from the server rather than from the screen (`S-RESALE-02.R4`, `S-RESALE-02.R5` (was `S-RESALE-02.R1`), `S-RESALE-02.R3`).

**The request lifecycle.** The requests screen is three lists, each with its own count and its own honest empty state: «طلباتي», «مستنية ردك» and «اللي اترد عليها», and a request raised from a unit card appears in the right list for each viewer (`S-REQ-01.R1`). A pending request sits under «مستنية ردك» for whoever must decide it, which is the unit's lister whatever their own role is, or a team lead and above (`S-RESALE-04.R1`, `S-REQ-02.R3`, `S-REQ-02.R4`, `S-REQ-02.R5` (was `S-REQ-02.R1`)). A decision records its author and its time, the decide controls disappear, the request moves to «اللي اترد عليها» and the requester sees the answer there, and a second decision is refused so the first one stands (`S-RESALE-04.R1`, `S-REQ-02.R2`). The requests tab carries a badge equal to the pending count for that viewer, and the popup that lists the pending requests appears once per session (`S-REQ-03.R2`, `S-REQ-03.R3` (was `S-REQ-03.R1`)).

**Broadcasts and their receipts.** The composer sends to the whole scope or to the picked people, and it refuses an empty message («اكتب الرسالة الأول») or an empty pick («اختار حد على الأقل») instead of sending (`S-BCAST-01.R3`, `S-BCAST-01.R4` (was `S-BCAST-01.R1`)). The scope is the sender's and nothing wider: a team lead reaches their own team, the head of sales the company and the owner everyone (`S-BCAST-01.R3`, `S-BCAST-01.R4` (was `S-BCAST-01.R1`)). Every send writes one recipient row per person, and that row is the read mark: each recipient sees the broadcast once and the sender's list counts them (`S-BCAST-01.R2`). The sender's list shows each broadcast with the number of recipients who read it and which ones they are (`S-BCAST-02.R1`). The broadcasts tab carries a badge equal to this user's unread count, and reading the broadcast removes it (`S-BCAST-03.R1`).

### 7.13 The seller's lists and their tabs
A lead row shows, before the lead is opened: the DND chip on a blocked lead and the status chip otherwise; the CIL chip in its sent and not-sent states; and the name, the phone, the project, the last call time, the attempt count and the pull count (`S-PIPE-05.R1`, `S-PIPE-05.R2`, `S-PIPE-05.R3`). A row is read from the database when the list loads; another user's change appears at the next load of the tab and is never patched live into an open row (`S-PIPE-05.R4`).

The list filters on name, phone and project, case- and space-insensitive, and offers the label picker only when labels exist (`S-PIPE-07.R1`, `S-PIPE-08.R2`, `S-PIPE-08.R3` (was `S-PIPE-08.R1`)).

Three tabs are lists over the same rows, each filtered and ordered: the campaign tab lists the seller's leads that carry any campaign-kind label and names the campaign (`S-PIPE-09.R1`); the future-interest tab lists the seller's future-interest leads and saves a note on one that survives a reload (`S-PIPE-10.R1`, `S-PIPE-10.R2`); the meeting tab lists the seller's meeting-committed leads by meeting time with unknown times last (`S-PIPE-12.R1`). A tab with nothing in it opens without an error card.

The pull count is a column in every list of leads, not only the seller's tabs: the batch, campaign, future-interest, follow-up, meeting and held-meeting tabs, the data table, the distribution screen and the CSV export, and one lead shows the same number in each (`S-PIPE-19.R2`).

A lead row carries its state chips together in one place, result, DND, CIL and labels, instead of loose text spread across the row (`A-UI-08.R1`).

### 7.14 Intake and the blocks list
**Three doors, one table.** Intake is a file, a paste and the owner's own add. All three end in `leads` rows with the same facts, and none of them writes a source the adder did not choose (`O-IMPORT-01.R1`). A file is read in the browser — xlsx, xls and csv alike — the sheets inside it are offered, and every column is mapped to a field or to Ignore before anything is written (`O-IMPORT-02.R1`). An import with no phone column mapped is refused and nothing is written (`O-IMPORT-02.R2`). Every phone is normalised before the duplicate check: an Egyptian number in any local form becomes `+20`, a number that already carries a country code keeps it, and a number that cannot be a phone is counted as a bad number and not imported (`O-IMPORT-02.R3`). Pasted rows are imported under the same rules, comma-separated, with the same mapping (`O-IMPORT-03.R1`). A phone already in the database or on the suppression list is skipped, compared on the normalised number, and counted in the report's duplicate category (`O-IMPORT-03.R2`). A new label can be created from inside the import form and is applied to that import without leaving it (`O-IMPORT-01.R2`). The owner adds one client by hand with an assigned seller and labels, and the lead appears in that seller's pipeline immediately (`O-IMPORT-04.R1`). Each source is measured by what it produced per hundred leads, so two lists of the same size rank by their answers rather than by the rows they added (`O-IMPORT-05.R2`).

**The blocks list.** A blocked number is a row in `suppression` with its reason, who blocked it and when; a manager reads that list and lifts a block, and lifting is the only way a blocked lead comes back (`O-DND-01.R3`, `O-DND-01.R4` (was `O-DND-01.R1`)). A seller has no way to lift a block and a forced attempt is refused (`O-DND-01.R2`).

A bought list is reported on what it produced against its price: the leads imported, called, answered, meetings, held meetings and sales, and the cost per sale as the list's price divided by its sales, a list with no sale yet showing zero rather than a dash (`O-IMPORT-05.R1`). Every one of those figures uses the metric definitions this document sets (`M1`, `M2`, `M5`, `M8`) and is attributed to the lead's source, so a sale counts to its list and vendor after the lead moved sellers (`O-IMPORT-05.R1`, `D3`).

The import report counts five categories, added, duplicate in the file, duplicate in the database, bad number and blocked by DND, and a row that is both a duplicate and a bad number counts once as the duplicate (`O-IMPORT-03.R5`).

### 7.15 People: accounts, the org chart and the working day
**An account is created, and only by the owner.** An account exists because the owner created it, and only then: a full name, a username, a password of at least six characters, a role (`seller`, `team_lead`, `head_of_sales`, `owner`) and, optionally, an email, a phone and an N+1 manager (`O-USERS-01.R1`). The username is the sign-in handle — the app maps it to `<username>@crm.local` — and it is unique for the life of the account, so a username already taken is refused before any login is written and the refusal names the username it clashed with (`O-USERS-01.R2`). No client writes a profile row: the `admin-users` edge function holds the service key and writes the auth user and its profile row in one act, so a half-made account cannot exist.

**Changing a person.** The owner saves a person's name, role and N+1 manager, and a role change or a manager change leaves an account-log row like any other management act (`O-USERS-02.R3`, `O-USERS-02.R4` (was `O-USERS-02.R1`)). A phone change never overwrites the old number: the previous `phone_e164` and `phone_raw` are written to `profile_phone_history` with the account that replaced them and the time, and only then does `profiles` carry the new number, which is the current one everywhere else. A phone that already belongs to another account is refused and the refusal names that account; a password reset sets a new password of at least six characters through the edge function, and the new password signs in (`O-USERS-02.R2`).

**The org chart is the manager column, drawn.** Every account except the owners is drawn under its `team_lead_id`. A person whose manager is missing, inactive or deleted is drawn in a separate «بدون مدير» group and flagged, so no account is unreachable on the chart. The owner moves a person by dragging their block onto another's, which writes `team_lead_id`; a move that would make a person their own ancestor is refused before the write, and the chart is drawn from the saved column, so a reload shows the same tree (`O-USERS-04.R2`, `O-USERS-04.R3` (was `O-USERS-04.R1`)).

**An inactive seller.** `active = false` stops one thing and keeps the rest. It stops the pull: `pull_batch` and every other path into a seller refuse an inactive one, the same check the load cap uses. It keeps the leads the seller already holds where they are until a manager redistributes them (`O-DIST-03`), because a deactivation is not a release. Their follow-ups that pass their date appear in the exception list as unattended (`O-OVER-03`), and their past periods stay in the team reports marked with the account's current state rather than disappearing from the figures (`O-USERS-05.R2`, `O-USERS-05.R3`, `O-USERS-05.R4` (was `O-USERS-05.R1`)).

**A deleted account keeps more than its row.** Its attempts and meetings stay as history under the marked account, its audit rows stay, and its periods stay in the team reports marked with the account's state instead of dropping out of the figures (`O-USERS-03.R4`, `O-USERS-03.R5` (was `O-USERS-03.R1`)). Its batches and roleplays stay readable, and the leads released to the pool keep the source attribution they were given, so a source seller still reads as that account (`O-USERS-03.R2`). Two deletions are refused before anything is written: the caller's own account and any owner's.

**The working day: the punch, the points, the hours and the log.** One check-in and one check-out per user per Cairo day, from the button in the header. The row carries the time, the office point and the distance in metres, and the button reads «تسجيل حضور», then «تسجيل انصراف», then the time with nothing left to press (`S-ATT-01.R1`). Three presses are refused and write nothing: a second check-in, a check-out with no check-in, and a punch whose location cannot be read, which says «مقدرتش أجيب موقعك، جرّب تاني» (`S-ATT-01.R2`). A punch is accepted only inside the radius of an office point that is on; outside every active point it is refused with the distance from the nearest one and that point's radius, and a paused point accepts none, which is how a branch is taken out of service without touching its history (`O-ATT-02.R2`). The owner creates, edits, pauses and deletes a point with a label, a latitude, a longitude and a radius, and deleting a point a punch already references is refused because the attendance row would lose the place it recorded (`O-ATT-02.R1`). The owner saves the working day's start and end, and those hours judge every punch written after the save and no punch already written, because lateness and early leave are stamped on the row at write time from the hours in force at that moment (`O-ATT-03.R1`, `O-ATT-01.R3`, `O-ATT-01.R4` (was `O-ATT-01.R1`)). The log shows, per user and for one day or a range, in Cairo time: check-in, check-out, lateness minutes, early-leave minutes, the distance and the point, and the last movement per seller is that seller's most recent punch (`O-ATT-01.R3`, `O-ATT-01.R4` (was `O-ATT-01.R1`), `O-ATT-01.R2`).

## 8. Cross-cutting design constraints
The nine definitions are not background reading. Each one is a rule the schema and the functions must make true, and each has a mechanism.

### D1 The cooling period
A lead that reaches the attempt cap, or takes a «مردش» attempt, may not be handed to any seller for the cooling period, 48 hours by default, running from the attempt that ended it (`D1`).

Design: one column, `leads.cooling_until`, written in the same transaction as the attempt that caused it. The pull selection excludes a lead whose `cooling_until` is in the future, and the pool count excludes it too, so a batch of ten is never short because the pool counted leads nobody may take (`S-PIPE-20.R5`). The period ends by itself: a sweep clears the column, and the distribution screen shows the lead as ready (`S-PIPE-20.R4`). Nothing depends on a screen being opened.

### D2 Attempts, the cap and the inactivity counter
An attempt exists only because a save wrote it. The cap is 3 attempts inside a rolling 3 days, counted across every seller and including «مردش». Activity means a recorded attempt or a saved result, and nothing else (`D2`).

Design: attempts are rows, and the cap is a count over `attempts` with a rolling window, never a counter on the lead. `leads.attempt_count` is a display cache for the row, not the authority. Per-batch history is a filter on `attempts.batch_id` (`S-PIPE-17.R3`, `S-PIPE-17.R4` (was `S-PIPE-17.R2`)). The activity timestamp that the private pool clock reads is the later of the last attempt, the last saved result, and the lead's next scheduled callback or meeting (`S-PIPE-22.R4`, `S-PIPE-22.R5`, `S-PIPE-22.R6`, `S-PIPE-22.R7`, `S-PIPE-22.R8` (was `S-PIPE-22.R1`), `Q5`). A note, a label, a status edit or a change of owner must not move it, which means the clock is computed from those two facts and not from `updated_at`.

### D3 Source attribution
The source is a field the person adding the lead fills, naming anyone or nobody. No path writes it: not a pull, a handover, a reassignment, a campaign route or a return to the pool. Once written it never changes, and a correction to a sale corrects the closing seller only (`D3`).

Design: `leads.source_seller_id` and `leads.source_campaign_id`, nullable, written only by the create path, with no update path in any function and no edit control on any screen. The assignment operation explicitly leaves it alone (`S-PIPE-21.R4`, `S-PIPE-21.R5`, `S-PIPE-21.R6` (was `S-PIPE-21.R1`)). A sale stores both the closing seller and the source seller, and reports credit the source where one was recorded (`O-IMPORT-05.R1`, `M8`).

The requirement set and this design agree on this point: no path writes the source, and `D5` states the assignment operation without it.

Separate from it and equally fixed: `leads.logged_by`, the account that added the lead by hand or ran the import, recorded automatically at creation, never editable, shown read only beside the source in بيانات الليد (`S-PIPE-14.R7`, `S-PIPE-14.R8` (was `S-PIPE-14.R3`)). Three different things sit on one lead and must never be read for each other: who logged it, who it came from, and who holds it.

### D4 Final states
One table decides what each result does to the lead and to the number: which results keep it with the seller, which return it to the pool, which also block the number, and that only a manager lifts a block (`D4`, `S-LEAD-21.R1`).

Design: the result set is data, not scattered conditionals. One lookup from result code to behaviour (keep, return, block) is read by the routing function, by the panel's box visibility, by the tabs' filters and by the pull selection. A new result is a row plus a behaviour, never an edit in five places. The live code carries this rule in three places, including an explicit list in the routing function; the target has one.

### D5 Assignment of a lead to a seller
One operation gives a lead a seller, and every path uses it: pull, manual distribution, campaign routing, reassignment, and a flagged lead taken from the pool. It sets the owner, adds one to the pull count, clears the pool flag, and claims the lead inside one transaction. It does not write the source (`D5`, `D3`).

Design: one function with one caller contract. Nothing else writes `leads.owner_id`: a release sets it to null, and the release is its own function used by the return-to-pool path, the private pool sweep and the account soft delete (`O-DIST-02.R2`, `S-PIPE-22.R4`, `S-PIPE-22.R5`, `S-PIPE-22.R6`, `S-PIPE-22.R7`, `S-PIPE-22.R8` (was `S-PIPE-22.R1`), `O-USERS-03.R2`). The claim uses a row lock or an equivalent conditional update so two simultaneous pulls cannot take one lead (`O-PERF-02.R1`).

### D6 The lead and its resale unit
The link is made when a seller saves a unit from the lead's «ريسيل» result, and it survives a change of owner, a reset to جديد and a return to the pool. The card names whoever holds the lead now (`D6`).

Design: the link lives in `resale_interests`, keyed by unit and lead, and nothing in the release or reassignment path deletes it. The card reads the lead's current owner at display time.

### D7 Retention per data type
Each data type has its own period, and the requirement set states no period for the notification log (`D7`).

Design: the purge is one job over a declared table of type to period, so a period changes in one place. The lead and its dependants go in one pass; units go with the unit; account history goes with the account including a deleted account's marked row; drafts expire on the device after 30 days and are cleared at sign-out; a suppressed number stays suppressed permanently after a deletion request (`O-OPS-04.R3`).

A draft is kept per user, screen and field, on the device only, and dropped on sign-out, when the lead behind it is no longer visible to that user at the next load, and at 30 days (`A-SHELL-09.R2`, `A-SHELL-09.R3`, `A-SHELL-09.R4`, `A-SHELL-09.R5` (was `A-SHELL-09.R1`)).

### D8 The lead panel's boxes
Eight titled boxes in one fixed order, each field in exactly one box, the stored result deciding which boxes show, the result box never hidden on a lead the seller owns, and the required field plus «سجّل» reachable without scrolling on a phone (`D8`, `A-UI-01` to `A-UI-08`).

Design: the panel is a renderer over a box declaration, not a form written by hand. One declaration lists the eight boxes in order, the fields each owns, and the results that show it; the same declaration drives the seller panel, the manager lead view and the calendar day list, so the titles and the order cannot drift (`A-UI-06.R1`). بيانات الليد holds name, phone, source, who logged it, the freelancer and the labels, all read only, so the two attribution facts and the freelancer are seen together and edited nowhere (`S-PIPE-14.R7`, `S-PIPE-14.R8` (was `S-PIPE-14.R3`), `D3`, `O-FREE-02.R2`, `O-FREE-02.R3`, `O-FREE-02.R4` (was `O-FREE-02.R1`)). An empty box keeps its title and shows a dash per empty field (`A-UI-07.R1`). The rule that matters most in practice: the result box and its picker are declared for every result on a lead the seller owns, in a batch or not (`A-UI-03.R2`, `A-UI-03.R3` (was `A-UI-03.R1`), `S-PIPE-22.R9`, `S-PIPE-22.R10` (was `S-PIPE-22.R2`)).

The result decides the box set, and each set is fixed: «جديد» shows the note box and the DND tick; «مش مهتم» and «رقم غلط» show the note box only, and saving «مش مهتم» sets the DND block with the status name as its reason (`S-LEAD-03.R2`, `S-LEAD-03.R3` (was `S-LEAD-03.R1`), `S-LEAD-08.R1`, `D4`). Follow-up shows budget, payment, type, area, CIL, note and the next-call time, and no meeting or resale box (`S-LEAD-04.R1`). Future interest shows the note box only, and the lead stays reachable with no open batch (`S-LEAD-06.R1`). A held meeting keeps the meeting-details box on screen with its fields editable (`S-LEAD-05.R2`). The down-payment picker appears only for تقسيط and its free-text box only for «أخرى», and the band, the payment and the down payment are repainted from the saved row when the lead is reopened (`S-LEAD-11.R1`, `S-LEAD-11.R2`). The CIL answer is stored on the lead and comes back selected after a reload (`S-LEAD-12.R1`). The call history lists the lead's attempts newest first and leaves a voided attempt out of both the list and the count, and the last attempt, the last saved result and the lead's last update are three separate times, so one is never read for another (`S-LEAD-13.R1`, `S-LEAD-13.R2`).

The meeting box groups its details into the three labelled rows D8 names, who, what and the outcome, in that order under the meeting time, with the feedback as the last row (`A-UI-05.R1`).

Hiding a box leaves the fields of the boxes that stay exactly where they are, and the result box and its picker never hide on a lead the seller owns (`A-UI-03.R2`, `A-UI-03.R3` (was `A-UI-03.R1`), `S-PIPE-22.R9`, `S-PIPE-22.R10` (was `S-PIPE-22.R2`)).

The CIL box offers the prefilled mail, a photo and «CIL اتبعت», and the row's chip marks sent once it is sent (`S-LEAD-12.R3`, `S-LEAD-12.R4` (was `S-LEAD-12.R2`)).

### D9 Freelancers and their commission
A freelancer is a person outside the company who brings leads. They live in one register with a name, a phone and one commission term, a percentage of the sale or a fixed amount per closed sale. They are never a user account and can never sign in. The freelancer is recorded on the lead at intake, carried to the sale, and their commission is computed once in the same place and transaction as the seller's, as its own amount that reduces neither the seller's commission nor the split. A changed term applies to later sales only. Each freelancer has one screen per period showing what is owed and what has been paid, and the owner marks it paid. A freelancer is never a user and a user is never a freelancer (`D9`, `O-FREE-01.R2`, `O-FREE-01.R3` (was `O-FREE-01.R1`) to `O-FREE-06.R1`).

Design: one register table, one nullable reference on the lead, and a copy of the term plus the computed amount on the sale, which is what makes a recorded sale immune to a later change (`O-FREE-03.R2`, `O-FREE-03.R3`, `O-FREE-03.R4` (was `O-FREE-03.R1`), `O-FREE-04.R1`). The statement is a query over sale lines plus a paid mark, not a running balance somebody maintains by hand. Because the commission is its own cost, every place that reports what a deal or a source produced subtracts it there and does not treat it as part of the seller's share (`O-IMPORT-05.R1`, `O-KPI-02.R1`).

### 8.1 Time
Every time the system shows or groups is Cairo time: the calendar day, the follow-up time, the meeting time, the notice time, the report range, the attendance day (`A-SHELL-10.R1`). Stored values are `timestamptz`; the day a report groups by is written when the fact is written (`attendance.work_day`), not derived later. Two helpers exist and everything goes through them: one formats in Cairo, one derives a Cairo day key. A third way of building a date string is a defect.

### 8.2 Volume
No list has a fixed ceiling (`O-PERF-01.R2`). The design pages every list, pages the export separately from the screen, and holds no count that requires reading every row. The stated targets are measured on the stress profile, 50 sellers, 25,000 leads, a low-end Android phone on 3G and 25 concurrent users: first screen under 3 seconds, a list page under 2, a search under 1, a lead's panel under 1 (`O-PERF-01.R1`, `Q4`).

The one number that appears in the requirements is the batch tab's page: 300 rows at a time with a control that loads the rest (`S-PIPE-04.R3`, `S-PIPE-04.R4` (was `S-PIPE-04.R1`)). It is a page size, not a ceiling.

### 8.3 Atomicity, concurrency and failure
- A save writes the state, the attempt and the meeting together or not at all (`S-LEAD-10.R1`).
- A batch close writes the leads that stay, the leads that return and the batch's state together, and a failure leaves the batch open and untouched (`S-PIPE-03.R3`).
- A save that would overwrite a newer change is refused and the newer value stands (`O-PERF-03.R1`).
- A failed save or a dropped connection keeps the typed work, says so plainly, and writes nothing half way (`O-PERF-04.R1`).
- Two pulls never take the same lead (`O-PERF-02.R1`).
- Jobs are idempotent and safe to run twice, because a sweep that overlaps itself is normal.

### 8.4 Output that leaves the system
The CSV export is `crm-leads-YYYY-MM-DD.csv`, holds exactly the filtered rows, in a UTF-8 file with a BOM and the Arabic header row, and neutralises any cell starting with `=`, `+`, `-`, `@` or a tab, except plain numbers (`O-DATA-04.R1`, `O-DATA-04.R2`). It exports only what the exporter may see and records the scope in the export log (`O-DATA-04.R5`, `O-DATA-04.R6` (was `O-DATA-04.R4`), `O-AUDIT-03.R1`). The same discipline applies to any future export: a cell is data, never a formula.

### 8.5 Security posture
- No service key in the app. The only code holding it is the `admin-users` edge function, and it is called with the caller's own token so it can re-check the caller's role.
- The CIL bucket is private and read is gated per lead folder by `can_view_lead`. The resale bucket is a public link, which the requirement set accepts; nothing private goes in it.
- Every function is revoked from `PUBLIC` and `anon` and granted to `authenticated` only (`sql/56`). Signup is closed; an account exists only because an owner created it (`O-USERS-01.R1`).
- The build carries no secrets: the anon key and the VAPID public key are public by design.

### 8.6 Failure visibility
A failed save, a refused pull and a refused close are faults; a wrong password is only a log line. A fault that stops work reaches the owner and the head of sales at once, a repeated error reaches them in the day's summary, and a single refused action is only logged (`O-OPS-02.R1`, `O-OPS-02.R2`). The design needs one place that records an operation's outcome with its severity, and the screens do not each invent one.

## 9. Environments, deploy, rollback and backup
### 9.1 What exists, how a build goes out, and rollback
| Environment | What it is | State |
| --- | --- | --- |
| Production app | Static files on Vercel, one deployment per build | Live |
| Production database | One Supabase project: Postgres, auth, storage, functions | Live |
| Restore test | A separate Supabase project used to prove a restore works | New (`O-OPS-01.R2`) |
| Staging | Not present. Whether one is added is on the LLD's decision list | Absent |

The database sits on a paid plan, so it does not pause after a week without use (`O-OPS-01.R5`, `O-OPS-01.R6` (was `O-OPS-01.R1`)).

**How a build goes out.**

1. The build number is bumped in `index.html` and `sw.js`, and every asset link's `?v=` is set to it, by one step rather than by hand.
2. The database change goes first when it is additive: a new column, a new function, a new policy. The old app keeps working on the new schema.
3. The static files go to Vercel and the deployment is promoted.
4. An open tab sees the new stamp, reloads once, and the new worker deletes the old cache.
5. One person deploys, and files are compared by checksum rather than overwritten blind.

**Rollback.**

| Level | How | What it costs |
| --- | --- | --- |
| App | Promote the previous Vercel deployment, which is kept indefinitely, or copy the snapshot folder's files over the site root and redeploy | Minutes, no data loss |
| Snapshot | Each build's 18 files are kept with their checksums, so a rollback can be verified file by file | Minutes |
| Database | Migrations are numbered, applied in order, and have no down-migration. Undoing one means writing the reverse SQL by hand | Slow, and the reason the rules below exist |
Two rules follow. **Database changes are additive first**, so rolling the app back never needs a database rollback. **A destructive change is its own deploy**, separated from the app deploy by enough time to prove the app no longer reads the thing being removed.

### 9.4 Backup
| What | How often | Kept | Serves |
| --- | --- | --- | --- |
| Database, plan backup | Daily | 7 days on Pro, 14 on Team | `O-OPS-01.R5`, `O-OPS-01.R6` (was `O-OPS-01.R1`) |
| Database, scheduled dump | Weekly | Four weeks, so the copy outlives the plan's own window | `O-OPS-01.R3` |
| The two photo buckets | Same schedule as the dump | Same | `O-OPS-01.R4` |
| Restore test | Quarterly, on a separate project | The result is recorded | `O-OPS-01.R2` |

The database backup carries photo metadata only, so a restore without the bucket export brings back a row pointing at a photo that is gone. After a restore, the access rules, the roles and the permissions are checked and any custom role password the backup does not carry is reset.

## 10. Current state against the target
### 10.1 What is already built and must not be rebuilt
Verified in the repository at commit `67149a2` and in the database functions in `sql/`.

| Working today | Where |
| --- | --- |
| Username sign-in mapped to an internal email, session restore, inactive account blocked | `A-AUTH-01`, `A-AUTH-05`, `A-AUTH-07` |
| Four-role rail, except head of sales | `A-AUTH-06`, partly |
| Row-level security on every table, with the helper predicates | `A-AUTH-08` |
| Revoked `PUBLIC` and `anon` execute on all functions, regranted to `authenticated` | `sql/56` |
| `crm_save_result` writing state, attempt, meeting and DND in one transaction | `S-LEAD-10.R1` |
| `pull_batch`, `close_batch`, `crm_return_to_pool`, `crm_route_leads`, `crm_lead_result_routing` | `S-PIPE-01`, `S-PIPE-03`, `O-DIST-02`, `D5` partly |
| The lead panel with its result fields, CIL box, roleplay, call history | `S-LEAD` mostly |
| Calendar month and week, day list, seller picker | `S-CAL` |
| Resale units, photos, interests, requests, broadcasts with read receipts | `S-RESALE`, `S-REQ`, `S-BCAST` |
| Labels, label shares, campaign upload, import with column mapping and duplicate dropping | `S-LABEL`, `O-IMPORT` |
| Data table with filters, saved filters, columns, CSV export with BOM and formula neutralisation | `O-DATA` |
| Users, org chart, attendance punch with geofence, work hours, knowledge map, ROI | `O-USERS`, `O-ATT`, `S-KNOW`, `S-TOOLS` |
| Install as an app, self-update on a new build, drafts per field | `A-SHELL` mostly |
| The lead panel takes a result on a lead the seller owns whether or not it sits in an open batch, verified in the running app on 30 December 2026 | `S-PIPE-22.R9`, `S-PIPE-22.R10` (was `S-PIPE-22.R2`), `S-PIPE-14.R4`, `S-PIPE-14.R5`, `S-PIPE-14.R6` (was `S-PIPE-14.R1`), `A-UI-03.R2`, `A-UI-03.R3` (was `A-UI-03.R1`) |

### 10.2 The gaps
| Requirement | What the live system does | What the HLD requires |
| --- | --- | --- |
| `A-AUTH-06.R1`, `O-PIPE-05.R6`, `O-PIPE-05.R7` (was `O-PIPE-05.R2`) | Three role codes: seller, team lead, owner. No head of sales, and the owner's rail is the only management rail | Four roles, the head of sales with their own ten screens and their own settings rights |
| `A-AUTH-06.R1`, `S-RESALE-02.R4`, `S-RESALE-02.R5` (was `S-RESALE-02.R1`), `S-RESALE-03.R1` | The seller rail carries a resale tab, eight tabs | Seven seller tabs; a seller saves a unit only from inside the lead's «ريسيل» result |
| `D3`, `S-PIPE-14.R4`, `S-PIPE-14.R5`, `S-PIPE-14.R6` (was `S-PIPE-14.R1`), `O-IMPORT-05.R1` | No source column and no source field anywhere | A source chosen by the adder, written once, never rewritten, shown read only in بيانات الليد, and credited in reports |
| `S-PIPE-14.R7`, `S-PIPE-14.R8` (was `S-PIPE-14.R3`) | The adder is written into `leads.case_owner_id` by the add-client path and shown as صاحب الكيس; the import carries no author and nothing shows who logged the lead | The account that logged it, recorded automatically at creation, read only beside the source, and distinct from both |
| `S-PIPE-19.R2` | `leads.pull_count` exists in the database and is incremented; the app never reads or shows it | A pull count column in every lead list, the data table and the export |
| `S-PIPE-16.R3`, `S-PIPE-16.R4` (was `S-PIPE-16.R1`), `S-PIPE-16.R5`, `S-PIPE-16.R6`, `S-PIPE-16.R7` (was `S-PIPE-16.R2`) | No batch size setting and no screen to change one | A size in settings, default 10, changed by the head of sales or the owner, recorded |
| `S-PIPE-17.R1` | The refusal exists in the database; the screen does not name the leads still open | The close names the leads that block it |
| `D1`, `D2`, `S-PIPE-20.R1` to `S-PIPE-20.R5` | No cooling period is computed anywhere in the repository. `leads.locked_until` exists and is cleared on a return to the pool, and whatever writes it is outside the repository. No attempt cap is enforced | Cooling written on the attempt that ends it, the cap counted across sellers, both released by themselves |
| `S-PIPE-22.R4`, `S-PIPE-22.R5`, `S-PIPE-22.R6`, `S-PIPE-22.R7`, `S-PIPE-22.R8` (was `S-PIPE-22.R1`), `Q1`, `Q5` | No pool flag, no clock, no sweep wired to the app | A clock from the later of the last activity and the next scheduled date, a flagged return to the pool, and the first seller takes it |
| `S-DEAL-01`, `S-DEAL-02`, `M8`, `Q2` | No sale record, no split, no commission, no closed-deals tab | One sale per lead, a split set by the owner or the head of sales, the commission computed in one place |
| `O-FREE-01.R2`, `O-FREE-01.R3` (was `O-FREE-01.R1`), `O-FREE-02.R2`, `O-FREE-02.R3`, `O-FREE-02.R4` (was `O-FREE-02.R1`), `O-FREE-03.R2`, `O-FREE-03.R3`, `O-FREE-03.R4` (was `O-FREE-03.R1`), `O-FREE-05.R2`, `O-FREE-05.R3` (was `O-FREE-05.R1`) | No freelancer register, no freelancer field on a lead, and no freelancer commission on a sale | A register of a name, a phone and one term; the freelancer carried from intake to the sale; its commission computed once beside the seller's; a period statement the owner marks paid |
| `S-LABEL-03.R4`, `S-LABEL-03.R5`, `S-LABEL-03.R6` (was `S-LABEL-03.R1`), `O-PIPE-05.R6`, `O-PIPE-05.R7` (was `O-PIPE-05.R2`) | `routing` holds shares, priority and a daily cap, and `crm_route_leads` hands a set of leads to one seller by hand | An automatic router by mode: fixed seller, round robin in priority order, or shares, skipping an inactive seller and one at their cap |
| `O-DIST-03.R4`, `O-DIST-03.R5` (was `O-DIST-03.R1`), `O-DIST-03.R6`, `O-DIST-03.R7` (was `O-DIST-03.R2`) | No reassignment screen or call | Move a seller's owned leads to another seller or to the pool, with a reason and a count |
| `O-DIST-06.R2`, `O-DIST-06.R3`, `O-DIST-06.R4` (was `O-DIST-06.R1`), `Q3` | No per-seller load cap. The only cap is `routing.daily_cap`, per label | One cap per seller, default 50, blocking every path into that seller |
| `O-KPI-06.R1`, `O-KPI-06.R2` | No targets and no comparison view | Monthly targets per seller and team, and two periods side by side |
| `O-AUDIT-01.R3`, `O-AUDIT-01.R4` (was `O-AUDIT-01.R1`), `O-AUDIT-02` to `O-AUDIT-05` | `lead_events` holds an actor and a time and is read only to find sellers with no activity. No field-level trail, no account, export, distribution or settings log | Four logs with who, when, old and new, each read by its own audience |
| `S-NOTIF-03.R1`, `S-NOTIF-03.R6`, `S-NOTIF-03.R7` (was `S-NOTIF-03.R5`), `O-OPS-03.R1` | Nine events hardcoded in the app, defaults hardcoded per role, no owner-only event | One event list, a per-role default held in settings, the owner's set built by adding to the manager set |
| `O-OPS-04.R1`, `O-OPS-04.R3`, `D7` | No purge and no customer deletion path | A 36 month purge per data type, and an anonymising deletion that keeps the counts |
| `O-OPS-02.R1`, `O-OPS-02.R2` | No error monitoring | Faults recorded with severity and routed to the owner and the head of sales |
| `O-OPS-01.R5`, `O-OPS-01.R6` (was `O-OPS-01.R1`) to `O-OPS-01.R4` | The app has a rollback snapshot; there is no evidence of the weekly dump, a bucket export or a restore test | The plan backup, a monthly dump, a bucket export and a quarterly restore test |
| `O-ATT-01.R3`, `O-ATT-01.R4` (was `O-ATT-01.R1`) | closed by 0116: punches now carry `late_minutes` and `early_minutes`, stamped at write | — |
| `S-LEAD-17.R2` | Meeting details are JSON in `meetings.result`, with real columns written only when they happen to exist | One store for the details, shown in the day list |
| `A-AUTH-04.R1` | Sign-out leaves cached screens, drafts and the saved tab behind | Only the build, the language and the theme survive |
| `S-PIPE-04.R3`, `S-PIPE-04.R4` (was `S-PIPE-04.R1`), `O-PERF-01.R2` | The owned-lead list is cut at 300 with no control to load the rest | 300 at a time with a control, and no ceiling |
| `S-REQ-02.R3`, `S-REQ-02.R4`, `S-REQ-02.R5` (was `S-REQ-02.R1`), `A-AUTH-08.R4`, `A-AUTH-08.R5` (was `A-AUTH-08.R1`) | A request decision is a direct table update, guarded by policy only | The decision is a function that re-checks the decider and refuses a second decision |
| `D8`, `A-UI-01` to `A-UI-08` | The panel is one long form with fields inline; boxes exist for some results only | Eight titled boxes in a fixed order, one declaration driving every surface |
| `A-SHELL-05.R1` | The dictionary covers the seller screens; management screens are untested for leaks | Every screen covered in both languages |

## 11. Decisions the LLD must make
These are open on purpose. The requirement set does not settle them, and this document does not invent an answer.

1. **The assignment function's shape.** One function with a reason code, or a small family that shares one internal claim. How the three current paths into `owner_id` are retired, and in what order, so no path is left writing an owner directly.
2. **Where the time settings live.** The private pool period is per team and per seller with 14 days as the start (`S-PIPE-22.R4`, `S-PIPE-22.R5`, `S-PIPE-22.R6`, `S-PIPE-22.R7`, `S-PIPE-22.R8` (was `S-PIPE-22.R1`)); the cooling period and the attempt cap are also configurable in principle. Whether these are columns on `profiles` and `teams`, or rows in a settings table, and how a sweep resolves the most specific value for 25,000 leads without a query per lead.
3. **How the cooling end is enforced.** A stored `cooling_until` recomputed by a job, or computed at read time from the attempt history. The first is simpler to read, the second cannot drift.
4. **The sweep's cadence and shape.** How often the pool sweep runs, how many leads it handles per pass, and how it proves it did not overlap itself.
5. **The sale's split.** Split columns on `sales` with a history table, or split rows. Where the percentage lives when the split changes after the sale, and whether the commission is recomputed or stored per version.
6. **The four logs.** Four tables, or one table with a kind column and per-kind policies. The read rules differ, and the permission matrix names each.
7. **Targets.** One row per period, scope and metric, or a table per metric. How a period is keyed in Cairo months.
8. **Paging.** Keyset or offset at 25,000 leads, and the exact shape of the "load the rest" control on the batch tab.
9. **Import at scale.** Client-side parsing as today, or a server-side path for a 25,000 row file, and where phone normalisation lives so the import, the add-client popup and the profile save share one rule (`O-IMPORT-02.R3`, `A-SHELL-02.R2`).
10. **Meeting details.** Real columns with a one-time migration of the JSON already in `meetings.result`, or a jsonb column declared as the store. Either way, one store.
11. **The head-of-sales role.** A fourth `role_code` value with policy edits across every table, or a helper that treats two codes alike so the policies change once. The second is less work and more fragile; the LLD should say which and why.
12. **The notification log's retention.** `D7` leaves it open. The LLD must propose a period, and the owner decides it.
13. **Staging.** Whether a second Supabase project is kept for the quarterly restore test only, or also used as a staging environment.
14. **The panel renderer.** The single box declaration that drives the seller panel, the manager lead view and the calendar day list (`A-UI-06.R1`), and how a box declares which results show it.
15. **The app's shape.** One `app.js` as today, or a build step that splits it. The modules in section 6 are the natural split, and the LLD should decide before sales, targets and the logs are added rather than after.
16. **Refusal messages.** Which Arabic strings live in the server response and which in the dictionary, since some requirements name the exact wording (`S-PIPE-14.R2`, `S-LEAD-19.R2`).
17. **`case_owner_id`.** The live app writes the adder into `leads.case_owner_id` and shows it as صاحب الكيس. Whether that column becomes the logged-by fact, or a new `logged_by` sits beside it and `case_owner_id` keeps its own meaning, is the LLD's call (`S-PIPE-14.R7`, `S-PIPE-14.R8` (was `S-PIPE-14.R3`)).
19. **The freelancer payout model.** Whether a payout is a row per freelancer per period with a paid mark, or a paid mark on each sale line, and how a period is keyed in Cairo months so a sale that lands after the period closed is counted once (`O-FREE-05.R2`, `O-FREE-05.R3` (was `O-FREE-05.R1`)).
20. **The result set.** Keep the eight results as rows in `lead_status` with a behaviour column, or move them to an enum plus a behaviour table. A ninth result must be a data change, not a code change in five places (`D4`).
