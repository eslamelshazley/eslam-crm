> **Stale.** This file describes the system as it was at build 0607: 164 requirements, 20 areas, 107 sub-features.
> `requirements.json` is now at 266 requirements and 26 areas, and `docs/HLD.md` is the current high-level design.

# CRM architecture

The whole CRM split into the parts it is made of: what each module is responsible for, what it talks to, and where its data lives. Written for the owner, not for a developer.

- Live app: https://eslam-crm.vercel.app · build `20261230-0607`.
- Source: `eslam-crm` at commit `8607057` (`app.js`, `index.html`, `config.js`, `sw.js`, `sql/`).
- Inventory: `FEATURES.md` and `requirements.json` at the same commit — 8 high-level features (H1-H8), 107 sub-features in 20 areas, 164 requirements.
- Owner-only screens (overview, import, users, distribution, attendance) were read in the source, not walked live.
- Architecture facts below are read from the code, not assumed.

## The shape of it

The CRM is one web app, one database and one place to deploy. The app is plain HTML, CSS and JavaScript, installed from the browser like an app. Sign-in, the database and file storage are Supabase. The files are served by Vercel. Nothing runs on a server you rent, and there is no separate API server: the app talks to the database directly.

That shape is why it is cheap and quick to load, and why the rules matter so much. With no API in the middle, every permission has to be enforced in the database itself. It is: tables are protected row by row, and the operations that must not half-happen (saving a result, pulling a batch, routing leads, punching attendance) are database functions.

| Layer | What it is | What it decides |
| --- | --- | --- |
| Device app | Screens, drafts, language, theme, the offline shell, the build number | Owns nothing permanent |
| Sign-in and profiles | Supabase Auth plus the profile row that carries role, manager and the active flag | Says who you are |
| Access rules | Row-level security on every table, and database functions for anything that must not half-happen | Says what you may do |
| Data | Postgres tables for leads, results, meetings, units, requests, notices, accounts and attendance. Two file stores: CIL proof photos and resale photos | Keeps it |
| Automation | Triggers that write notifications and route leads, plus one server function for accounts | Acts with no screen open |

## The module map

Fourteen modules cover the twenty feature areas. Every sub-feature and every requirement belongs to exactly one module, so the counts add up to 107 sub-features and 164 requirements.

| # | Module | Area | Sub-features | Requirements | High-level feature |
| --- | --- | --- | --- | --- | --- |
| M1 | Access and session | `A-AUTH` | 7 | 12 | H1 |
| M2 | App shell and device layer | `A-SHELL` | 9 | 12 | H1 |
| M3 | Lead pool, batches and pipeline | `S-PIPE` | 14 | 22 | H2 |
| M4 | Lead results and the lead panel | `S-LEAD` | 19 | 30 | H2 |
| M5 | Calendar | `S-CAL` | 6 | 7 | H3 |
| M6 | Notifications and reminders | `S-NOTIF` | 5 | 8 | H3 |
| M7 | Knowledge and tools | `S-KNOW`, `S-TOOLS` | 4 | 6 | H5 |
| M8 | Resale | `S-RESALE` | 6 | 9 | H4 |
| M9 | Requests and broadcasts | `S-REQ`, `S-BCAST` | 6 | 7 | H4 |
| M10 | Labels and routing | `S-LABEL` | 3 | 5 | H5 |
| M11 | Manager pipeline screens | `O-PIPE` | 6 | 7 | H6 |
| M12 | Overview, KPI and data | `O-OVER`, `O-KPI`, `O-DATA` | 8 | 16 | H6 |
| M13 | Import and distribution | `O-IMPORT`, `O-DIST` | 6 | 10 | H7 |
| M14 | People and attendance | `O-USERS`, `O-ATT` | 8 | 13 | H8 |
| | **Total** | 20 areas | **107** | **164** | 8 |

## How the modules line up with H1-H8

`FEATURES.md` groups the same inventory into 8 high-level features. Each high-level feature splits into two of the modules above, except H7 and H8, which are one module each. The requirement counts on both sides agree.

| High-level feature | Sub-features | Requirements | Modules that cover it |
| --- | --- | --- | --- |
| **H1** Access and the shell | 16 | 24 | M1 (12) + M2 (12) |
| **H2** Working the pipeline | 33 | 52 | M3 (22) + M4 (30) |
| **H3** Calendar and notifications | 11 | 15 | M5 (7) + M6 (8) |
| **H4** Resale and team coordination | 12 | 16 | M8 (9) + M9 (7) |
| **H5** Labels, knowledge and tools | 7 | 11 | M7 (6) + M10 (5) |
| **H6** Management views and reporting | 14 | 23 | M11 (7) + M12 (16) |
| **H7** Lead intake and distribution | 6 | 10 | M13 (10) |
| **H8** People and attendance | 8 | 13 | M14 (13) |

So a requirement code in `requirements.json` resolves to a module in one step: take its area, then the area row above. `S-LEAD-12.R2` is area `S-LEAD`, so module M4, under H2.

## How one call goes through the system

1. A seller signs in. Supabase Auth checks the password, the app reads the profile row, and the role picks the rail.
2. «اسحب سحبة» calls `pull_batch`. The database picks leads for that seller, skips blocked numbers, and opens a batch.
3. The batch tab reads the open batch plus the leads the seller already owns.
4. «رد» opens the lead panel with the stored result and its fields.
5. Picking a result shows that result's fields. Saving calls `crm_save_result`, which writes the status, the attempt and any meeting in one transaction.
6. The routing rule runs: a lead that leaves follow-up or meeting goes back to the pool.
7. Triggers write notifications for the people affected. The bell, the badge and the phone notification read those rows.
8. The calendar reads the meeting and the callback time. KPI and the data screen read the same attempts, minus the voided ones.

## M1 · Access and session

`A-AUTH` · H1 Access and the shell

| | |
| --- | --- |
| Who uses it | All four roles |
| Screens | Login card, avatar menu, my account |
| Data it owns | `profiles` (role, manager, active flag), Supabase Auth users |
| Talks to | Every other module reads the role; the database checks it again on each read and write |
| Covers | 7 sub-features, 12 requirements |

Decides who gets in, which role they get, and what their phone keeps after they leave.

**How it works**

- The login card takes a username and a password. The app turns the username into an internal address (`username@crm.local`) and Supabase Auth checks the password.
- The app then reads the profile row: name, username, role, active flag. An inactive account is signed out at once with «الحساب ده مش مفعّل».
- The role picks the rail and the landing screen, and the last tab is remembered per user on the device.
- At boot a stored session goes straight in. If the session cannot be read, the app retries twice, then shows the login card.

**Rules it enforces**

- A wrong username and a wrong password give one message, so the card never says which was wrong.
- A password under six characters is refused before anything is sent.
- Sign-out should leave only the build number, language and theme on the device.

> **Worth knowing:** the sign-out rule is `A-AUTH-04.R1`. It fails on the live build today because the cached screens and drafts stay behind; the fix is in the current build.

## M2 · App shell and device layer

`A-SHELL` · H1 Access and the shell

| | |
| --- | --- |
| Who uses it | All four roles |
| Screens | Header, search, account card, language, theme, install, update |
| Data it owns | Device only: build, language, theme, drafts, saved tab, ROI sheet, column and filter choices |
| Talks to | Wraps every screen; reads `profiles` for search and the account card |
| Covers | 9 sub-features, 12 requirements |

The frame around every screen, and everything the app keeps on the phone so work is not lost.

**How it works**

- The theme is set before the first paint, so dark mode does not flash white.
- One dictionary in `i18n.js` swaps every label between Arabic and English and flips the page direction. There is no per-screen switch.
- Text typed in a field is saved on the device as you type, keyed by user, screen and field, and put back when the screen opens again.
- Each tab keeps its markup in memory and restores it on return, so moving between tabs does not refetch.
- A build mismatch reloads the page once. A screen that throws shows a message and returns to the pipeline.

**Rules it enforces**

- Language and theme survive a reload; a half-typed note survives leaving the lead.
- Nothing stored here is shared between users on one device once sign-out clears it.

> **Worth knowing:** the phone keeps a lot: drafts, the saved tab, the ROI sheet, column and filter choices. That is why sign-out clearing is a security item, not a nicety.

## M3 · Lead pool, batches and pipeline

`S-PIPE` · H2 Working the pipeline

| | |
| --- | --- |
| Who uses it | Seller, and managers through M11 |
| Screens | Pipeline tabs: batch, campaign, future interest, follow-up, meeting, held |
| Data it owns | `leads`, `lead_state`, `batches`, `batch_leads`, `attempts`, `lead_pool` (unassigned and unblocked) |
| Talks to | M4 opens a lead, M6 writes the notifications, M10 supplies the labels |
| Covers | 14 sub-features, 22 requirements |

Moves leads from the pool into a seller's hands, and shows the right list at the right moment.

**How it works**

- «اسحب سحبة» calls `pull_batch`. The database picks the leads, skips blocked numbers, and opens a batch with its `batch_leads` rows for that seller.
- The batch tab reads the open batch plus any lead the seller already owns outside it, so an owned lead is never invisible.
- «اقفل السحبة» calls `close_batch`, which returns the leads that did not qualify to the pool.
- Each sub-tab reads the same tables with a different filter. A row shows name, phone, status, DND, labels and a CIL mark.
- «+ إضافة عميل» writes a lead straight into the seller's list.

**Rules it enforces**

- A blocked number is never handed out.
- Follow-up and meeting are the only results that keep a lead with the seller. Moving away from them returns it to the pool.

> **Worth knowing:** a pull moves real leads, so the test suite runs it only with an explicit flag.

## M4 · Lead results and the lead panel

`S-LEAD` · H2 Working the pipeline

| | |
| --- | --- |
| Who uses it | Seller; managers read the same leads through M11 |
| Screens | Lead panel, result picker, call history, CIL box, roleplay |
| Data it owns | `lead_state`, `attempts`, `meetings`, `roleplays`, `leads` (DND, meeting time), the private `cil` photo bucket |
| Talks to | M3 lists the leads, M5 takes the meeting, M6 notifies, M10 labels |
| Covers | 19 sub-features, 30 requirements |

The one place a call gets recorded. Almost every number the business counts comes from here.

**How it works**

- Tapping a name opens the panel under the row with the stored result and its fields.
- The picker has eight results, and each one shows only its own fields. Follow-up needs a next-call time; meeting needs a meeting time.
- «سجّل» calls `crm_save_result`, which writes the status, the attempt and any meeting in one transaction. If that call fails, the app falls back to separate writes so a save never stops silently.
- «مردش» records a no-answer attempt and offers an eight-second undo. The undo voids the attempt, so it stops counting.
- DND saves the moment it is ticked. The CIL question shows the mail text, a photo upload and a sent mark.

**Rules it enforces**

- One save is one attempt.
- «مش مهتم» and «بروكر» block the number when saved.
- A seller sees labels but cannot change them.

> **Worth knowing:** «بروكر» exists on the live picker but is missing from the test expectations, so it is the one result with no test. CIL and call history have no test either.

## M5 · Calendar

`S-CAL` · H3 Calendar and notifications

| | |
| --- | --- |
| Who uses it | All four roles |
| Screens | Month grid, week view, day list, seller picker |
| Data it owns | `meetings`, `lead_state` (callback time), `leads`, `profiles` for seller names |
| Talks to | M4 writes the meeting and the callback; M3 opens the lead from an event |
| Covers | 6 sub-features, 7 requirements |

Puts meetings and callbacks on a timeline that a seller and a manager can both read.

**How it works**

- Loads the meetings in the visible range and the callback times of interested leads, then draws a month grid with a dot per event and a day list.
- The week view shows the same events by hour and scrolls to today.
- The day key is computed in Cairo time, so an evening event stays on its own day.
- Tapping an event opens the lead on the tab that owns it.

**Rules it enforces**

- Only the visible range loads.
- A team lead sees their team and themselves; head of sales and owner can pick any seller.

> **Worth knowing:** meeting details (approach, developer, project, place, feedback) are captured in the panel and shown in the day list once the meeting is marked held.

## M6 · Notifications and reminders

`S-NOTIF` · H3 Calendar and notifications

| | |
| --- | --- |
| Who uses it | All four roles |
| Screens | Bell and badge, notifications screen, phone switches, reminders |
| Data it owns | `notifications`, `notification_settings`, `push_subscriptions`; reminder state stays on the device |
| Talks to | Written by database triggers from M3, M9 and M10; read by the header and the rail |
| Covers | 5 sub-features, 8 requirements |

Tells the right person that something happened, in the app and on the phone.

**How it works**

- Database triggers write the notification rows. A lead assigned to a seller writes «ليد جديد», and a lead taken away writes «ليد اتسحب منك».
- A lead that arrives through a pull writes nothing, so a batch does not flood the seller.
- The bell and the rail badge read the unread count. «علّم الكل مقروء» clears it.
- Each event has a phone switch per user. A failed save puts the switch back.
- Phone notifications register a subscription with the browser and store it per device. On iPhone the app has to be installed on the home screen.

**Rules it enforces**

- A reminder pops once per event, with snooze and dismiss.
- A switch that fails to save reverts and says so.

## M7 · Knowledge and tools

`S-KNOW`, `S-TOOLS` · H5 Labels, knowledge and tools

| | |
| --- | --- |
| Who uses it | All four roles; managers add pins |
| Screens | Knowledge map, section pages, ROI calculator |
| Data it owns | `knowledge_pages`, `knowledge_files`, `map_points`; the ROI sheet stays on the device |
| Talks to | Reads nothing else; the map is drawn in the browser with the map library |
| Covers | 4 sub-features, 6 requirements |

Reference material for sellers, and the ROI calculator.

**How it works**

- «معرفة» draws a map with pins for areas and projects and a list beside it. Tapping a name centres the map.
- Each node opens a page of text and a file list. Files are stored inside the database row, which keeps setup simple and makes large files a poor fit.
- Managers add pins with a name, coordinates and radius.
- The ROI tool takes a paid amount, a growth rate and per-year rates, then shows year value, year ROI, cumulative ROI and the average.

**Rules it enforces**

- Only managers add or move pins.
- ROI numbers are computed in the browser, not on the server.

## M8 · Resale

`S-RESALE` · H4 Resale and team coordination

| | |
| --- | --- |
| Who uses it | All four roles; managers edit any unit |
| Screens | Units list and filter, unit form, unit card, interested clients |
| Data it owns | `resale_units`, `resale_unit_owner`, `resale_interests`, `contact_requests`, the `resale` photo bucket |
| Talks to | M9 carries the approval, M4 hands a lead over when the result is «ريسيل» |
| Covers | 6 sub-features, 9 requirements |

Units a seller has for sale, and the owner's phone number kept behind an approval.

**How it works**

- A unit holds project, area, type, size, rooms, price, payment, down payment, finishing, rent, delivery date, owner name and phone, photos and notes. Each unit gets a code (`RS-0001` and up).
- Photos are shrunk in the browser, then uploaded. The card reads them from a public link.
- A seller attaches a lead to a unit as interested. Asking for the owner's number creates a contact request.
- The unit's owner approves or refuses, and only approval releases the number.

**Rules it enforces**

- The remaining amount is derived from price and down payment, never typed.
- Status moves between available, reserved, sold and withdrawn.

> **Worth knowing:** resale photos are readable by anyone who has the link. CIL proof photos are not: they are signed for one hour at a time.

## M9 · Requests and broadcasts

`S-REQ`, `S-BCAST` · H4 Resale and team coordination

| | |
| --- | --- |
| Who uses it | All four roles; managers send broadcasts |
| Screens | Requests screen, requests popup, broadcast composer, sent list |
| Data it owns | `contact_requests`, `broadcasts`, `broadcast_recipients` |
| Talks to | M8 raises the request, M6 notifies both sides |
| Covers | 6 sub-features, 7 requirements |

Decisions that need a person, and messages from managers to the team.

**How it works**

- A request is a row with a requester, a target, a state (pending, approved, declined), who answered and when.
- The requests screen splits into mine, waiting on me, and answered. A popup shows pending requests once on sign-in.
- A reminder call nudges whoever must decide.
- A broadcast writes one message row plus one recipient row per person, so read tracking is per person and the sender sees who read it.

**Rules it enforces**

- An answered request records who answered and hides its buttons.
- A broadcast with no message or no recipient is refused.

## M10 · Labels and routing

`S-LABEL` · H5 Labels, knowledge and tools

| | |
| --- | --- |
| Who uses it | Team lead, head of sales, owner |
| Screens | Labels screen, label picker, label distribution, campaign upload |
| Data it owns | `labels`, `lead_labels`, `routing`, `lists` |
| Talks to | M3 shows the chips, M11 uploads campaigns, M13 routes to sellers |
| Covers | 3 sub-features, 5 requirements |

How leads get grouped, and how a campaign's leads are split between sellers.

**How it works**

- A label has a name and a kind: list, campaign, project or segment. A join table links labels to leads, many to many.
- A manager creates, renames and deletes labels, and assigns them from the labels screen or from a lead row.
- Routing keeps a share per seller for a label, and `crm_route_leads` assigns a set of leads to one seller.
- The campaign screen uploads a list under a campaign label and can route new leads automatically by those shares.

**Rules it enforces**

- Shares must add up to 100%.
- A seller sees labels; only a manager changes them.

## M11 · Manager pipeline screens

`O-PIPE` · H6 Management views and reporting

| | |
| --- | --- |
| Who uses it | Team lead, head of sales, owner |
| Screens | Batch, follow-up, meeting, held, campaign and future-interest screens |
| Data it owns | The same tables as the seller pipeline, read across a team or the company |
| Talks to | M3 and M4 write the rows this module reads; M10 routes campaigns |
| Covers | 6 sub-features, 7 requirements |

The same pipeline, seen across a team or the whole company.

**How it works**

- The batch screen lists every batch in scope with its size and state.
- The follow-up screen lists interested leads with their callback time, seller and a late flag.
- The meeting and held-meeting screens show what is coming and what happened.
- The campaign screen uploads or pastes a list, drops duplicates and blocked numbers, and can switch routing on.
- The future-interest screen lets a manager change a lead's date, status and note, and put it back into play.

**Rules it enforces**

- Scope is the team for a team lead and the company for head of sales and owner.
- The screen does not decide scope; the database does.

## M12 · Overview, KPI and data

`O-OVER`, `O-KPI`, `O-DATA` · H6 Management views and reporting

| | |
| --- | --- |
| Who uses it | Head of sales, owner |
| Screens | Overview, KPI, data table, saved filters, CSV export |
| Data it owns | `leads`, `lead_state`, `attempts`, `batches`, `meetings`, `labels`, `saved_filters` |
| Talks to | Reads what M3, M4 and M5 wrote; no writes of its own |
| Covers | 8 sub-features, 16 requirements |

The numbers, and the full lead table behind them.

**How it works**

- The overview counts the pool, this week's attempts, qualified leads and meetings, and lists the five newest leads.
- KPI builds a row per seller for today, seven days, thirty days or a custom range: batches, distinct leads, answered calls, follow-ups, meetings, and a total row.
- The data screen queries the database with the filters on screen (seller, status, project, budget, payment, DND, touched, text, dates, labels), sorts, pages fifty rows and shows the columns you pick.
- A filter set can be saved under a name. CSV export reads every filtered row, not just the page, and writes a UTF-8 file with Arabic headers.

**Rules it enforces**

- Voided attempts are left out of every count, and a lead pulled twice counts once.
- The export neutralises any cell that starts with `=`, `+`, `-` or `@`.

## M13 · Import and distribution

`O-IMPORT`, `O-DIST` · H7 Lead intake and distribution

| | |
| --- | --- |
| Who uses it | Owner |
| Screens | Import, add client, distribution buckets |
| Data it owns | `lists`, `leads`, `lead_pool`, `suppression`, `labels`, `lead_labels` |
| Talks to | M10 supplies labels and shares, M3 shows the leads it routes |
| Covers | 6 sub-features, 10 requirements |

Getting bought lists into the database cleanly, and deciding who gets them.

**How it works**

- An import records the list: name, vendor, price, kind (bought list, campaign, project owners, segment) and the labels every lead from it gets.
- Excel or CSV is read in the browser. The first row is taken as headers and each column is mapped to a field or to Ignore. Several sheets can be chosen.
- Rows can be pasted instead of a file. Existing phones and blocked numbers are dropped, and the report says how many were added and skipped.
- Distribution lists unassigned leads in buckets, lets the owner tick them, and sends them to a seller with `crm_route_leads` or back to the pool with `crm_return_to_pool`.

**Rules it enforces**

- An import without a phone column is refused.
- A returned lead clears its owner and notifies the seller it left.

## M14 · People and attendance

`O-USERS`, `O-ATT` · H8 People and attendance

| | |
| --- | --- |
| Who uses it | Owner; every seller punches |
| Screens | Users, org chart, attendance log, office points, work hours, punch button |
| Data it owns | `profiles`, `profile_phone_history`, `office_points`, `attendance`, `settings` |
| Talks to | The only module with code outside the database: the `admin-users` function |
| Covers | 8 sub-features, 13 requirements |

Accounts, reporting lines, and who was at the office.

**How it works**

- The users screen creates, edits, disables and deletes accounts through the `admin-users` function. It is the only code that runs outside the database, because creating a login needs the service key, which never reaches a browser.
- The org chart draws everyone under their manager and saves a manager change made by dragging.
- «تسجيل حضور» reads the phone's location and calls `crm_attendance_punch`, which checks the distance to the office points and writes the punch with late and early minutes.
- The attendance log filters by day or range and by seller, in Cairo time.

**Rules it enforces**

- You cannot delete your own account or another owner's.
- A punch outside every active office radius is refused with the distance.
- One check-in and one check-out per day.

## Where the data lives

| Tables | What they hold | Module |
| --- | --- | --- |
| `leads` | One row per client: name, phone, project, owner, attempt count, last call, DND flag, entry time | M3 |
| `lead_state` | The current result per lead and the fields that result needs: budget, payment, down payment, area, type, note, callback time | M4 |
| `attempts` | Every call or message: seller, batch, channel, outcome, note, voided flag | M4 |
| `batches`, `batch_leads` | A pull and the leads in it, with the time each lead was added and closed | M3 |
| `meetings` | Meeting time, seller, kind, place, developer, feedback, held flag, result | M5 |
| `labels`, `lead_labels`, `routing` | The label list, the join to leads, and the per-seller shares used to split a campaign | M10 |
| `resale_units`, `resale_interests`, `resale_unit_owner` | Units, the leads interested in each, and who owns the unit | M8 |
| `contact_requests` | A request to share a number or ask for something, with its state and who answered | M9 |
| `broadcasts`, `broadcast_recipients` | A message and one row per recipient, which is how read tracking works | M9 |
| `notifications`, `notification_settings`, `push_subscriptions` | In-app notices, the per-event phone switches, and the device subscriptions | M6 |
| `knowledge_pages`, `knowledge_files`, `map_points` | Reference text per node, files stored inside the row, and map pins | M7 |
| `lists`, `suppression` | Imported list details, and the numbers that must never be handed out | M13 |
| `profiles`, `profile_phone_history` | Accounts: name, username, role, manager, active flag, phone history | M14 |
| `office_points`, `attendance`, `settings` | Office geofences, punches with distance and lateness, and work hours | M14 |
| `saved_filters` | Named filter sets for the data screen | M12 |
| Bucket `cil` | CIL proof photos behind one-hour signed links | M4 |
| Bucket `resale` | Unit photos on public links | M8 |

## Who can do what

The code has three shells: seller, team lead and owner. The role on the profile picks one. The rail then shows that role's screens, but the rail is not the gate: the database checks the role on every read and write, so hiding a button is never the only protection.

| Role | What they see | Scope |
| --- | --- | --- |
| Seller | Pipeline, calendar, knowledge, resale, requests, broadcasts, notifications, tools | Own leads |
| Team lead | The seller rail plus labels, and the pipeline screens for the team | Team |
| Head of sales | The management screens: overview, KPI, data, labels, pipeline, calendar, resale, requests, broadcasts, knowledge | Company |
| Owner | Everything, plus users, import, distribution and attendance | Company |

## Security

- Every table is protected row by row. A seller can read their own leads and the shared reference data, not the whole company.
- The database functions that change state check the role inside the function, so a crafted request cannot do more than the screen allows.
- Public execute rights were revoked on every function, then granted back only to signed-in users, function by function.
- CIL proof photos sit in a private bucket and are signed for one hour at a time. Resale photos are public links.
- CSV export neutralises cells that start with a formula character, so a client name cannot run in Excel.

## Releases

1. The build number sits in three places: `index.html`, the service worker and the version on every asset link. They move together or the app reloads itself.
2. A deploy replaces the static files. The service worker always tries the network for the page first, so a new build is not served from cache.
3. An open tab that sees a different build reloads once, by itself.
4. Database changes are applied to Supabase as numbered SQL files, in order, separately from the app deploy.
5. One person deploys. Changes go over with checksums rather than one person overwriting another.

## What is not covered yet

- Of 107 sub-features, 17 have a test that asserts them, 11 are partly tested, and 79 have none. `requirements.json` is the list to close that gap against.
- The owner-only screens (overview, import, users, distribution, attendance) were read from the source, not walked live, because no owner account was provided.
- The repository source is build `0601` while the live app reports `0607`. The newest database migrations, including the undo function, live in the database and are not in the repo's `sql/` folder yet.
- The `admin-users` function is not in the repository, so account creation and deletion cannot be reviewed from the code there.
- The language dictionary covers the seller screens in testing. The management screens are untested for leaks in either direction.

> **One live defect:** sign-out does not yet clear the cached screens, drafts and saved tab on the device. The rule is `A-AUTH-04.R1`, the test fails on the live build, and the fix is in the build now going out.

## Sources

- `eslam-crm` commit `8607057`: `FEATURES.md`, `requirements.json`, `app.js`, `index.html`, `config.js`, `sw.js`, `sql/53`-`sql/59`.
- Live app https://eslam-crm.vercel.app reporting build `20261230-0607`, read 30 Dec 2026.
- Module and requirement counts recomputed from `requirements.json` at that commit; they add up to 107 sub-features and 164 requirements.
