# CRM features and their tests

The CRM as 8 high-level features. Under each one are its sub-features, and under each sub-feature the requirements a test case has to assert. Every row carries a stable code, so a case and a requirement keep the same name as the list grows.

- Build: `20261230-0609` (the build the live app reports; the first pass was written against `0605`).
- App: https://eslam-crm.vercel.app · walked live as `qa` (seller) and `hos` (head of sales).
- Owner-only screens (overview, import, users, distribution, attendance) were read from the build source, not walked live, because no owner account was provided.
- 8 high-level features, 143 sub-features in 25 areas, 247 requirements: 15 sub-features covered, 13 partial, 115 uncovered.

The same requirements are in `requirements.json`, one object per requirement with its sub-feature code, its high-level feature and its acceptance condition, for writing cases from.

Two rounds of new codes landed on 30 December 2026, and nothing before them was renumbered. The first came from operating rules the owner confirmed: `S-PIPE-15`, `S-PIPE-16`, `S-PIPE-17`, `S-PIPE-18`, `S-PIPE-19`. The second came from the review of his 41 proposed changes and from the four-role review, both listed below. Every added sub-feature is marked **(new)**.

Roles: **S** seller, **T** team lead, **H** head of sales, **O** owner.

Coverage: **covered** = a case asserts it; **partial** = a case touches it but not every condition; **uncovered** = no case yet.

Revised on 30 December 2026 against build `20261230-0609`: the owner sent 41 proposed changes to these requirements and the other agent's four-role review named 11 gaps. Every proposal was checked against the deployed `app.js` and the live database before anything was written here. 74 requirements were added and 45 were reworded; the codes that existed keep their meaning, and the new codes are `S-PIPE-01.R3`, `S-PIPE-01.R4`, `S-PIPE-04.R2`, `S-PIPE-05.R3`, `S-PIPE-17.R2`, `S-PIPE-20`, `S-PIPE-21`, `S-LEAD-20`, `S-DEAL-01`, `A-AUTH-08`, `O-PIPE-05.R3`, `O-PIPE-07`, `O-DATA-06`, `O-KPI-03`, `O-KPI-05`, `O-AUDIT-01`, `O-DIST-03`, `O-DIST-04`, `O-DND-01`, `O-IMPORT-02.R3`, `O-IMPORT-03.R3`, `O-IMPORT-03.R4`, `O-IMPORT-05`, `O-USERS-03.R2`, `S-PIPE-05.R4`, `S-LEAD-05.R3`, `S-LEAD-15.R3`, `S-NOTIF-05.R2`, `S-RESALE-02.R3`, `S-REQ-02.R2`, `S-LABEL-01.R3`, and from the third batch `S-PIPE-03.R3`, `S-PIPE-11.R3`, `S-LEAD-13.R2`, `S-LEAD-21`, `S-NOTIF-03.R3`, `O-OVER-01.R3`, `O-OVER-01.R4`, `O-OVER-03`, `O-KPI-05.R2`, `O-KPI-06`, `O-PIPE-05.R4`, `O-DIST-03.R2`, `O-DIST-05`, `O-DATA-04.R4`, `O-AUDIT-02`, `O-AUDIT-03`, `O-AUDIT-04`, `O-AUDIT-05`, `O-OPS-01`, `O-OPS-02`, `O-OPS-03`, `O-PERF-01`, `O-PERF-02`, `O-PERF-03`, `O-PERF-04`, `O-PIPE-07.R3`, `A-AUTH-08.R2`, `A-SHELL-10`, `O-IMPORT-03.R5`, `O-IMPORT-05.R2`, `O-USERS-05`.

## The 8 high-level features

| | High-level feature | Sub-features | Requirements | Covered | Partial | Uncovered |
| --- | --- | --- | --- | --- | --- | --- |
| **H1** | Access and the shell | 18 | 27 | 5 | 0 | 13 |
| **H2** | Working the pipeline | 43 | 80 | 9 | 10 | 24 |
| **H3** | Calendar and notifications | 11 | 17 | 1 | 1 | 9 |
| **H4** | Resale and team coordination | 12 | 18 | 0 | 0 | 12 |
| **H5** | Labels, knowledge and tools | 7 | 12 | 0 | 1 | 6 |
| **H6** | Management views and reporting | 32 | 56 | 0 | 1 | 31 |
| **H7** | Lead intake and distribution | 11 | 22 | 0 | 0 | 11 |
| **H8** | People and attendance | 9 | 15 | 0 | 0 | 9 |

## H1 · Access and the shell

Signing in, roles, language, and the frame every screen sits in. 18 sub-features, 27 requirements.

| Sub-feature | Code | Roles | What it does and what done looks like | Test case | Test file | Coverage |
| --- | --- | --- | --- | --- | --- | --- |
| Sign in with username and password | `A-AUTH-01` | S, T, H, O | Username (no email) plus password signs the user in and lands them on their own home screen. Done = the login card is gone and the rail of their role is on screen. | 00-smoke (login page), 01-auth (sign-in) | `tests/00-smoke.spec.ts`, `tests/01-auth.spec.ts` | covered |
| Reject wrong credentials | `A-AUTH-02` | S, T, H, O | A wrong username or password shows an Arabic error on the login card and keeps the user on it. Done = error text appears, no session is created. | 00-smoke | `tests/00-smoke.spec.ts` | covered |
| Sign out from the avatar menu | `A-AUTH-03` | S, T, H, O | The avatar menu holds «خروج»; it ends the session and returns to the login card. Done = login card visible, seller and owner screens empty. | 01-auth | `tests/01-auth.spec.ts` | covered |
| Sign-out clears the device | `A-AUTH-04` | S, T, H, O | Sign-out wipes cached screens, drafts, ROI values and the saved tab for that user, keeping only build, language and theme. Done = nothing of the previous user comes back after a reload. | 01-auth | `tests/01-auth.spec.ts` | covered |
| Block a disabled account | `A-AUTH-05` | S, T, H, O | An account whose profile is inactive is signed out at boot with «الحساب ده مش مفعّل». Done = no screen loads and the message names the owner as the way back. | none | none | uncovered |
| Role decides the screens and the landing tab | `A-AUTH-06` | S, T, H, O | role_code (seller, team_lead, head_of_sales, owner) selects the rail, the tabs and the landing screen. Done = each role sees exactly its own tab set and nothing else. | none | none | uncovered |
| Session survives a reload | `A-AUTH-07` | S, T, H, O | A stored session re-boots straight into the app without asking again. Done = reload lands on the same screen, and a boot failure falls back to the login card after two retries. | none | none | uncovered |
| Header search | `A-SHELL-01` | S, T, H, O | The header search (⌘K) finds a lead by name, phone or project and opens it. It reads the leads table, so row-level security limits the results to the leads the user may see. Done = results drop after 2 characters and a seller only ever sees their own. | none | none | uncovered |
| My account | `A-SHELL-02` | S, T, H, O | «حسابي» edits the user's phone and email (not name or role) and saves them. Done = a valid save closes the card with «اتحفظ»; a duplicate phone or email is refused by name. | none | none | uncovered |
| Light and dark theme | `A-SHELL-03` | S, T, H, O | The theme switch in «حسابي» sets light or dark and remembers it on the device. Done = the choice survives a reload and applies before first paint. | none | none | uncovered |
| Language switch AR / EN * | `A-SHELL-04` | S, T, H, O | One switch in the header (and on the login card) flips the whole app between Arabic RTL and English LTR through a text dictionary. Done = dir and lang change, the button reads AR/EN, and the choice sticks. | 08-language (all five screen groups, both directions) | `tests/08-language.spec.ts` | covered |
| Language coverage outside the seller screens * | `A-SHELL-05` | T, H, O | The same dictionary has to cover the management screens: overview, KPI, data, labels, import, users, distribution, attendance, resale, requests, broadcasts, knowledge. Done = EN leaves no Arabic and AR leaves no English on those screens. | none | none | uncovered |
| Install as a home-screen app | `A-SHELL-06` | S, T, H, O | The notifications screen offers «ثبّت البرنامج على الشاشة الرئيسية» with the install prompt on supported browsers. Done = installing adds the icon and the app opens standalone. | none | none | uncovered |
| Update to a new build by itself | `A-SHELL-07` | S, T, H, O | A build mismatch or a new service worker reloads the page once onto the current build. Done = an open tab picks up the new build without the user clearing anything. | none | none | uncovered |
| Screen crash recovery | `A-SHELL-08` | S, T, H, O | A screen that throws shows «الشاشة دي وقعت، رجّعناك للباتش» and returns to the pipeline instead of killing the app. Done = one broken screen does not take the session down. | none | none | uncovered |
| Drafts never lose typed work | `A-SHELL-09` | S, T, H, O | Text typed in a field or a lead note is kept per user and per lead, and comes back when the screen is reopened. Done = leaving a half-typed note and returning shows the same text. | none | none | uncovered |
| Access is enforced by the database, not the screen **(new)** | `A-AUTH-08` | S, T, H, O | Every table is protected row by row and every state-changing function checks the role, so a crafted request cannot reach another team's data. Done = a direct read of another seller's leads returns nothing. | none | none | uncovered |
| One clock for every screen **(new)** | `A-SHELL-10` | S, T, H, O | Every time on every screen is read in Cairo time: the calendar day, the follow-up, the meeting, the notification and the report ranges. | none | none | uncovered |

\* `A-SHELL-04`: It is one global text-node dictionary (i18n.js), not a per-screen switch, so it is one feature; the per-screen question is only which screens the dictionary covers (next row).

\* `A-SHELL-05`: 08-language only walks login, pipeline tabs, the lead panel, calendar, notifications, tools and add-client. Whether the dictionary already covers the owner screens is untested, not unknown: I did not measure it.


**Requirements**

| Req | Sub-feature | Must do | Acceptance condition |
| --- | --- | --- | --- |
| `A-AUTH-01.R1` | `A-AUTH-01` Sign in with username and password | Accept a username and password and sign in through the auth provider, mapping the username to its internal email. | qa signs in and the seller rail appears with the login card hidden. |
| `A-AUTH-01.R2` | `A-AUTH-01` Sign in with username and password | Show the password field masked, with an eye toggle that reveals it. | Typing a password shows dots; the eye button shows the text and switches back. |
| `A-AUTH-02.R1` | `A-AUTH-02` Reject wrong credentials | Refuse an unknown username or a wrong password without leaking which one was wrong. | The card shows «اسم المستخدم أو الباسورد غلط.» and stays visible. |
| `A-AUTH-02.R2` | `A-AUTH-02` Reject wrong credentials | Refuse a password shorter than 6 characters before calling the server. | The message «اكتب اسم المستخدم وباسورد 6 حروف على الأقل.» shows and no request is sent. |
| `A-AUTH-03.R1` | `A-AUTH-03` Sign out from the avatar menu | Sign the user out of the session when «خروج» is pressed. | After sign-out the login form is visible and the rail is gone. |
| `A-AUTH-04.R1` | `A-AUTH-04` Sign-out clears the device | Remove every localStorage key for the signed-out user except crm_build, crm_lang and crm_theme. | Only those three crm* keys remain after sign-out. |
| `A-AUTH-04.R2` | `A-AUTH-04` Sign-out clears the device | Leave both screens empty so a reload cannot repaint the previous user's data. | #seller and #owner have zero innerHTML after sign-out and stay empty after reload. |
| `A-AUTH-05.R1` | `A-AUTH-05` Block a disabled account | Sign out a user whose profile has active = false and show the blocked message. | An account deactivated by the owner cannot get past the login card. |
| `A-AUTH-06.R1` | `A-AUTH-06` Role decides the screens and the landing tab | Give a seller the 7 seller tabs, a team lead those plus resale and labels, head of sales the 10 management tabs, and the owner all 16. | The rail for each role matches the list for that role, with no extra tab. |
| `A-AUTH-06.R2` | `A-AUTH-06` Role decides the screens and the landing tab | Land the user on the tab saved for them, falling back to their role home. | Reloading keeps the last tab; a first sign-in opens the pipeline. |
| `A-AUTH-07.R1` | `A-AUTH-07` Session survives a reload | Restore an existing session at boot and skip the login card. | Reloading a signed-in tab shows the rail, never the login form. |
| `A-AUTH-07.R2` | `A-AUTH-07` Session survives a reload | Fall back to the login card when the boot cannot read the session. | With the network blocked at boot the login card appears within ~7 seconds. |
| `A-AUTH-08.R1` | `A-AUTH-08` Access is enforced by the database, not the screen | Protect every table row by row and check the role inside every function that changes state, so a crafted request cannot read another team's leads, attempts or meetings. | Signed in as a seller, a direct read of another seller's leads and attempts returns nothing. |
| `A-AUTH-08.R2` | `A-AUTH-08` Access is enforced by the database, not the screen | Say for each role what it may read, add, change, delete, export, distribute and reassign, and enforce it in the database per operation. | A seller's export, distribution and delete are refused by the database, not only missing from the screen. |
| `A-SHELL-01.R1` | `A-SHELL-01` Header search | Search leads across the app as the user types, starting at 2 characters, and return only the leads the user may see: the search reads the leads table, so row-level security decides. | Typing part of a lead name lists that lead with its phone, and a seller never gets a lead that is not theirs. |
| `A-SHELL-01.R2` | `A-SHELL-01` Header search | Open the picked lead on the tab that owns it and scroll it into view. | Choosing a search result opens its panel and marks the matching tab. |
| `A-SHELL-02.R1` | `A-SHELL-02` My account | Save a valid phone and email on the profile and reject ones already used by another account. | A duplicate phone shows «الرقم ده مستخدم على حساب تاني» and nothing changes. |
| `A-SHELL-02.R2` | `A-SHELL-02` My account | Normalise an Egyptian mobile number to +20 form before saving. | 01xxxxxxxxx is stored as +201xxxxxxxxx. |
| `A-SHELL-03.R1` | `A-SHELL-03` Light and dark theme | Apply the stored theme on load without a flash of the other theme. | Reloading in dark shows dark from the first frame. |
| `A-SHELL-04.R1` | `A-SHELL-04` Language switch AR / EN | Switch every visible label, placeholder, aria-label and title through the dictionary without a reload. | No Arabic string is left on any seller screen in EN, and no Latin word other than the allow-list in AR. |
| `A-SHELL-04.R2` | `A-SHELL-04` Language switch AR / EN | Remember the choice per device and boot in it. | A reload after switching opens in the chosen language and direction. |
| `A-SHELL-05.R1` | `A-SHELL-05` Language coverage outside the seller screens | Cover every management screen in the dictionary, including table headers and empty states. | The 08-language leak check passes on each owner screen in both languages. |
| `A-SHELL-06.R1` | `A-SHELL-06` Install as a home-screen app | Offer the install prompt where the browser supports it and hide the row once installed. | The install row disappears when the app runs standalone. |
| `A-SHELL-07.R1` | `A-SHELL-07` Update to a new build by itself | Reload once when CRM_BUILD differs from the stored build, and once when a new worker activates. | Opening the app after a deploy shows the new build number without a manual refresh. |
| `A-SHELL-08.R1` | `A-SHELL-08` Screen crash recovery | Catch a screen-level failure, tell the user, and land them on the pipeline tab. | A thrown error in a tab leaves the rail usable and shows the toast. |
| `A-SHELL-09.R1` | `A-SHELL-09` Drafts never lose typed work | Store a draft per user, screen and field as it is typed, and restore it on redraw. A draft has no expiry: it lives on the device until the user signs out, and deleting the account or the lead on the server does not reach it. | A draft typed weeks ago is still there, and signing out clears it with the rest of the device copy. |
| `A-SHELL-10.R1` | `A-SHELL-10` One clock for every screen | Read every time in Cairo time (Africa/Cairo): the calendar day, the follow-up time, the meeting time, the notification time and the report ranges. | A lead saved at 23:30 Cairo shows that day and that time on every screen, whatever the device clock says. |

## H2 · Working the pipeline

Drawing a batch, calling a lead, recording a result, following it up. 43 sub-features, 80 requirements.

| Sub-feature | Code | Roles | What it does and what done looks like | Test case | Test file | Coverage |
| --- | --- | --- | --- | --- | --- | --- |
| Pull a batch * | `S-PIPE-01` | S | «اسحب سحبة» calls pull_batch and opens a batch for the seller. It takes what is left when the pool is short of the batch size, and refuses while a batch is still open. Done = rows appear, a short pool still pulls, and a second pull waits for the close. | 03-batch (only with E2E_ALLOW_PULL=1) | `tests/03-batch.spec.ts` | partial |
| Open batch header and close button | `S-PIPE-02` | S | The batch tab names the open batch with its lead count and offers «اقفل السحبة». Done = the count matches the rows and the button is there while a batch is open. | 03-batch | `tests/03-batch.spec.ts` | covered |
| Close a batch | `S-PIPE-03` | S | Closing asks for confirmation and returns the unqualified leads to the pool; only follow-up, meeting and future interest stay with the seller. Done = «السحبة اتقفلت» and the tab returns to its empty state. | none | none | uncovered |
| Own leads outside a batch stay visible * | `S-PIPE-04` | S | A lead the seller owns but which is not in an open batch (added by hand, handed over by a team lead, or left from a closed batch) still appears in the batch tab, 300 at a time with a way to load the rest. Done = no owned lead is unreachable. | 03-batch (added client appears) | `tests/03-batch.spec.ts` | partial |
| Lead row anatomy | `S-PIPE-05` | S | Each row shows name, phone, project, the last call, the attempt count, the pull count, a status chip, a DND chip, its labels and a CIL chip when the project needs one. Done = the seller decides whether to open the lead from the row. | 04-dnc (DND chip) | `tests/04-dnc.spec.ts` | partial |
| Tick «رد» and «مردش» on a row | `S-PIPE-06` | S | «رد» opens the lead panel; «مردش» records a no-answer attempt with an 8-second undo that voids it. A second «مردش» in the same batch is refused; a later batch accepts one. Done = the history and the KPI count exactly the calls that happened. | none | none | uncovered |
| Search inside a lead list | `S-PIPE-07` | S | The list search filters rows by name, phone or project and shows a match count. Done = typing narrows the rows with no server call. | none | none | uncovered |
| Filter a lead list by label | `S-PIPE-08` | S | A label picker above the list narrows it to leads carrying that label. Done = only labelled leads remain and the picker shows the chosen label. | none | none | uncovered |
| Campaign leads tab | `S-PIPE-09` | S | The «كامبين ليدز» tab lists the seller's leads that carry a campaign label, with the campaign name. Done = a lead labelled to a campaign shows up with no batch open. | none | none | uncovered |
| Future interest tab * | `S-PIPE-10` | S | «اهتمام مستقبلي» holds the leads the seller marked as future interest, with an editable note. Done = the tab opens without errors and the note saves per lead. | 05-tabs | `tests/05-tabs.spec.ts` | partial |
| Follow-up tab * | `S-PIPE-11` | S | «الفولو اب» lists the seller's interested leads ordered by the next call time, with the roleplay box. Done = every lead with a callback time is there, soonest first. | 05-tabs | `tests/05-tabs.spec.ts` | partial |
| Meeting tab | `S-PIPE-12` | S | «الميتنج» lists the seller's leads whose result is «الالتزام بالميتنج», ordered by meeting time. Done = a lead saved as a meeting is here, soonest meeting first. | 05-tabs | `tests/05-tabs.spec.ts` | partial |
| Held-meetings tab | `S-PIPE-13` | S | «ميتنج تم» lists the meetings the seller has marked as held, newest first, with the meeting details. Done = ticking «الميتنج تم» moves the lead here. | none | none | uncovered |
| Add a client from the pipeline | `S-PIPE-14` | S, T, H, O | «+ إضافة عميل» opens the same add form from any pipeline tab; a new lead lands in the list straight away. Done = the lead is in the list, opens, and takes a result with no reload; a duplicate phone is reported. | 03-batch | `tests/03-batch.spec.ts` | covered |
| Where a lead goes after a result **(new)** | `S-PIPE-15` | S | A result decides whether the lead stays in the seller's own pool or goes back to the general pool: follow-up, meeting and future interest keep it with the seller, and every other result releases it. | none | none | uncovered |
| Batch size is configurable by the head of sales **(new)** | `S-PIPE-16` | S, T, H, O | A pull hands the seller the batch size in settings, 10 until it is changed. A seller or a team lead cannot change it; the head of sales and the owner can, and a new size applies to pulls from then on. | none | none | uncovered |
| A batch closes only when every lead has a result **(new)** | `S-PIPE-17` | S | Closing is blocked while any lead in the batch is still without a result or an attempt, and the seller is told which leads are left. A no-answer lead that returned to the pool does not block it, and each batch keeps its own processing state. | none | none | uncovered |
| A no-answer lead goes back to the pool **(new)** | `S-PIPE-18` | S | A lead marked «مردش» returns to the general pool as a new lead with no owner, and any seller, including the one who had it, can pull it again. | none | none | uncovered |
| How many times a lead was pulled **(new)** | `S-PIPE-19` | S, T, H, O | Every pull, and every manual handover, is counted per lead, and the count shows as a column wherever leads are listed, so a lead that keeps coming back is visible. | none | none | uncovered |
| Attempt policy for a lead **(new)** | `S-PIPE-20` | S | Attempts are capped (3 in 3 days by default) and the lead is locked for the cooling period (48 hours) when it reaches the cap; a no-answer lead comes back to the pool but is not handed out again before its cooling period ends. | none | none | uncovered |
| Manual distribution by a team lead **(new)** | `S-PIPE-21` | T | A team lead hands leads to a seller in their own team in one action, with no batch-size limit, and the leads land in the seller's own list with no batch opened and one pull counted each. | none | none | uncovered |
| Open and collapse the lead panel | `S-LEAD-01` | S | Clicking a lead name opens its panel under the row; only one is open at a time. Done = the panel shows the lead's stored result and fields, and clicking the name again closes it. | 02-results (opened by every case) | `tests/02-results.spec.ts` | covered |
| Result: جديد | `S-LEAD-02` | S | The default result; the panel shows only the note and save. Done = picking «جديد» hides every rich box and keeps the note. | 02-results | `tests/02-results.spec.ts` | covered |
| Result: مش مهتم * | `S-LEAD-03` | S | A refusal; note only, and saving it blocks the number (DND) automatically. Done = the field set is note-only and the lead ends up on the DND list. | 02-results (field set) | `tests/02-results.spec.ts` | partial |
| Result: مهتم ومتابعة (follow-up) | `S-LEAD-04` | S | An interested lead: budget, payment, interest type, area, CIL and the next-call time, which is required. Done = saving without a call time is refused. | 02-results | `tests/02-results.spec.ts` | covered |
| Result: الالتزام بالميتنج | `S-LEAD-05` | S | A committed meeting: the same rich fields plus the meeting time, which is required, and the meeting details box. Done = saving without a time is refused and the meeting lands on the calendar. | 02-results | `tests/02-results.spec.ts` | partial |
| Result: اهتمام مستقبلي | `S-LEAD-06` | S | A lead for later; note only, and the lead stays with the seller in the future-interest tab. Done = the field set is note-only and the lead moves to that tab. | 02-results | `tests/02-results.spec.ts` | covered |
| Result: ريسيل * | `S-LEAD-07` | S, T, H, O | The lead has a unit to sell: the resale box opens and the same unit form a seller gets from the resale screen is offered. The seller saves the unit directly. Done = saving opens the form with the lead attached and the unit lands in the list. | 02-results (field set) | `tests/02-results.spec.ts` | partial |
| Result: رقم غلط | `S-LEAD-08` | S | A wrong number; note only. Done = the field set is note-only and the attempt is recorded. | 02-results | `tests/02-results.spec.ts` | covered |
| Result: بروكر * | `S-LEAD-09` | S | The lead is a broker; note only, and saving blocks the number like a refusal and returns the lead to the pool. Done = the option exists in the picker, the chip appears, and the lead is nobody's. | none | none | uncovered |
| Save a result in one transaction | `S-LEAD-10` | S | «سجّل» writes the result, the attempt and any meeting in one call, then closes the panel with «اتسجل». Done = one save leaves the lead in its new state with one new attempt. | 02-results | `tests/02-results.spec.ts` | covered |
| Budget, payment and down-payment fields * | `S-LEAD-11` | S | The budget band, payment type and down payment (with free text for «أخرى») are captured for rich results. Done = «أخرى» reveals a text box and the values come back on reopen. | 02-results (field set) | `tests/02-results.spec.ts` | partial |
| CIL question, mail text and proof | `S-LEAD-12` | S | For a rich result the panel asks «المشروع دا محتاج CIL؟»; on yes it shows the CIL mail text to copy, a photo upload and «CIL اتبعت». Done = the sent mark and the photo stay on the lead. | none | none | uncovered |
| Call history | `S-LEAD-13` | S | «تاريخ المكالمات» opens the lead's attempts with outcome and time, ignoring voided ones. Done = the count matches the attempts that still count. | none | none | uncovered |
| Do Not Call from the panel * | `S-LEAD-14` | S | The «DND» tick blocks the number the moment it is ticked, without «سجّل», and unticks to release it. Done = the row chip appears and disappears with it. | 04-dnc | `tests/04-dnc.spec.ts` | covered |
| Call button | `S-LEAD-15` | S | «اتصال» dials the lead's number through the device dialer. Done = pressing it opens the phone app with the number filled. | none | none | uncovered |
| WhatsApp button | `S-LEAD-16` | S | «واتساب» opens a WhatsApp chat with the lead. Done = wa.me opens on the number with no message body. | none | none | uncovered |
| Meeting details | `S-LEAD-17` | S | The meeting box records approach, developer, project, place, the developer's direct sales name and the feedback, locked until the meeting is marked held. Done = the details show on the calendar and in the held tab. | none | none | uncovered |
| Roleplay on a follow-up | `S-LEAD-18` | S, T, H, O | In the follow-up tab the seller records a roleplay with the developer and can share one with another agent; the recipient sees it on their own screen. Done = the shared roleplay appears for the other agent and can be deleted by its author. | none | none | uncovered |
| Labels on a lead (managers only) | `S-LEAD-19` | T, H, O | A manager adds or removes labels on a lead from the row or the panel; a seller sees them read-only. Done = the chips update on save and a seller gets a refusal toast if they try to edit. | none | none | uncovered |
| رقم غلط blocks the number **(new)** | `S-LEAD-20` | S | A wrong number blocks the number the way a refusal does, so it is never pulled again. | none | none | uncovered |
| Record a sale and a commission **(new)** | `S-DEAL-01` | S, T, H, O | A held-meeting lead can be marked sold with an amount, the unit, the date and the seller, and the seller's commission is computed from the amount and the agreed rate. Done = the sale shows on the lead and in the numbers. | none | none | uncovered |
| Final states and how a lead comes back **(new)** | `S-LEAD-21` | S, T, H, O | The final states stay apart: «مش مهتم», «بروكر» and «رقم غلط» block the number, «جديد» and «رقم غلط» return the lead to the pool, and only a block keeps it out until a manager lifts it. | none | none | uncovered |

\* `S-PIPE-01`: The existing case is skipped unless the run opts in, because a pull moves real pool leads into the account. The feature is covered only in that mode.

\* `S-PIPE-04`: The case proves it for a hand-added lead; the closed-batch path is untested.

\* `S-PIPE-10`: 05-tabs proves the tab opens; the note save is untested.

\* `S-PIPE-11`: 05-tabs covers the open; the ordering is untested.

\* `S-LEAD-03`: The field set is covered; the automatic DND is not asserted.

\* `S-LEAD-07`: The field set is covered; the hand-off into the unit form is not.

\* `S-LEAD-09`: The live picker shows 8 results; expectations.ts only knows 7, so this one is not asserted anywhere.

\* `S-LEAD-11`: Field visibility is covered; the stored values are not asserted.

\* `S-LEAD-14`: The case covers the tick, the chip and the release; the pool exclusion is not asserted.


**Requirements**

| Req | Sub-feature | Must do | Acceptance condition |
| --- | --- | --- | --- |
| `S-PIPE-01.R1` | `S-PIPE-01` Pull a batch | Draw a batch for the signed-in seller only, and never hand out a lead the pool has blocked. | After a pull the seller sees rows in the batch tab and attempt counts start at zero. |
| `S-PIPE-01.R2` | `S-PIPE-01` Pull a batch | Refuse a pull that the server rejects and say so without emptying the screen. | A refused pull shows the server message and leaves the list as it was. |
| `S-PIPE-01.R3` | `S-PIPE-01` Pull a batch | Take whatever is left when the pool holds fewer leads than the batch size, instead of refusing the pull. | With 6 leads in the pool and a batch size of 10, the pull opens a batch of 6. |
| `S-PIPE-01.R4` | `S-PIPE-01` Pull a batch | Refuse a pull while the seller still has an open batch, and point at closing it first. | With a batch open the tab shows «اقفل السحبة» instead of «اسحب سحبة», and a pull sent anyway is refused. |
| `S-PIPE-02.R1` | `S-PIPE-02` Open batch header and close button | Show the open batch's lead count and the close button whenever a batch is open. | The header reads «سحبة N ليد» and «اقفل السحبة» is visible. |
| `S-PIPE-03.R1` | `S-PIPE-03` Close a batch | Confirm before closing, then close through close_batch and clear the local batch. | After closing, the tab shows the empty state and the next pull is possible. |
| `S-PIPE-03.R2` | `S-PIPE-03` Close a batch | Keep the lead with the seller only when the saved result is follow-up, meeting commitment or future interest; every other result returns it to the general pool. | A follow-up, meeting or future-interest lead stays in its tab after the close; a lead saved as جديد, رقم غلط, مش مهتم, بروكر or ريسيل is no longer the seller's. |
| `S-PIPE-03.R3` | `S-PIPE-03` Close a batch | Close the batch in one transaction: the leads that stay, the leads that return to the pool and the batch's own state change together, so a failure leaves the batch open and untouched. | A close that fails halfway leaves the batch open with every one of its leads still in it. |
| `S-PIPE-04.R1` | `S-PIPE-04` Own leads outside a batch stay visible | Union the open batch's leads with every lead owned by the seller, newest first, 300 at a time with a control that loads the rest. | A lead added by hand shows in the batch tab with no open batch, and a seller holding more than 300 owned leads can page to the rest. |
| `S-PIPE-04.R2` | `S-PIPE-04` Own leads outside a batch stay visible | Never hide an owned lead behind the 300-row cap: the seller's list pages through every owned lead and the count it shows is the true count. | A seller holding 1,250 owned leads can page to the oldest one, and the header count matches the rows available. |
| `S-PIPE-05.R1` | `S-PIPE-05` Lead row anatomy | Show the DND chip on a blocked lead and the status chip otherwise. | A lead with DND ticked shows the chip with its reason in the row. |
| `S-PIPE-05.R2` | `S-PIPE-05` Lead row anatomy | Show the CIL chip in a different state before and after the CIL is sent. | A lead that needs CIL shows the chip unmarked, then marked once sent. |
| `S-PIPE-05.R3` | `S-PIPE-05` Lead row anatomy | Show on each row the facts a seller needs before opening the lead: name, phone, project, the last call time, the attempt count and the pull count. | A row carries the project, the last call and the attempt count, and a lead pulled twice shows 2 without opening it. |
| `S-PIPE-05.R4` | `S-PIPE-05` Lead row anatomy | Refresh a lead's row from the database when the list loads, and do not stream another user's change live: the row shows it at the next load of the tab. | A DND set by a manager on the seller's lead shows on the seller's row after the tab is reloaded, not before. |
| `S-PIPE-06.R1` | `S-PIPE-06` Tick «رد» and «مردش» on a row | Ticking «مردش» record a no_answer attempt and untick it if the undo is used inside the 8 seconds the toast stays on screen. | After undo the attempt is voided, attempt_count is back where it was, and the row is unticked. |
| `S-PIPE-06.R2` | `S-PIPE-06` Tick «رد» and «مردش» on a row | Refuse a second «مردش» on the same lead inside the same batch; a later batch may record a fresh one. | The second tick in the same batch is reverted with «مردش متسجل على العميل ده خلاص», and the same lead pulled again in a later batch accepts one. |
| `S-PIPE-06.R3` | `S-PIPE-06` Tick «رد» and «مردش» on a row | Keep the undo to the caller's own attempt within two minutes on the server: the 8 seconds is only how long the button shows, and the server refuses another seller's attempt and anything older than two minutes. | A call on another seller's attempt is refused, and one older than two minutes is refused even if the toast is still on screen. |
| `S-PIPE-07.R1` | `S-PIPE-07` Search inside a lead list | Filter the visible rows on name, phone and project, case- and space-insensitive. | Typing a phone fragment leaves only rows carrying it, and the count matches. |
| `S-PIPE-08.R1` | `S-PIPE-08` Filter a lead list by label | Show the label picker only when the list has labels, and filter to the chosen one. | Picking a label leaves only its leads; «كل الليبلز» restores all rows. |
| `S-PIPE-09.R1` | `S-PIPE-09` Campaign leads tab | List the seller's leads that carry any campaign-kind label, showing which campaign. | A lead labelled to a campaign appears in the tab without an open batch. |
| `S-PIPE-10.R1` | `S-PIPE-10` Future interest tab | Open the tab without an error card and list only the seller's future-interest leads. | The tab shows its empty state or its rows, never an error. |
| `S-PIPE-10.R2` | `S-PIPE-10` Future interest tab | Save a note on a future-interest lead and keep it after a reload. | The note typed in the row is there when the tab is reopened. |
| `S-PIPE-11.R1` | `S-PIPE-11` Follow-up tab | List the seller's leads whose result is interested, ordered by the most overdue first, then by callback time. | A lead saved as interested with a callback appears in the tab in time order, and an overdue one sits above a later one. |
| `S-PIPE-11.R2` | `S-PIPE-11` Follow-up tab | Open without an error card when the seller has no follow-ups. | An empty account shows the empty message, not an error. |
| `S-PIPE-11.R3` | `S-PIPE-11` Follow-up tab | Show above the follow-up list how many callbacks are due today, how many are late and how many are coming, without opening a lead. | The three counts match the rows behind them and change as the day passes. |
| `S-PIPE-12.R1` | `S-PIPE-12` Meeting tab | List only the seller's meeting-committed leads, ordered by the meeting time, unknown times last. | A meeting lead appears once, in time order. |
| `S-PIPE-13.R1` | `S-PIPE-13` Held-meetings tab | List the seller's meetings with held = true, newest first, one row per lead. | A meeting marked held shows in the tab with its details and result. |
| `S-PIPE-14.R1` | `S-PIPE-14` Add a client from the pipeline | Create a lead from the popup with name and phone required, and put it in the list at once. | The new lead's row is visible without a reload and its panel opens. |
| `S-PIPE-14.R2` | `S-PIPE-14` Add a client from the pipeline | Refuse a phone that already exists and say «موجود بالفعل». | Re-adding the same phone keeps the popup open with that message and creates nothing. |
| `S-PIPE-15.R1` | `S-PIPE-15` Where a lead goes after a result | Keep the lead with the seller when the saved result is follow-up (interested), meeting commitment (meeting_set) or future interest (future_potential). | After saving one of those three, the lead is still in the seller's own tabs and is not in the general pool. |
| `S-PIPE-15.R2` | `S-PIPE-15` Where a lead goes after a result | Release the lead to the general pool when the saved result is any other one. | After saving جديد, رقم غلط, مش مهتم, بروكر or ريسيل, the lead is no longer the seller's and can be pulled by someone else. |
| `S-PIPE-16.R1` | `S-PIPE-16` Batch size is configurable by the head of sales | Give a seller the batch size held in settings per pull, 10 until it is changed, and give a seller or a team lead no screen or call that changes it. | A pull opens a batch of the stored size (10 on a fresh install), and a size change from a seller or a team lead is refused. |
| `S-PIPE-16.R2` | `S-PIPE-16` Batch size is configurable by the head of sales | Let the head of sales and the owner change the batch size, 1 to 50, for the whole company: every seller pulls the new number from the next pull, a batch already open keeps the size it opened with, and the change is recorded with who made it and when. | After the size is set to 8 the next pull opens 8 for every seller; a batch opened before the change still shows its own size; a team lead still cannot change it; the change appears in the settings log. |
| `S-PIPE-17.R1` | `S-PIPE-17` A batch closes only when every lead has a result | Refuse to close a batch that still holds a lead with no recorded result or attempt, and name the leads still open. A lead called and recorded «مردش» counts as worked even after it has gone back to the pool, and never blocks the close. | With one lead left on جديد the close is refused and the message points at that lead; once it has a result the close goes through, and a no-answer lead that returned to the pool does not block it. |
| `S-PIPE-17.R2` | `S-PIPE-17` A batch closes only when every lead has a result | Give every batch its own processing state: a lead that comes back from a no-answer and is pulled again starts the new batch at جديد with its own attempts, and the earlier batch keeps its own history. | A lead pulled twice shows the first batch's no-answer attempt and the second batch's result separately, and neither batch's state overwrites the other. |
| `S-PIPE-18.R1` | `S-PIPE-18` A no-answer lead goes back to the pool | Return a no-answer lead to the general pool with its result back at جديد and no owner, and count the no-answer as a completed attempt on the batch it came from. | After «مردش» the lead is unassigned, its result reads جديد, and the batch it was in can still close. |
| `S-PIPE-18.R2` | `S-PIPE-18` A no-answer lead goes back to the pool | Let any seller pull a lead that was returned after a no-answer, including the seller who had it. | A returned lead can land in another seller's next batch, or in the same seller's. |
| `S-PIPE-19.R1` | `S-PIPE-19` How many times a lead was pulled | Record a pull count per lead and add one every time the lead is drawn into a batch or handed to a seller by manual distribution. | A lead pulled twice shows 2; a lead handed over by manual distribution goes up by one too; a lead never pulled shows 0. |
| `S-PIPE-19.R2` | `S-PIPE-19` How many times a lead was pulled | Show the pull count as a column in every list of leads: the batch, campaign, future interest, follow-up, meeting and held-meeting tabs, the data table, the distribution screen and the CSV export. | The same lead shows the same number in each of those lists. |
| `S-PIPE-20.R1` | `S-PIPE-20` Attempt policy for a lead | Cap the attempts on one lead (3 attempts inside 3 days by default) and lock the lead for the cooling period (48 hours) when it reaches the cap, so one seller cannot burn it. | A lead with three attempts inside three days is locked for 48 hours, shows «مقفول» on the distribution screen, and is handed to nobody. |
| `S-PIPE-20.R2` | `S-PIPE-20` Attempt policy for a lead | Schedule the retry of a no-answer lead instead of dropping it: it still goes back to the general pool at once, but the pool does not hand it to any seller before the cooling period ends. | After «مردش» the lead is in the pool at once but in nobody's next pull until its cooling period ends, and when it comes back its earlier attempt is still in its history. |
| `S-PIPE-21.R1` | `S-PIPE-21` Manual distribution by a team lead | Let a team lead hand leads to a seller in their own team in one action, with no batch-size limit. | A team lead ticks leads, picks a seller in their team, and the seller has them at the next load. |
| `S-PIPE-21.R2` | `S-PIPE-21` Manual distribution by a team lead | Put the handed leads straight into the seller's own list with no batch opened, the way a hand-added lead shows, and count each one as a pull. | 15 leads handed to a seller open no batch, appear in the seller's batch tab as owned leads, and each pull count goes up by one. |
| `S-LEAD-01.R1` | `S-LEAD-01` Open and collapse the lead panel | Open one panel at a time and paint the boxes for the lead's stored result. | Opening a second lead closes the first and shows the second's own fields. |
| `S-LEAD-02.R1` | `S-LEAD-02` Result: جديد | Show only the note box and the DND tick for «جديد». | Budget, payment, type, area, CIL, callback and meeting boxes are hidden. |
| `S-LEAD-03.R1` | `S-LEAD-03` Result: مش مهتم | Show the note box only, and set is_dnc with the status name as the reason on save. | After saving, the row carries the DND chip and the lead is excluded from pulls. |
| `S-LEAD-04.R1` | `S-LEAD-04` Result: مهتم ومتابعة (follow-up) | Show budget, payment, type, area, CIL, note and the next-call time for this result. | Exactly those boxes are visible and no meeting or resale box is. |
| `S-LEAD-04.R2` | `S-LEAD-04` Result: مهتم ومتابعة (follow-up) | Refuse the save when the next-call time is empty. | «حدد معاد المكالمة الجاية الأول» shows and nothing is written. |
| `S-LEAD-05.R1` | `S-LEAD-05` Result: الالتزام بالميتنج | Require the meeting time and create the meeting row in the same save. | The meeting shows on the calendar at that time and the lead is in the meeting tab. |
| `S-LEAD-05.R2` | `S-LEAD-05` Result: الالتزام بالميتنج | Keep the meeting details box visible for a held meeting. | After «الميتنج تم» the box stays and its fields become editable. |
| `S-LEAD-05.R3` | `S-LEAD-05` Result: الالتزام بالميتنج | Update the lead's existing meeting when the meeting time or the result changes; never create a second meeting for the same lead. | Changing the meeting time on a lead that already has one leaves one meeting row carrying the new time. |
| `S-LEAD-06.R1` | `S-LEAD-06` Result: اهتمام مستقبلي | Show the note box only and keep the lead reachable with no open batch. | The lead appears in «اهتمام مستقبلي» after saving. |
| `S-LEAD-07.R1` | `S-LEAD-07` Result: ريسيل | Show the «حط وحدة جديدة» button for this result and open the same unit form a seller gets from the resale screen. The seller saves the unit directly; no review step stands between them and the unit. | Saving with this result opens the resale form with the lead attached, and the saved unit appears in the units list with its code. |
| `S-LEAD-08.R1` | `S-LEAD-08` Result: رقم غلط | Show the note box only for «رقم غلط». | No rich box, callback or meeting box is visible. |
| `S-LEAD-09.R1` | `S-LEAD-09` Result: بروكر | Offer «بروكر» in the result picker, set DND with the status name as the reason on save, and return the lead to the general pool so it leaves the seller's ownership while the DND block keeps it out of distribution. | A broker lead shows the DND chip, is no longer the seller's, and is not handed to any seller. |
| `S-LEAD-10.R1` | `S-LEAD-10` Save a result in one transaction | Write status, attempt and meeting atomically; a failure writes nothing. | A failed save leaves the panel open with an error and no half state. |
| `S-LEAD-10.R2` | `S-LEAD-10` Save a result in one transaction | Close the panel and toast «اتسجل» after a successful save. | The panel is gone and the row shows the new status. |
| `S-LEAD-11.R1` | `S-LEAD-11` Budget, payment and down-payment fields | Show the down-payment picker only for تقسيط, and its free-text box only for «أخرى». | Switching payment to cash hides and clears the down payment. |
| `S-LEAD-11.R2` | `S-LEAD-11` Budget, payment and down-payment fields | Store and repaint the chosen band, payment and down payment. | Reopening the lead shows the same values. |
| `S-LEAD-12.R1` | `S-LEAD-12` CIL question, mail text and proof | Record the yes/no answer per lead and keep it after a reload. | Reopening the lead shows the same answer selected. |
| `S-LEAD-12.R2` | `S-LEAD-12` CIL question, mail text and proof | On yes, offer the prefilled CIL mail, a photo and a sent button, and mark the row chip once sent. | After «CIL اتبعت» the row shows a marked CIL chip and the photo thumbnail opens. |
| `S-LEAD-13.R1` | `S-LEAD-13` Call history | List the lead's attempts newest first and exclude voided attempts from both list and count. | An undone «مردش» is absent from the list and from the count. |
| `S-LEAD-13.R2` | `S-LEAD-13` Call history | Show the last attempt, the last saved result and the lead's last update as three separate times, so one is never read for another. | A lead whose result was saved after its last call shows two different times, and the update time is the newest of the three. |
| `S-LEAD-14.R1` | `S-LEAD-14` Do Not Call from the panel | Save the DND change immediately and revert the tick if the save fails. | Ticking shows «اتسجل: DND» and the row chip; unticking removes both. |
| `S-LEAD-14.R2` | `S-LEAD-14` Do Not Call from the panel | Keep the lead out of future pulls while it is blocked. | A blocked lead is never handed to a seller. |
| `S-LEAD-15.R1` | `S-LEAD-15` Call button | Open a tel: link with the lead's +20 number. | Pressing the button starts a call to that number on a phone. |
| `S-LEAD-15.R2` | `S-LEAD-15` Call button | Record the channel as call when the button is used. | The saved attempt carries channel = call. |
| `S-LEAD-15.R3` | `S-LEAD-15` Call button | Write nothing when the call or WhatsApp button is pressed: the attempt is written on save, and it carries call or whatsapp depending on which button was pressed last. | Pressing اتصال and then saving writes one attempt with channel = call; pressing it without saving writes nothing. |
| `S-LEAD-16.R1` | `S-LEAD-16` WhatsApp button | Open wa.me for the lead's number in a new tab. | WhatsApp opens on that contact. |
| `S-LEAD-16.R2` | `S-LEAD-16` WhatsApp button | Record the channel as whatsapp when the button is used. | The saved attempt carries channel = whatsapp. |
| `S-LEAD-17.R1` | `S-LEAD-17` Meeting details | Keep the detail fields locked until «الميتنج تم» is ticked. | Before the tick the fields are hidden with the locked message; after it they open. |
| `S-LEAD-17.R2` | `S-LEAD-17` Meeting details | Save the details onto the meeting and show them in the calendar day list. | A saved feedback line appears in the day's event summary. |
| `S-LEAD-18.R1` | `S-LEAD-18` Roleplay on a follow-up | Save a developer roleplay per lead and author, and a shared one naming the other agent. | The other agent sees the shared roleplay under «رول بلاي مشترك معاك». |
| `S-LEAD-18.R2` | `S-LEAD-18` Roleplay on a follow-up | Let the author or a manager delete a roleplay, leaving the lead and the other roleplays untouched. | After delete the item is gone for both sides and the lead is unchanged. |
| `S-LEAD-19.R1` | `S-LEAD-19` Labels on a lead (managers only) | Let a boss add and remove labels on any visible lead and repaint its chips. | The new chips show on the row without a reload. |
| `S-LEAD-19.R2` | `S-LEAD-19` Labels on a lead (managers only) | Refuse label editing for a seller with «تعديل ليبلز الليد لصاحب الشركة والتيم ليدر بس». | A seller sees no add button and the refusal if forced. |
| `S-LEAD-20.R1` | `S-LEAD-20` رقم غلط blocks the number | Block the number when the result is «رقم غلط», the same way «مش مهتم» and «بروكر» do, so a wrong number is never pulled again. | After «رقم غلط» the lead carries DND with the status as its reason and is handed to no seller. |
| `S-LEAD-21.R1` | `S-LEAD-21` Final states and how a lead comes back | Keep the final states apart: «مش مهتم», «بروكر» and «رقم غلط» block the number, «جديد» and «رقم غلط» put the lead back in the pool, and only a block stops it coming back; a manager lifts the block to let it in again. | A not-interested lead carries DND and never comes back in a pull, a wrong number does the same, and a lead saved as جديد is pullable again. |
| `S-DEAL-01.R1` | `S-DEAL-01` Record a sale and a commission | Record a sale on a lead after the held meeting: the amount, the unit, the date and the seller who closed it, as a result of its own next to the eight call results. | A held-meeting lead can be marked sold with an amount, and the amount shows on the lead and in the numbers. |
| `S-DEAL-01.R2` | `S-DEAL-01` Record a sale and a commission | Compute each seller's commission from the sale amount and the agreed rate, and show it per seller per period. | A sale of 2,000,000 at 1% shows 20,000 for that seller in the period. |

## H3 · Calendar and notifications

What is due and when, and how the app tells you about it. 11 sub-features, 17 requirements.

| Sub-feature | Code | Roles | What it does and what done looks like | Test case | Test file | Coverage |
| --- | --- | --- | --- | --- | --- | --- |
| Month calendar * | `S-CAL-01` | S, T, H, O | A month grid marks meetings and follow-ups per day, in Cairo time. Done = every scheduled meeting and callback lands on its own day with its dot. | 06-calendar | `tests/06-calendar.spec.ts` | partial |
| Week view | `S-CAL-02` | S, T, H, O | «أسبوعي» shows the same events as a week with today in view. Done = switching views keeps the events and scrolls to today. | none | none | uncovered |
| Open a lead from the calendar | `S-CAL-03` | S, T | Picking a day lists its events; tapping one opens the lead on its follow-up or meeting tab, for a seller and for a team lead on their team's calendar. Done = the panel is open on the right tab. | 06-calendar | `tests/06-calendar.spec.ts` | covered |
| Move between months and weeks | `S-CAL-04` | S, T, H, O | The arrows step back and forward a month or a week. Done = the header title and the events move with it. | none | none | uncovered |
| Calendar for a chosen seller | `S-CAL-05` | T, H, O | A boss sees the whole team, or one seller's events, from the seller picker. Done = choosing a seller narrows the grid to that person. | none | none | uncovered |
| Meeting summary in the day list | `S-CAL-06` | S, T, H, O | Each meeting in a day shows its approach, developer, project, place, direct sales name and feedback, and whether it is held. Done = a saved detail line reads in the day list. | none | none | uncovered |
| Notifications list and badge | `S-NOTIF-01` | S, T, H, O | The bell holds the user's notifications with an unread badge; tapping one opens the screen it belongs to. Done = the badge matches the unread count and each item routes correctly. | none | none | uncovered |
| Mark all read | `S-NOTIF-02` | S, T, H, O | «علّم الكل مقروء» clears the badge. Done = every item is read and the badge disappears. | none | none | uncovered |
| Per-event notification settings | `S-NOTIF-03` | S, T, H, O | Only the events the role can receive are listed, with defaults per role: eight for a seller or a team lead, and request_waiting, broadcast and batch_open for an owner. Done = the list matches the role. | none | none | uncovered |
| Turn on phone notifications | `S-NOTIF-04` | S, T, H, O | «فعّل إشعارات الموبايل» asks the browser for permission, registers the push subscription and explains the home-screen requirement. Done = the device is subscribed and the state is reported honestly. | none | none | uncovered |
| Due reminders | `S-NOTIF-05` | S, T, H, O | A due callback or meeting pops a reminder with snooze, and can be snoozed or dismissed. Done = the reminder appears when its time comes and does not repeat once handled. | none | none | uncovered |

\* `S-CAL-01`: The case proves the grid and one day's list; the dot counts and the range are untested.


**Requirements**

| Req | Sub-feature | Must do | Acceptance condition |
| --- | --- | --- | --- |
| `S-CAL-01.R1` | `S-CAL-01` Month calendar | Draw the month grid with a dot per event and a legend for meeting and follow-up. | The grid renders for the current month with today marked. |
| `S-CAL-01.R2` | `S-CAL-01` Month calendar | Load only the events inside the visible range. | Events from the next month do not appear in this one. |
| `S-CAL-02.R1` | `S-CAL-02` Week view | Switch between month and week without losing the selected day. | Both views show the same events for the same days. |
| `S-CAL-03.R1` | `S-CAL-03` Open a lead from the calendar | Open the lead behind a calendar event and land on the tab that owns it, for a seller and for a team lead on their team's calendar. | The panel opens and the follow or meeting tab is marked on; a team lead opens the same lead from their team's calendar. |
| `S-CAL-04.R1` | `S-CAL-04` Move between months and weeks | Step one month or one week per press, keeping the view. | The title changes and the grid reloads that range. |
| `S-CAL-05.R1` | `S-CAL-05` Calendar for a chosen seller | Show a team lead their team plus themselves and let an owner or head of sales pick any seller. | Picking a seller leaves only their events on the grid. |
| `S-CAL-06.R1` | `S-CAL-06` Meeting summary in the day list | Render the saved meeting details under the event with a held/not-held chip. | A meeting with feedback shows that line; an empty one shows no summary. |
| `S-NOTIF-01.R1` | `S-NOTIF-01` Notifications list and badge | List the user's notifications newest first with an unread count on the rail and the bell. | The badge number equals the unread items and clears as they are read. |
| `S-NOTIF-01.R2` | `S-NOTIF-01` Notifications list and badge | Route a notification to its screen: request, broadcast, calendar or the list. | Tapping a request notification opens the requests tab. |
| `S-NOTIF-02.R1` | `S-NOTIF-02` Mark all read | Mark every notification read and drop the badge. | After the press the badge is gone and no item is unread. |
| `S-NOTIF-03.R1` | `S-NOTIF-03` Per-event notification settings | Show only the events the role can receive, with defaults per role: a seller and a team lead see the eight seller events (lead_new, lead_moved, meeting_soon, request_waiting, request_reply, reminder_due, broadcast, label_change); an owner sees request_waiting, broadcast and batch_open. | A seller sees 8 events, the owner sees the owner set. |
| `S-NOTIF-03.R2` | `S-NOTIF-03` Per-event notification settings | Save each switch immediately and revert it if the save fails. | A failed save shows an error and the switch returns to its old state. |
| `S-NOTIF-03.R3` | `S-NOTIF-03` Per-event notification settings | Name for each event who receives it, its priority and whether it needs an action, so a manager can tell which notice demands work and which is only news. | Every event in the list carries its recipient, its priority and whether it needs an action. |
| `S-NOTIF-04.R1` | `S-NOTIF-04` Turn on phone notifications | Register a push subscription with the server key and save it for the user. | The screen reports the device is subscribed. |
| `S-NOTIF-04.R2` | `S-NOTIF-04` Turn on phone notifications | Explain the unsupported-browser, denied-permission and not-configured cases instead of failing silently. | Each case shows its own message. |
| `S-NOTIF-05.R1` | `S-NOTIF-05` Due reminders | Pop a reminder at the event time, once per event, with snooze and dismiss. | A snoozed reminder returns at the snooze time and a dismissed one does not. |
| `S-NOTIF-05.R2` | `S-NOTIF-05` Due reminders | Pop a reminder only while the app is open, from 15 minutes before the time until 60 minutes after it; a reminder whose window passed while the app was closed is not shown later, and the snooze and the reminded marks live on the device. | A meeting whose time passed an hour ago with the app closed pops nothing on the next open. |

## H4 · Resale and team coordination

Units for sale, requests between people, messages to the team. 12 sub-features, 18 requirements.

| Sub-feature | Code | Roles | What it does and what done looks like | Test case | Test file | Coverage |
| --- | --- | --- | --- | --- | --- | --- |
| Resale units list and filter | `S-RESALE-01` | T, H, O | «ريسيل» lists every seller's units with status filters (available, reserved, sold, withdrawn). Done = each unit shows its code, price and status, and the filter narrows the list. | none | none | uncovered |
| Put a unit up for sale | `S-RESALE-02` | S, T, H, O | A seller or a manager saves a unit with its required fields and it takes the next code (RS-000n). No approval step sits in front of a seller. Done = the unit appears at the top of the list with its code. | none | none | uncovered |
| Unit card and interested clients | `S-RESALE-03` | S, T, H, O | A lead is attached to a unit and counted on the card. The seller creates the unit from the lead's «ريسيل» result, since a seller has no resale tab. Asking for the owner's number creates a request that the unit's lister or any manager answers; the number stays hidden until then. | none | none | uncovered |
| Approve a unit contact request | `S-RESALE-04` | S, T, H, O | The unit's lister and any manager approve or refuse a pending request under «مستنية ردك», and the requester is notified. Done = the request leaves the pending list and the requester sees the answer. | none | none | uncovered |
| Change a unit's status | `S-RESALE-05` | T, H, O | The unit moves between available, reserved, sold and withdrawn. Done = the status chip changes and the filter finds it in its new state. | none | none | uncovered |
| Unit money fields | `S-RESALE-06` | T, H, O | Price, down payment, the minimum down payment, the remaining amount and the expected rent are shown on the card. Done = the remaining amount is derived, not typed. | none | none | uncovered |
| Requests screen | `S-REQ-01` | S, T, H, O | Three lists with counts and an honest empty state: «طلباتي», «مستنية ردك» and «اللي اترد عليها». The one request type today is the owner's number for a resale unit. | none | none | uncovered |
| Approve or refuse a request | `S-REQ-02` | T, H, O | A pending request can be approved or refused by whoever must decide it. Done = the decision is recorded with who made it and the requester is notified. | none | none | uncovered |
| Requests badge and popup | `S-REQ-03` | S, T, H, O | Unread requests show a count on the rail and a popup on sign-in. Done = the count matches the pending items and the popup shows once. | none | none | uncovered |
| Send a broadcast | `S-BCAST-01` | S, T, H, O | A team lead sends to their own team, the head of sales to the company, and the owner to everyone; the message may go to the whole scope or to picked people. Done = an empty message or empty pick is refused and the recipient list is exactly the sender's scope. | none | none | uncovered |
| Broadcast history and read receipts | `S-BCAST-02` | T, H, O | The sent list shows each broadcast with who read it. Done = a recipient opening it marks it read for the sender. | none | none | uncovered |
| Broadcast badge | `S-BCAST-03` | S, T, H, O | An unread broadcast badges the broadcasts tab. Done = the badge clears once it is read. | none | none | uncovered |

**Requirements**

| Req | Sub-feature | Must do | Acceptance condition |
| --- | --- | --- | --- |
| `S-RESALE-01.R1` | `S-RESALE-01` Resale units list and filter | List the units with code, price, size, rooms, finishing and status, newest first. | The count in the header matches the rows. |
| `S-RESALE-01.R2` | `S-RESALE-01` Resale units list and filter | Filter by status without losing the count. | Choosing «متاح» shows only available units. |
| `S-RESALE-02.R1` | `S-RESALE-02` Put a unit up for sale | Save a unit with its required fields and give it the next code (RS-000n). A seller saves a unit directly, the same way a manager does; no approval step sits in front of it. | The new unit appears at the top of the list with its code. |
| `S-RESALE-02.R2` | `S-RESALE-02` Put a unit up for sale | Store the unit's photos and show them on its card. | Uploaded photos appear on the card in the order added. |
| `S-RESALE-02.R3` | `S-RESALE-02` Put a unit up for sale | Generate the unit code on the server, not on the screen, and keep it unique: two units saved at the same moment get two different codes. | Two units saved together read RS-0008 and RS-0009, never the same code. |
| `S-RESALE-03.R1` | `S-RESALE-03` Unit card and interested clients | Attach a lead to a unit from the lead's «ريسيل» result: the seller creates the unit from inside the lead. A seller has no resale tab of their own. | The card's client count goes up and the lead is listed on the unit. |
| `S-RESALE-03.R2` | `S-RESALE-03` Unit card and interested clients | Ask the seller who listed the unit for approval before showing the owner's number; a team lead, the head of sales or the owner may also decide. | A pending request is created and the number stays hidden until the lister or a manager approves. |
| `S-RESALE-04.R1` | `S-RESALE-04` Approve a unit contact request | Approve or refuse a pending request and notify the requester; the unit's lister and any manager see it under «مستنية ردك» and may decide. | The request leaves «مستنية ردك» and the requester sees the answer. |
| `S-RESALE-05.R1` | `S-RESALE-05` Change a unit's status | Change a unit's status and keep it in the right filter. | A unit set to «متباع» no longer appears under «متاح». |
| `S-RESALE-06.R1` | `S-RESALE-06` Unit money fields | Derive the remaining amount from price and down payment and show it in the card. | Changing the price changes the remaining amount with no manual edit. |
| `S-REQ-01.R1` | `S-REQ-01` Requests screen | Show three lists with their counts and an honest empty state for each: «طلباتي», «مستنية ردك» and «اللي اترد عليها». The request type today is one: the owner's number for a resale unit, raised from the unit card and answered by the unit's lister or a manager. | A user with no requests sees three empty messages, and a request shows in «طلباتي» for the requester and in «مستنية ردك» for the lister. |
| `S-REQ-02.R1` | `S-REQ-02` Approve or refuse a request | Record the decision with its author and time, and hide the buttons afterwards. | An answered request shows who answered and no longer offers the buttons. |
| `S-REQ-02.R2` | `S-REQ-02` Approve or refuse a request | Refuse a second decision on a request that already has one, and keep the first decision and its author. | A request answered twice keeps the first answer and the second attempt is refused. |
| `S-REQ-03.R1` | `S-REQ-03` Requests badge and popup | Badge the requests tab with the pending count and show the popup once per session. | The badge equals the pending requests; the popup does not repeat after dismissal. |
| `S-BCAST-01.R1` | `S-BCAST-01` Send a broadcast | Send to the whole team or to the picked people, refusing an empty message or empty pick. A team lead sends to their own team, the head of sales to the company, and the owner to everyone. | «اكتب الرسالة الأول» and «اختار حد على الأقل» show instead of sending, and the recipient list holds exactly the sender's scope. |
| `S-BCAST-01.R2` | `S-BCAST-01` Send a broadcast | Record one recipient row per person for read tracking. | Each recipient sees it once and the sender's list counts them. |
| `S-BCAST-02.R1` | `S-BCAST-02` Broadcast history and read receipts | Show the sender each broadcast and which recipients have read it. | A recipient who opens the message appears as read. |
| `S-BCAST-03.R1` | `S-BCAST-03` Broadcast badge | Badge the broadcasts tab with the unread count for this user. | Reading the broadcast removes the badge. |

## H5 · Labels, knowledge and tools

Tagging leads, the project reference, the ROI calculator. 7 sub-features, 12 requirements.

| Sub-feature | Code | Roles | What it does and what done looks like | Test case | Test file | Coverage |
| --- | --- | --- | --- | --- | --- | --- |
| ROI calculator * | `S-TOOLS-01` | S, T, H, O | The ROI tool projects a paid amount over N years with a growth rate, per-year rates and cumulative ROI, kept per user. Done = the table, totals and rates match the stated formula and survive a reload. | 08-language (screen text only) | `tests/08-language.spec.ts` | partial |
| Knowledge map | `S-KNOW-01` | S, T, H, O | «معرفة» opens a map of areas and projects with pins, plus a list to jump from. Done = every area and project pin is on the map and a pin or a name selects it. | none | none | uncovered |
| Knowledge sections | `S-KNOW-02` | S, T, H, O | The tabs hold residential projects (coastal, first home, east, west), commercial projects and developers. Done = each section opens its own list without an error. | none | none | uncovered |
| Add a map point (managers) | `S-KNOW-03` | T, H, O | A manager adds a point with a name, coordinates and radius on the knowledge map. Done = the point is saved and visible to everyone. | none | none | uncovered |
| Label management | `S-LABEL-01` | T, H, O | «إدارة الليبلز» lists labels with their kind (list, campaign, project) and lets a manager create, rename and delete one. Done = the label exists for everyone and a delete removes it from leads. | none | none | uncovered |
| Assign labels from the labels screen | `S-LABEL-02` | T, H, O | From the labels screen a manager applies or removes a label on leads. Done = the lead chips update and the counts move. | none | none | uncovered |
| Label distribution to sellers | `S-LABEL-03` | T, H, O | A share per seller is saved and new leads follow it: each lead goes to the seller furthest below their share of the running total, skipping an inactive seller and one at their daily cap. Done = 60/40 splits ten as six and four, and the shares must total 100%. | none | none | uncovered |

\* `S-TOOLS-01`: Only the screen's language is asserted today; no case checks the arithmetic.


**Requirements**

| Req | Sub-feature | Must do | Acceptance condition |
| --- | --- | --- | --- |
| `S-TOOLS-01.R1` | `S-TOOLS-01` ROI calculator | Compute year value, year ROI, cumulative ROI and average yearly ROI by the formula shown on the screen. | 3 years, 10% growth and 10,000,000 paid give 13,310,000 at the end and 33.1% cumulative. |
| `S-TOOLS-01.R2` | `S-TOOLS-01` ROI calculator | Let each year take its own rate and keep the whole sheet per user on the device. | Changing year 2's rate changes only that year and the total; a reload restores it. |
| `S-KNOW-01.R1` | `S-KNOW-01` Knowledge map | Draw the areas and projects as pins inside Egypt and list them under the map. | The map shows the pins and the caption counts them. |
| `S-KNOW-01.R2` | `S-KNOW-01` Knowledge map | Select an area or project from the list and move the map to it. | Pressing a name centres the map on that pin. |
| `S-KNOW-02.R1` | `S-KNOW-02` Knowledge sections | Open each knowledge section and its nested level without an error card. | Every node in the tree shows a list or an honest empty state. |
| `S-KNOW-03.R1` | `S-KNOW-03` Add a map point (managers) | Let a manager add a knowledge point with name and coordinates, and refuse it to a seller. | The point appears after saving; a seller has no add control. |
| `S-LABEL-01.R1` | `S-LABEL-01` Label management | Create, rename and delete a label with its kind. | A new label appears in every picker; a deleted one disappears from leads. |
| `S-LABEL-01.R2` | `S-LABEL-01` Label management | Show each label's lead count. | The count matches the leads carrying it. |
| `S-LABEL-01.R3` | `S-LABEL-01` Label management | Delete a label in one transaction: its lead links, its routing rows and the label go together or not at all. | A delete that fails halfway leaves the label with its leads untouched. |
| `S-LABEL-02.R1` | `S-LABEL-02` Assign labels from the labels screen | Add and remove a label on chosen leads and repaint their chips. | The label's count changes by the number of leads changed. |
| `S-LABEL-03.R1` | `S-LABEL-03` Label distribution to sellers | Save a share per seller for a label and route new leads by those shares: each lead goes to the seller furthest below their share of the running total, skipping an inactive seller and one already at their daily cap. | With 60/40, ten leads split six and four; a leftover lead goes to the seller furthest below their share. |
| `S-LABEL-03.R2` | `S-LABEL-03` Label distribution to sellers | Refuse shares that do not add up to 100%, and leave an inactive seller out of the split. | A 100% total is required and the screen says so; a deactivated seller gets no leads. |

## H6 · Management views and reporting

The pipeline, the numbers and the data table for managers. 32 sub-features, 56 requirements.

| Sub-feature | Code | Roles | What it does and what done looks like | Test case | Test file | Coverage |
| --- | --- | --- | --- | --- | --- | --- |
| Batch screen for managers | `O-PIPE-01` | T, H, O | The pipeline tab for a manager shows every seller's open and closed batches with size and progress. Done = a batch's pulled and closed counts match its leads. | none | none | uncovered |
| Follow-up screen for managers | `O-PIPE-02` | T, H, O | Every interested lead in scope with its callback time, marked late when the time has passed. Done = a late callback is visibly late and the seller is named. | none | none | uncovered |
| Meeting screen for managers | `O-PIPE-03` | T, H, O | Every committed meeting in scope with its time, seller and held state. Done = upcoming meetings sort first and a held one is marked. | none | none | uncovered |
| Held-meetings screen for managers | `O-PIPE-04` | T, H, O | The meetings that were held, in scope, with their details and results. Done = a meeting marked held by a seller shows here for their manager. | none | none | uncovered |
| Campaign screen for managers | `O-PIPE-05` | T, H, O | A list is uploaded or pasted into a campaign label, duplicates and blocked numbers are dropped, and routing can be switched on: one fixed seller, round robin in priority order up to each seller's cap, or percentage shares. A team lead may hand campaign leads to their own team. | none | none | uncovered |
| Future-interest screen for managers | `O-PIPE-06` | T, H, O | Future-interest leads in scope with an editable date, status and note. Done = a manager can move one back into play and the seller sees it. | none | none | uncovered |
| Overview screen | `O-OVER-01` | O | The owner's landing screen shows the pool size, this week's calls, qualified leads and meetings, plus the newest leads. Done = the numbers match the data screen for the same week. | none | none | uncovered |
| KPI range and seller filter | `O-KPI-01` | H, O | Today, 7 days, 30 days or a custom date range, all sellers or one, with totals across the top. Done = the totals and the per-seller rows come from the same range. | none | none | uncovered |
| Per-seller KPI table | `O-KPI-02` | H, O | One row per seller with batches, distinct leads, answered, follow-ups and meetings, plus a total. A batch counts once, a distinct lead once, answered means a non-voided attempt that is not «مردش», and voided attempts leave every count. | none | none | uncovered |
| Data table with database filters | `O-DATA-01` | H, O | The data screen queries the database, not the loaded screen, with filters for seller, status, project, budget, payment, DND, touched, text, dates and labels. Done = the result count and rows follow the filters. | none | none | uncovered |
| Saved filters | `O-DATA-02` | H, O | A filter set can be saved under a name and applied again, and cleared. Done = applying a saved set restores every part of it. | none | none | uncovered |
| Columns, sorting and paging | `O-DATA-03` | H, O | The table sorts by column, pages 50 rows at a time and shows only the chosen columns. Done = the sort arrow, page buttons and column choices agree with the rows shown. | none | none | uncovered |
| CSV export | `O-DATA-04` | H, O | «تصدير CSV» downloads the filtered leads as a UTF-8 CSV with a BOM and Arabic headers, safe against formula injection. Done = Excel opens it with Arabic headers and no cell runs as a formula. | 07-csv | `tests/07-csv.spec.ts` | partial |
| Label a lead from the data table | `O-DATA-05` | H, O | A «+ ليبل» control on a data row adds a label to that lead. Done = the label chip shows on the row and the count moves. | none | none | uncovered |
| A team lead reads their team's client data **(new)** | `O-PIPE-07` | T | A team lead reads every client of their team, including phone, result, note, attempt count, follow-ups and meetings, and nothing from another team. | none | none | uncovered |
| Data table for a team lead **(new)** | `O-DATA-06` | T | A team lead gets the data table limited to their team: the same filters, sorting, paging, saved filters and CSV export over their team's leads only. | none | none | uncovered |
| Conversion funnel and result mix **(new)** | `O-KPI-03` | T, H, O | The funnel runs pulled lead, answered, follow-up, meeting, held meeting, sale, with the rate at each step, and each seller's result mix shows what it burns leads on. | none | none | uncovered |
| Numbers for a team lead **(new)** | `O-KPI-05` | T | A team lead gets one row per seller in their team with batches, distinct leads, answered, follow-ups, late follow-ups and meetings. | none | none | uncovered |
| Audit trail on a lead **(new)** | `O-AUDIT-01` | S, T, H, O | Every change to a lead is recorded with who, when, what and from what to what, for the result, the DND flag, the owner and the phone, and a manager reads the trail newest first. | none | none | uncovered |
| Exception list **(new)** | `O-OVER-03` | T, H, O | The cases that need a manager in one list: late follow-ups, sellers with no calls, batches open too long, missed meetings and leads never pulled, each with its count and a way into the rows. | none | none | uncovered |
| Targets against actual **(new)** | `O-KPI-06` | T, H, O | A monthly target per seller and per team, actual against it with the share met, and two periods or two teams compared on the same definitions. | none | none | uncovered |
| Account change log **(new)** | `O-AUDIT-02` | O | Role, manager, disable, enable, phone and password reset are recorded with who did it, when, and the old and new value. | none | none | uncovered |
| Export log **(new)** | `O-AUDIT-03` | H, O | Every export is recorded with who ran it, when, and which filters or range it covered. | none | none | uncovered |
| Distribution log **(new)** | `O-AUDIT-04` | T, H, O | Every handover of leads is recorded with who gave them, to whom, how many, when and why. | none | none | uncovered |
| Settings change log **(new)** | `O-AUDIT-05` | H, O | Every change to the company settings is recorded with who, when, the old value and the new one. | none | none | uncovered |
| Backup and restore **(new)** * | `O-OPS-01` | O | A paid plan that does not pause, the daily database backup it gives (7 days on Pro, 14 on Team), a scheduled dump kept a month, the two photo buckets exported on the same schedule, and a restore tested every quarter. | none | none | uncovered |
| Error monitoring **(new)** | `O-OPS-02` | H, O | A failed operation or a screen error reaches the managers with what failed, for whom and when, instead of waiting for a complaint. | none | none | uncovered |
| Company settings **(new)** | `O-OPS-03` | O | Work hours, the holiday list, the office points and the notification defaults sit in one screen the owner controls. | none | none | uncovered |
| Speed at 10,000 leads **(new)** | `O-PERF-01` | S, T, H, O | A stated speed at 10,000 leads on a phone, and no fixed ceiling on leads, sellers or lists: every list pages. | none | none | uncovered |
| One lead, one seller **(new)** | `O-PERF-02` | S, T, H, O | Two simultaneous pulls never hand the same lead to two sellers; the pool is claimed inside one transaction. | none | none | uncovered |
| No lost update **(new)** | `O-PERF-03` | S, T, H, O | A save that would overwrite a newer change is refused and the newer value stands. | none | none | uncovered |
| Failure and offline **(new)** | `O-PERF-04` | S, T, H, O | A failed save keeps the typed work and says so, nothing is written half-way, and a failed close leaves the batch open. | none | none | uncovered |

**Requirements**

| Req | Sub-feature | Must do | Acceptance condition |
| --- | --- | --- | --- |
| `O-PIPE-01.R1` | `O-PIPE-01` Batch screen for managers | List the batches in scope (team for a team lead, company for head of sales and owner) with size and state. | A new pull appears with its size and its seller. |
| `O-PIPE-02.R1` | `O-PIPE-02` Follow-up screen for managers | List interested leads in scope with the callback time, the seller, a late flag and how long each is late, and count how many are late per seller. | A callback two hours past shows as late with its delay, and the per-seller late count matches the rows. |
| `O-PIPE-03.R1` | `O-PIPE-03` Meeting screen for managers | List meetings in scope with the time, the seller, the held state, the saved result and a late flag for a meeting whose time passed and was not marked held. | A held meeting is marked with its result and a past unheld one shows as late. |
| `O-PIPE-04.R1` | `O-PIPE-04` Held-meetings screen for managers | List held meetings in scope newest first with the seller and details. | A newly held meeting appears at the top for the manager. |
| `O-PIPE-05.R1` | `O-PIPE-05` Campaign screen for managers | Upload or paste a campaign list into a new or existing campaign label, dropping duplicates and blocked numbers. | A pasted list creates leads under that campaign and reports what was dropped. |
| `O-PIPE-05.R2` | `O-PIPE-05` Campaign screen for managers | Turn automatic routing on for a campaign and route new leads by the label's mode: one fixed seller, round robin in priority order up to each seller's cap, or the percentage shares. | With auto on, a new campaign lead is assigned to a seller without a manual step, following the label's mode. |
| `O-PIPE-05.R3` | `O-PIPE-05` Campaign screen for managers | Let a team lead distribute a campaign's leads by hand to the sellers in their team. | A team lead ticks campaign leads and a seller in their team, and the leads land with that seller. |
| `O-PIPE-05.R4` | `O-PIPE-05` Campaign screen for managers | Report each campaign: the leads in it, how many were handed out, how many are left, the attempts, the answers, the interested leads and the meetings. | A campaign shows its lead count, its remaining count and its answered and meeting counts. |
| `O-PIPE-06.R1` | `O-PIPE-06` Future-interest screen for managers | List future-interest leads in scope and let a manager change their status, date and note. | A lead moved to interested appears in the seller's follow-up tab. |
| `O-PIPE-07.R1` | `O-PIPE-07` A team lead reads their team's client data | Let a team lead read every client of their team: contact data, the result, the note, the attempt count, follow-ups and meetings, on the team pipeline screens. | A team lead's batch, follow-up, meeting, held, campaign and future-interest screens list their team's leads with phone, result, note, attempts and dates. |
| `O-PIPE-07.R2` | `O-PIPE-07` A team lead reads their team's client data | Refuse the same data for a seller outside the team. | A team lead's screens never list a seller from another team. |
| `O-PIPE-07.R3` | `O-PIPE-07` A team lead reads their team's client data | Let a team lead read the team's leads and change only the labels and the requests they are asked to decide; the result, the note, the owner and the contact data stay the seller's. | A team lead has no way to save a result, delete a note or change an owner on a team lead's lead. |
| `O-OVER-01.R1` | `O-OVER-01` Overview screen | Show pool count, weekly attempts, qualified count and weekly meetings. | The pool count equals the unassigned, non-blocked leads. |
| `O-OVER-01.R2` | `O-OVER-01` Overview screen | List the five newest leads with a way into the data screen. | The list matches the newest leads by entry time. |
| `O-OVER-01.R3` | `O-OVER-01` Overview screen | Roll the same numbers up by team, by seller and for the general pool on one dashboard. | The dashboard shows a row per team and a total, and its pool count matches the overview. |
| `O-OVER-01.R4` | `O-OVER-01` Overview screen | Show how long the leads in the general pool have waited and how many were never pulled or never called. | The pool shows the age of its oldest lead and the count never pulled, and both match the rows in the pool. |
| `O-OVER-03.R1` | `O-OVER-03` Exception list | List the cases that need a manager: late follow-ups, sellers with no calls in the day, batches open longer than the owner's limit, meetings whose time passed unheld and leads never pulled. | Each case shows its count and opens the rows behind it, and an empty case says it is empty. |
| `O-KPI-01.R1` | `O-KPI-01` KPI range and seller filter | Filter by today, the last 7 days, the last 30 days or a custom from/to range, inclusive of both days, all read in Cairo time (Africa/Cairo), the same clock attendance and the calendar use. Today starts at midnight in Cairo, and the 7 and 30 day windows count back from now rather than from a calendar week. | A one-day range counts only that day's batches and calls as they fall on the Cairo calendar, and the 7-day window is the 168 hours before now. |
| `O-KPI-01.R2` | `O-KPI-01` KPI range and seller filter | Count a lead once even when it was pulled more than once. | Two batches holding the same lead add one to the lead total, not two. |
| `O-KPI-02.R1` | `O-KPI-02` Per-seller KPI table | Show batches, distinct leads, answered, follow-ups and meetings per seller and in total: a batch counts once when it was opened in range; a distinct lead is one in the seller's batches in range; answered is a lead with at least one non-voided attempt whose outcome is not «مردش»; a follow-up is a pulled lead with a callback time; a meeting is a pulled lead with a meeting row. | The total row equals the sum of the rows, and a lead with only a «مردش» attempt counts as called and not answered. |
| `O-KPI-02.R2` | `O-KPI-02` Per-seller KPI table | Leave voided attempts out of every count, and count a no-answer lead as called but not answered. | An undone «مردش» does not raise the answered or calls figure. |
| `O-KPI-03.R1` | `O-KPI-03` Conversion funnel and result mix | Show the funnel from pulled lead to answered to follow-up to meeting to held meeting to sale, with the rate at each step. | Each step shows its count and its percentage of the step before it, and the numbers tie to the KPI rows. |
| `O-KPI-03.R2` | `O-KPI-03` Conversion funnel and result mix | Show the result mix per seller, so a seller burning leads on «مش مهتم» and «رقم غلط» is visible without opening a lead. | A seller's row shows the count of each result it recorded in the period. |
| `O-KPI-05.R1` | `O-KPI-05` Numbers for a team lead | Give a team lead a numbers screen for their team: one row per seller with batches, distinct leads, answered, follow-ups, late follow-ups and meetings. | A team lead sees one row per seller in their team and no row for another team. |
| `O-KPI-05.R2` | `O-KPI-05` Numbers for a team lead | Show a team lead, beside the per-seller numbers, the size of the general pool and how many leads each seller holds open in a batch. | The team screen shows the pool count and each seller's open-batch lead count. |
| `O-KPI-06.R1` | `O-KPI-06` Targets against actual | Set a monthly target per seller and per team (leads worked, meetings, sales) and show the actual against it with the share met. | A target of 40 meetings against 32 actual shows 80%. |
| `O-KPI-06.R2` | `O-KPI-06` Targets against actual | Compare two periods, two teams or two sellers side by side on the same definitions the KPI table uses. | Two months sit side by side with the change between them, and the same figure reads the same in both columns. |
| `O-AUDIT-01.R1` | `O-AUDIT-01` Audit trail on a lead | Record every change to a lead: who made it, when, what changed and from what to what, for the result, the DND flag, the owner and the phone. | Ticking DND, changing a result, returning a lead to the pool or editing a phone each writes one audit row. |
| `O-AUDIT-01.R2` | `O-AUDIT-01` Audit trail on a lead | Let a manager read a lead's trail newest first, with the person, the time and the change, and filter it by person and date. | Opening the trail on a lead shows its changes in order, and a date filter narrows them. |
| `O-AUDIT-02.R1` | `O-AUDIT-02` Account change log | Record every account change: the role, the manager, disable, enable, the phone and the password reset, with who made it and when. | Changing a role or a manager writes one row naming the person, the old value and the new one. |
| `O-AUDIT-03.R1` | `O-AUDIT-03` Export log | Record every export: who ran it, when, and which filters or range it covered. | An export by a manager appears in the log with its date and its filter summary. |
| `O-AUDIT-04.R1` | `O-AUDIT-04` Distribution log | Record every handover of leads: who gave them, to whom, how many, when and why. | A 15-lead handover appears in the log with both names, the count and the reason. |
| `O-AUDIT-05.R1` | `O-AUDIT-05` Settings change log | Record every change to the company settings (the batch size, the work hours, the office points) with who made it, when, the old value and the new one. | Changing the batch size from 10 to 8 writes one row holding both numbers. |
| `O-OPS-01.R1` | `O-OPS-01` Backup and restore | Keep the project on a paid plan so it does not pause after a week without use, and rely on the daily database backup that plan gives: 7 days on Pro, 14 on Team. Write down how a restore is done and who does it. | The dashboard lists a daily backup for each of the last 7 days, the project does not pause when nobody signs in for a week, and the runbook names who restores and how long it takes. |
| `O-OPS-01.R2` | `O-OPS-01` Backup and restore | Test a restore on a copy at least once a quarter, reset any custom role password the backup does not carry, and record the result. | The quarter's test is written down with its date, its duration, what was checked and the passwords reset. |
| `O-OPS-01.R3` | `O-OPS-01` Backup and restore | Keep a copy older than the plan's window: a scheduled database dump kept for a month, because 30 days of daily backups is an Enterprise feature. | A dump from 30 days ago is on hand and restores, and it is taken on a schedule rather than by hand. |
| `O-OPS-01.R4` | `O-OPS-01` Backup and restore | Export the two photo buckets (resale and CIL) on the same schedule: the database backup carries their metadata only, so a restore does not bring back a photo deleted after the backup. | A restore into a fresh project brings the leads back and the unit photos with them, from the bucket export. |
| `O-OPS-02.R1` | `O-OPS-02` Error monitoring | Report a failed operation and a screen error to the managers instead of waiting for a complaint: what failed, for whom and when. | A failed save appears in the management view with its time and its user, without the user reporting it. |
| `O-OPS-03.R1` | `O-OPS-03` Company settings | Keep the company settings in one place the owner controls: the work hours, the holiday list, the office points and the notification defaults. | The owner changes the work hours and the holiday list from one screen, and the attendance log follows. |
| `O-PERF-01.R1` | `O-PERF-01` Speed at 10,000 leads | Meet a stated speed at 10,000 leads on a phone: the first screen in under 3 seconds, a list page in under 2 seconds, a search in under 1 second and a lead's panel in under 1 second. | Measured on a phone network with 10,000 leads, each of those four stays inside its number. |
| `O-PERF-01.R2` | `O-PERF-01` Speed at 10,000 leads | Keep no fixed ceiling on leads, sellers or lists in the design: page every list and test at 10,000 leads and 30 sellers. | A list of 10,000 leads pages instead of stopping, and no screen carries a silent row cap. |
| `O-PERF-02.R1` | `O-PERF-02` One lead, one seller | Never hand the same lead to two sellers, even when two pulls run at the same moment: the pool is claimed inside one transaction. | Two sellers pulling at the same second get two different sets of leads, and no lead appears in both. |
| `O-PERF-03.R1` | `O-PERF-03` No lost update | Refuse a save that would overwrite a newer change: a lead changed by someone else since the panel opened is reported and the newer value stands. | A result saved on a lead another user changed a second earlier is refused with a message, and the other user's value is kept. |
| `O-PERF-04.R1` | `O-PERF-04` Failure and offline | Keep the typed work when a save fails or the connection drops, say so plainly and write nothing half-way; a batch close that fails leaves the batch open. | A save on a dead connection keeps the panel and the typed note, and a retry lands it once. |
| `O-DATA-01.R1` | `O-DATA-01` Data table with database filters | Apply every visible filter in the query and report the true result count. | A seller filter leaves only that seller's leads and the count agrees. |
| `O-DATA-01.R2` | `O-DATA-01` Data table with database filters | Combine filters rather than replacing one with another. | Seller plus DND shows only that seller's blocked leads. |
| `O-DATA-02.R1` | `O-DATA-02` Saved filters | Save the current filter set with a name and reapply it exactly. | Applying a saved set restores the same rows as when it was saved. |
| `O-DATA-02.R2` | `O-DATA-02` Saved filters | Clear all filters in one press. | «مسح الفلاتر» returns the unfiltered table. |
| `O-DATA-03.R1` | `O-DATA-03` Columns, sorting and paging | Sort by any sortable column in both directions and page without losing the sort. | Sorting by last call then paging keeps the order. |
| `O-DATA-03.R2` | `O-DATA-03` Columns, sorting and paging | Remember the chosen columns per user. | A reload keeps the column set. |
| `O-DATA-04.R1` | `O-DATA-04` CSV export | Export the current filter as crm-leads-YYYY-MM-DD.csv with a UTF-8 BOM and the Arabic header row. | The file starts with EF BB BF and the header contains «العميل» and «التليفون». |
| `O-DATA-04.R2` | `O-DATA-04` CSV export | Neutralise any cell that starts with = + - @ or a tab, except plain numbers. | A name beginning with = is written so it cannot run as a formula. |
| `O-DATA-04.R3` | `O-DATA-04` CSV export | Leave voided attempts out of the exported counts. | The attempts column matches the panel's count. |
| `O-DATA-04.R4` | `O-DATA-04` CSV export | Export only what the exporter may see, and make the file hold exactly the rows the filters show, not the page. | A team lead's export holds their team's rows only, and a filtered export matches the count on screen. |
| `O-DATA-05.R1` | `O-DATA-05` Label a lead from the data table | Add a label to a lead from the data row and repaint the row. | The chosen label appears on the row without a reload. |
| `O-DATA-06.R1` | `O-DATA-06` Data table for a team lead | Give a team lead the data table limited to their team: the same filters, sorting, paging, saved filters and CSV export, over their team's leads only. | A team lead's data table shows only their team's leads, and the seller filter lists only that team. |

\* `O-OPS-01`: **Pending the owner's decision.** Supabase Pro is $25 a month with the first project included and $10 of monthly compute credits covering one Micro instance; it gives daily database backups kept 7 days and stops a project pausing after a week of inactivity, which the Free plan does. 30 days of daily backups needs Enterprise, so a scheduled dump covers the rest, and the photo buckets have to be exported because the database backup holds their metadata only. Checked at supabase.com/pricing and supabase.com/docs/guides/platform/backups on 30 December 2026.

## H7 · Lead intake and distribution

Getting leads in and handing them to sellers. 11 sub-features, 22 requirements.

| Sub-feature | Code | Roles | What it does and what done looks like | Test case | Test file | Coverage |
| --- | --- | --- | --- | --- | --- | --- |
| Import list details | `O-IMPORT-01` | O | An import records the list name, vendor, price and what the data is (owners, buyers, tenants), plus the labels every imported lead gets. Done = the list is saved with its metadata and its leads carry the labels. | none | none | uncovered |
| Excel or CSV upload with column mapping | `O-IMPORT-02` | O | xlsx, xls and csv are read, the sheets are offered, and every column maps to a field or to Ignore. Phones are normalised to +20 before the duplicate check. Done = a three-column sheet imports those fields only and a reformatted duplicate is caught. | none | none | uncovered |
| Paste rows and drop duplicates | `O-IMPORT-03` | O | Pasted lines are imported under the same rules: valid rows go in, duplicates, blocked numbers and bad phones are skipped, and the report says how many of each. Done = the counts add up to the rows in the file. | none | none | uncovered |
| Owner adds a client by hand | `O-IMPORT-04` | O | The owner's add form takes the lead's fields plus a seller and labels. Done = the lead is created with that owner and appears in that seller's pipeline. | none | none | uncovered |
| Pick leads to distribute | `O-DIST-01` | O | The distribution screen shows unassigned leads in buckets with counts and lets the owner pick them. Done = the selected count matches the ticks and the bucket tabs count correctly. | none | none | uncovered |
| Route to a seller or return to the pool | `O-DIST-02` | O | The picked leads go to a chosen seller, or back to the pool. Done = the lead leaves the unassigned list and lands on that seller. | none | none | uncovered |
| Manual distribution for a team lead **(new)** | `O-DIST-04` | T | A team lead distributes leads to a seller in their own team only, with the same buckets and one-action handover the owner has. | none | none | uncovered |
| Review and lift a block **(new)** | `O-DND-01` | H, O | A manager sees blocked numbers with the reason, the author and the time, and can lift a block; a seller cannot. Done = a block set by mistake is found and released. | none | none | uncovered |
| What a bought list produced **(new)** | `O-IMPORT-05` | H, O | Each bought list is reported against its price: leads imported, called, answered, meetings, held meetings and sales, with the cost per sale. | none | none | uncovered |
| Reassign a seller's owned leads **(new)** | `O-DIST-03` | O | A manager picks a seller, ticks their owned leads and moves them to another seller or back to the pool in one action, so the leads of a seller who left or is away are not stranded. | none | none | uncovered |
| Workload before handing out work **(new)** | `O-DIST-05` | T, H, O | Each seller's load (owned leads, open batches, late follow-ups) is shown before new leads are handed to them. | none | none | uncovered |

**Requirements**

| Req | Sub-feature | Must do | Acceptance condition |
| --- | --- | --- | --- |
| `O-IMPORT-01.R1` | `O-IMPORT-01` Import list details | Save a list with name, vendor, optional price and kind, and attach the chosen labels to its leads. | Imported leads show the list's labels. |
| `O-IMPORT-01.R2` | `O-IMPORT-01` Import list details | Let a new label be created from the import form without leaving it. | A label created there is ticked and applied to this import. |
| `O-IMPORT-02.R1` | `O-IMPORT-02` Excel or CSV upload with column mapping | Read xlsx, xls and csv, offer the sheets, and map every column to a field or to Ignore. | A three-column sheet maps to name, phone and project and imports those only. |
| `O-IMPORT-02.R2` | `O-IMPORT-02` Excel or CSV upload with column mapping | Refuse an import with no phone column mapped. | «ظبط عمود الموبايل الأول» shows and nothing is written. |
| `O-IMPORT-02.R3` | `O-IMPORT-02` Excel or CSV upload with column mapping | Normalise every phone to +20 form before the duplicate check, so the same client written another way is caught. | A file holding 01012345678 and +201012345678 imports one lead, not two. |
| `O-IMPORT-03.R1` | `O-IMPORT-03` Paste rows and drop duplicates | Accept pasted lines with comma-separated fields and import them under the same rules. | A pasted row becomes a lead with its mapped fields. |
| `O-IMPORT-03.R2` | `O-IMPORT-03` Paste rows and drop duplicates | Skip phones already in the database or on the suppression list, comparing the normalised number, and report the counts. | Re-importing the same file adds nothing and says so. |
| `O-IMPORT-03.R3` | `O-IMPORT-03` Paste rows and drop duplicates | Import the rows that are valid and skip the ones that are not, and report how many were added, how many were duplicates or blocked and how many had a bad number. | A file with two bad numbers imports the rest and ends with «اتضاف N، مكرر أو محظور M، رقم غلط 2». |
| `O-IMPORT-03.R4` | `O-IMPORT-03` Paste rows and drop duplicates | Drop a phone that repeats inside the same file as well as one already in the database, and count both in the report. | A file holding the same number twice imports one lead and reports one duplicate. |
| `O-IMPORT-03.R5` | `O-IMPORT-03` Paste rows and drop duplicates | Report the import in separate counts: rows read, added, duplicate inside the file, duplicate in the database, bad number and blocked by DND. | A 500-row file reports each of the six counts and they add up to 500. |
| `O-IMPORT-04.R1` | `O-IMPORT-04` Owner adds a client by hand | Create a lead with an assigned seller and labels from the owner form. | The lead shows in the chosen seller's pipeline immediately. |
| `O-IMPORT-05.R1` | `O-IMPORT-05` What a bought list produced | Report what each bought list produced against its price: leads imported, leads called, answered, meetings, held meetings and sales, with the cost per sale. | A list bought for 5,000 shows its leads, its answered count and its sales, and the cost per sale, on one screen. |
| `O-IMPORT-05.R2` | `O-IMPORT-05` What a bought list produced | Measure each source (vendor, campaign or list) by what it produced: answered, interested, meetings and sales per hundred leads, not by how many rows it added. | Two vendors are compared by meetings per hundred leads, not by rows imported. |
| `O-DIST-01.R1` | `O-DIST-01` Pick leads to distribute | List unassigned leads in buckets with a count per bucket and select all or some. | The selected count equals the ticks; «اختار الكل» ticks the visible bucket. |
| `O-DIST-02.R1` | `O-DIST-02` Route to a seller or return to the pool | Assign the selected leads to the chosen seller in one action. | The seller sees them at their next load and the unassigned count drops. |
| `O-DIST-02.R2` | `O-DIST-02` Route to a seller or return to the pool | Return selected leads to the pool in one action: clear the owner, put the result back to جديد, clear the callback date and close the lead's open batch row, then notify the previous seller. A meeting already booked stays as history. | A returned lead shows as unassigned and جديد with no callback, its open batch counts one fewer lead, the seller gets «ليد اتسحب منك», and the meeting row is still there. |
| `O-DIST-03.R1` | `O-DIST-03` Reassign a seller's owned leads | Let a manager pick a seller, tick their owned leads and move them to another seller or back to the pool in one action, so the leads of a seller who left or is away are not stranded. | A seller's 40 leads move to another seller in one action, and both sides see the change at their next load. |
| `O-DIST-03.R2` | `O-DIST-03` Reassign a seller's owned leads | Ask for the reason and show how many leads the move will touch before it runs, and refuse a move that would leave one lead with two owners. | The move shows its count first, records the reason, and no lead ends with two owners. |
| `O-DIST-04.R1` | `O-DIST-04` Manual distribution for a team lead | Let a team lead distribute leads to a seller in their team only, with the same buckets and one-action handover the owner has. | A team lead's distribution screen lists their team's sellers, and a request for another team's seller is refused. |
| `O-DIST-05.R1` | `O-DIST-05` Workload before handing out work | Show each seller's current load (owned leads, open batches, late follow-ups) before new leads are handed to them. | The distribution screen shows the load next to each seller and marks the ones far above the rest. |
| `O-DND-01.R1` | `O-DND-01` Review and lift a block | Give a manager a list of blocked numbers with the reason, who blocked them and when, and let them lift a block. | A number blocked by mistake is found by its phone, its reason and its author are shown, and lifting the block puts it back in the pool. |
| `O-DND-01.R2` | `O-DND-01` Review and lift a block | Refuse lifting a block to a seller and keep the block until a manager lifts it. | A seller has no way to lift a block, and a forced attempt is refused. |

## H8 · People and attendance

Accounts, roles, the org chart and the working day. 9 sub-features, 15 requirements.

| Sub-feature | Code | Roles | What it does and what done looks like | Test case | Test file | Coverage |
| --- | --- | --- | --- | --- | --- | --- |
| Users list and new user | `O-USERS-01` | O | The users screen lists every account and creates one with name, username, password, email, phone, role and N+1 manager. Done = the new user can sign in with that username and password. | none | none | uncovered |
| Edit a user, disable, reset password, change phone | `O-USERS-02` | O | Name, role and N+1 manager are saved, and a phone change keeps the old number with who replaced it and when; the new number is the profile's current one. Done = a changed phone leaves one history row behind. | none | none | uncovered |
| Delete an account | `O-USERS-03` | O | The owner deletes another account (never their own or another owner). Done = the account can no longer sign in and its leads are not lost. | none | none | uncovered |
| Org chart | `O-USERS-04` | O | The org chart draws the reporting lines and lets the owner set an N+1 by dragging. Done = the chart redraws and the manager is saved. | none | none | uncovered |
| Attendance log | `O-ATT-01` | H, O | Check-in and check-out per user for a day or a range, in Cairo time, with lateness and early-leave minutes stored on the punch. Done = 09:15 against 09:00 shows 15 minutes late, and a later change of hours does not rewrite it. | none | none | uncovered |
| Office locations (geofence) | `O-ATT-02` | O | Office points with a name, coordinates and radius can be added, edited, paused and deleted. Done = a punch is accepted only inside an active point's radius. | none | none | uncovered |
| Work hours | `O-ATT-03` | O | The working day's start and end set what counts as late or early. Done = changing them changes the lateness in the log. | none | none | uncovered |
| Punch in and out from the site | `S-ATT-01` | S, T, H | One check-in and one check-out a day with the distance from the office. A second check-in, a check-out without a check-in, and a punch whose location cannot be read are all refused and write nothing. | none | none | uncovered |
| An inactive seller **(new)** | `O-USERS-05` | T, O | An inactive seller pulls nothing, keeps their leads until a manager redistributes them, and their late follow-ups show in the exception list. | none | none | uncovered |

**Requirements**

| Req | Sub-feature | Must do | Acceptance condition |
| --- | --- | --- | --- |
| `O-USERS-01.R1` | `O-USERS-01` Users list and new user | Create an account with a unique username, a password of at least 6 characters and a role. | The new user signs in and sees their role's screens. |
| `O-USERS-01.R2` | `O-USERS-01` Users list and new user | Refuse a username that already exists and say which one. | A duplicate username is refused with a clear message. |
| `O-USERS-02.R1` | `O-USERS-02` Edit a user, disable, reset password, change phone | Save name, role and N+1 manager, and keep a history of phone changes with the old number, who replaced it and when. The new number is the profile's current one. | Changing a phone writes one history row holding the old number, the caller and the time, and the profile carries the new number. |
| `O-USERS-02.R2` | `O-USERS-02` Edit a user, disable, reset password, change phone | Set a new password and a new phone for a user, refusing one already in use. | The new password signs in; a taken phone is refused by name. |
| `O-USERS-03.R1` | `O-USERS-03` Delete an account | Delete a non-owner account other than the caller's own, and refuse those two cases. | A deleted user cannot sign in; the delete button is absent on the owner's own row. |
| `O-USERS-03.R2` | `O-USERS-03` Delete an account | When an account is deleted, return its leads to the general pool with no owner and keep its batches and roleplays as history. | Deleting a seller leaves their leads unassigned and pullable, and their batches and roleplays still readable. |
| `O-USERS-04.R1` | `O-USERS-04` Org chart | Draw every user under their manager and save a manager change made on the chart. | A dragged user appears under the new manager after a reload. |
| `O-USERS-05.R1` | `O-USERS-05` An inactive seller | Stop an inactive seller's pulls, keep their leads where they are until a manager redistributes them, and flag their follow-ups as unattended. | An inactive seller's leads stay owned, their late follow-ups show in the exception list, and no new lead lands on them. |
| `O-ATT-01.R1` | `O-ATT-01` Attendance log | List check-in and check-out per user for a range or a day, in Cairo time, with lateness and early-leave minutes. Lateness is stored on the punch when it is written, so a later change to the work hours does not rewrite a past day. | A 09:15 check-in against 09:00 work hours shows 15 minutes late, and moving the start to 10:00 afterwards does not change that day. |
| `O-ATT-01.R2` | `O-ATT-01` Attendance log | Show the last movement per seller. | Each seller's latest punch appears in the last-movement list. |
| `O-ATT-02.R1` | `O-ATT-02` Office locations (geofence) | Create, edit, pause and delete an office point with its radius. | A paused point stops accepting punches. |
| `O-ATT-02.R2` | `O-ATT-02` Office locations (geofence) | Refuse a punch outside every active radius and say how far the user is. | A punch 2 km away is refused with the distance and the radius. |
| `O-ATT-03.R1` | `O-ATT-03` Work hours | Save the work start and end times and use them for the lateness and early leave of punches from that moment on. | Moving the start to 10:00 makes the next 09:15 check-in on time. |
| `S-ATT-01.R1` | `S-ATT-01` Punch in and out from the site | Record check-in then check-out once each per day, with the distance from the office. | The button reads «تسجيل حضور», then «تسجيل انصراف», then the time and disabled. |
| `S-ATT-01.R2` | `S-ATT-01` Punch in and out from the site | Refuse a second check-in, a check-out without a check-in, and a punch whose location cannot be read: nothing is written and the message says the location could not be read. | Each case shows its own message and writes nothing; a refused location shows «مقدرتش أجيب موقعك، جرّب تاني». |

