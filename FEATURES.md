# CRM features and their tests

The CRM as 8 high-level features. Under each one are its sub-features, and under each sub-feature the requirements a test case has to assert. Every row carries a stable code, so a case and a requirement keep the same name as the list grows.

- Build: `20261230-0605` (the source in `crm-src-0605`, and the build the live app reports).
- App: https://eslam-crm.vercel.app · walked live as `qa` (seller) and `hos` (head of sales).
- Owner-only screens (overview, import, users, distribution, attendance) were read from the build source, not walked live, because no owner account was provided.
- 8 high-level features, 112 sub-features in 20 areas, 173 requirements: 17 sub-features covered, 11 partial, 84 uncovered.

The same requirements are in `requirements.json`, one object per requirement with its sub-feature code, its high-level feature and its acceptance condition, for writing cases from.

5 sub-features were added on 30 December 2026 from operating rules the owner confirmed: `S-PIPE-15`, `S-PIPE-16`, `S-PIPE-17`, `S-PIPE-18`, `S-PIPE-19`. They are marked **(new)**, they are the only new codes, and nothing before them was renumbered.

Roles: **S** seller, **T** team lead, **H** head of sales, **O** owner.

Coverage: **covered** = a case asserts it; **partial** = a case touches it but not every condition; **uncovered** = no case yet.

## The 8 high-level features

| | High-level feature | Sub-features | Requirements | Covered | Partial | Uncovered |
| --- | --- | --- | --- | --- | --- | --- |
| **H1** | Access and the shell | 16 | 24 | 5 | 0 | 11 |
| **H2** | Working the pipeline | 38 | 61 | 10 | 9 | 19 |
| **H3** | Calendar and notifications | 11 | 15 | 1 | 1 | 9 |
| **H4** | Resale and team coordination | 12 | 16 | 0 | 0 | 12 |
| **H5** | Labels, knowledge and tools | 7 | 11 | 0 | 1 | 6 |
| **H6** | Management views and reporting | 14 | 23 | 1 | 0 | 13 |
| **H7** | Lead intake and distribution | 6 | 10 | 0 | 0 | 6 |
| **H8** | People and attendance | 8 | 13 | 0 | 0 | 8 |

## H1 · Access and the shell

Signing in, roles, language, and the frame every screen sits in. 16 sub-features, 24 requirements.

| Sub-feature | Code | Roles | What it does and what done looks like | Test case | Test file | Coverage |
| --- | --- | --- | --- | --- | --- | --- |
| Sign in with username and password | `A-AUTH-01` | S, T, H, O | Username (no email) plus password signs the user in and lands them on their own home screen. Done = the login card is gone and the rail of their role is on screen. | 00-smoke (login page), 01-auth (sign-in) | `tests/00-smoke.spec.ts`, `tests/01-auth.spec.ts` | covered |
| Reject wrong credentials | `A-AUTH-02` | S, T, H, O | A wrong username or password shows an Arabic error on the login card and keeps the user on it. Done = error text appears, no session is created. | 00-smoke | `tests/00-smoke.spec.ts` | covered |
| Sign out from the avatar menu | `A-AUTH-03` | S, T, H, O | The avatar menu holds «خروج»; it ends the session and returns to the login card. Done = login card visible, seller and owner screens empty. | 01-auth | `tests/01-auth.spec.ts` | covered |
| Sign-out clears the device | `A-AUTH-04` | S, T, H, O | Sign-out wipes cached screens, drafts, ROI values and the saved tab for that user, keeping only build, language and theme. Done = nothing of the previous user comes back after a reload. | 01-auth | `tests/01-auth.spec.ts` | covered |
| Block a disabled account | `A-AUTH-05` | S, T, H, O | An account whose profile is inactive is signed out at boot with «الحساب ده مش مفعّل». Done = no screen loads and the message names the owner as the way back. | none | none | uncovered |
| Role decides the screens and the landing tab | `A-AUTH-06` | S, T, H, O | role_code (seller, team_lead, head_of_sales, owner) selects the rail, the tabs and the landing screen. Done = each role sees exactly its own tab set and nothing else. | none | none | uncovered |
| Session survives a reload | `A-AUTH-07` | S, T, H, O | A stored session re-boots straight into the app without asking again. Done = reload lands on the same screen, and a boot failure falls back to the login card after two retries. | none | none | uncovered |
| Header search | `A-SHELL-01` | S, T, H, O | The header search (⌘K) finds a lead by name, phone or project and opens it. Done = results drop down after 2 characters and a result opens the lead on the right tab. | none | none | uncovered |
| My account | `A-SHELL-02` | S, T, H, O | «حسابي» edits the user's phone and email (not name or role) and saves them. Done = a valid save closes the card with «اتحفظ»; a duplicate phone or email is refused by name. | none | none | uncovered |
| Light and dark theme | `A-SHELL-03` | S, T, H, O | The theme switch in «حسابي» sets light or dark and remembers it on the device. Done = the choice survives a reload and applies before first paint. | none | none | uncovered |
| Language switch AR / EN * | `A-SHELL-04` | S, T, H, O | One switch in the header (and on the login card) flips the whole app between Arabic RTL and English LTR through a text dictionary. Done = dir and lang change, the button reads AR/EN, and the choice sticks. | 08-language (all five screen groups, both directions) | `tests/08-language.spec.ts` | covered |
| Language coverage outside the seller screens * | `A-SHELL-05` | T, H, O | The same dictionary has to cover the management screens: overview, KPI, data, labels, import, users, distribution, attendance, resale, requests, broadcasts, knowledge. Done = EN leaves no Arabic and AR leaves no English on those screens. | none | none | uncovered |
| Install as a home-screen app | `A-SHELL-06` | S, T, H, O | The notifications screen offers «ثبّت البرنامج على الشاشة الرئيسية» with the install prompt on supported browsers. Done = installing adds the icon and the app opens standalone. | none | none | uncovered |
| Update to a new build by itself | `A-SHELL-07` | S, T, H, O | A build mismatch or a new service worker reloads the page once onto the current build. Done = an open tab picks up the new build without the user clearing anything. | none | none | uncovered |
| Screen crash recovery | `A-SHELL-08` | S, T, H, O | A screen that throws shows «الشاشة دي وقعت، رجّعناك للباتش» and returns to the pipeline instead of killing the app. Done = one broken screen does not take the session down. | none | none | uncovered |
| Drafts never lose typed work | `A-SHELL-09` | S, T, H, O | Text typed in a field or a lead note is kept per user and per lead, and comes back when the screen is reopened. Done = leaving a half-typed note and returning shows the same text. | none | none | uncovered |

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
| `A-SHELL-01.R1` | `A-SHELL-01` Header search | Search leads across the app as the user types, starting at 2 characters. | Typing part of a lead name lists that lead with its phone. |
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
| `A-SHELL-09.R1` | `A-SHELL-09` Drafts never lose typed work | Store a draft per user, screen and field as it is typed, and restore it on redraw. | A note typed on one lead is still there after opening another lead and coming back. |

## H2 · Working the pipeline

Drawing a batch, calling a lead, recording a result, following it up. 38 sub-features, 61 requirements.

| Sub-feature | Code | Roles | What it does and what done looks like | Test case | Test file | Coverage |
| --- | --- | --- | --- | --- | --- | --- |
| Pull a batch * | `S-PIPE-01` | S | «اسحب سحبة» calls pull_batch and puts a small set of leads in the seller's batch. Done = rows appear and the toast «تمام، السحبة نزلت». | 03-batch (only with E2E_ALLOW_PULL=1) | `tests/03-batch.spec.ts` | partial |
| Open batch header and close button | `S-PIPE-02` | S | The batch tab names the open batch with its lead count and offers «اقفل السحبة». Done = the count matches the rows and the button is there while a batch is open. | 03-batch | `tests/03-batch.spec.ts` | covered |
| Close a batch | `S-PIPE-03` | S | Closing asks for confirmation and returns the unqualified leads to the pool. Done = «السحبة اتقفلت» and the tab returns to its empty state. | none | none | uncovered |
| Own leads outside a batch stay visible * | `S-PIPE-04` | S | A lead the seller owns but which is not in an open batch (added by hand, or left from a closed batch) still appears in the batch tab. Done = no owned lead is invisible. | 03-batch (added client appears) | `tests/03-batch.spec.ts` | partial |
| Lead row anatomy | `S-PIPE-05` | S | Each row shows name, phone, a status chip, a DND chip, its labels and a CIL chip when the project needs one. Done = the row tells the seller what state the lead is in before opening it. | 04-dnc (DND chip) | `tests/04-dnc.spec.ts` | partial |
| Tick «رد» and «مردش» on a row | `S-PIPE-06` | S | «رد» opens the lead panel; «مردش» records a no-answer attempt with an 8-second undo that voids the attempt. Done = the call history and the KPI count exactly the calls that happened. | none | none | uncovered |
| Search inside a lead list | `S-PIPE-07` | S | The list search filters rows by name, phone or project and shows a match count. Done = typing narrows the rows with no server call. | none | none | uncovered |
| Filter a lead list by label | `S-PIPE-08` | S | A label picker above the list narrows it to leads carrying that label. Done = only labelled leads remain and the picker shows the chosen label. | none | none | uncovered |
| Campaign leads tab | `S-PIPE-09` | S | The «كامبين ليدز» tab lists the seller's leads that carry a campaign label, with the campaign name. Done = a lead labelled to a campaign shows up with no batch open. | none | none | uncovered |
| Future interest tab * | `S-PIPE-10` | S | «اهتمام مستقبلي» holds the leads the seller marked as future interest, with an editable note. Done = the tab opens without errors and the note saves per lead. | 05-tabs | `tests/05-tabs.spec.ts` | partial |
| Follow-up tab * | `S-PIPE-11` | S | «الفولو اب» lists the seller's interested leads ordered by the next call time, with the roleplay box. Done = every lead with a callback time is there, soonest first. | 05-tabs | `tests/05-tabs.spec.ts` | partial |
| Meeting tab | `S-PIPE-12` | S | «الميتنج» lists the seller's leads whose result is «الالتزام بالميتنج», ordered by meeting time. Done = a lead saved as a meeting is here, soonest meeting first. | 05-tabs | `tests/05-tabs.spec.ts` | partial |
| Held-meetings tab | `S-PIPE-13` | S | «ميتنج تم» lists the meetings the seller has marked as held, newest first, with the meeting details. Done = ticking «الميتنج تم» moves the lead here. | none | none | uncovered |
| Add a client from the pipeline | `S-PIPE-14` | S, T, H, O | «+ إضافة عميل» opens the same add form from any pipeline tab; a new lead lands in the list straight away. Done = the lead is in the list, opens, and takes a result with no reload; a duplicate phone is reported. | 03-batch | `tests/03-batch.spec.ts` | covered |
| Where a lead goes after a result **(new)** | `S-PIPE-15` | S | A result decides whether the lead stays in the seller's own pool or goes back to the general pool: follow-up, meeting and future interest keep it with the seller, and every other result releases it. | none | none | uncovered |
| Batch size is fixed at 10, and only the head of sales changes it **(new)** | `S-PIPE-16` | S, T, H | A pull hands the seller 10 leads. A seller or a team lead cannot change that number; the head of sales is the one who can. | none | none | uncovered |
| A batch closes only when every lead has a result **(new)** | `S-PIPE-17` | S | Closing is blocked while any lead in the batch is still without a result, and the seller is told which leads are left. | none | none | uncovered |
| A no-answer lead goes back to the pool **(new)** | `S-PIPE-18` | S | A lead marked «مردش» returns to the general pool as a new lead, and any seller can pull it again. | none | none | uncovered |
| How many times a lead was pulled **(new)** | `S-PIPE-19` | S, T, H, O | Every pull of a lead is counted, and the count shows as a column wherever leads are listed, so a lead that keeps coming back is visible. | none | none | uncovered |
| Open and collapse the lead panel | `S-LEAD-01` | S | Clicking a lead name opens its panel under the row; only one is open at a time. Done = the panel shows the lead's stored result and fields, and clicking the name again closes it. | 02-results (opened by every case) | `tests/02-results.spec.ts` | covered |
| Result: جديد | `S-LEAD-02` | S | The default result; the panel shows only the note and save. Done = picking «جديد» hides every rich box and keeps the note. | 02-results | `tests/02-results.spec.ts` | covered |
| Result: مش مهتم * | `S-LEAD-03` | S | A refusal; note only, and saving it blocks the number (DND) automatically. Done = the field set is note-only and the lead ends up on the DND list. | 02-results (field set) | `tests/02-results.spec.ts` | partial |
| Result: مهتم ومتابعة (follow-up) | `S-LEAD-04` | S | An interested lead: budget, payment, interest type, area, CIL and the next-call time, which is required. Done = saving without a call time is refused. | 02-results | `tests/02-results.spec.ts` | covered |
| Result: الالتزام بالميتنج | `S-LEAD-05` | S | A committed meeting: the same rich fields plus the meeting time, which is required, and the meeting details box. Done = saving without a time is refused and the meeting lands on the calendar. | 02-results | `tests/02-results.spec.ts` | covered |
| Result: اهتمام مستقبلي | `S-LEAD-06` | S | A lead for later; note only, and the lead stays with the seller in the future-interest tab. Done = the field set is note-only and the lead moves to that tab. | 02-results | `tests/02-results.spec.ts` | covered |
| Result: ريسيل * | `S-LEAD-07` | S, T, H, O | The lead has a unit to sell: the resale box opens and the unit form is offered. Done = the field set is note plus the unit button, and saving opens the resale form. | 02-results (field set) | `tests/02-results.spec.ts` | partial |
| Result: رقم غلط | `S-LEAD-08` | S | A wrong number; note only. Done = the field set is note-only and the attempt is recorded. | 02-results | `tests/02-results.spec.ts` | covered |
| Result: بروكر * | `S-LEAD-09` | S | The lead is a broker; note only, and saving blocks the number like a refusal. Done = the option exists in the picker and behaves like مش مهتم. | none | none | uncovered |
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
| `S-PIPE-02.R1` | `S-PIPE-02` Open batch header and close button | Show the open batch's lead count and the close button whenever a batch is open. | The header reads «سحبة N ليد» and «اقفل السحبة» is visible. |
| `S-PIPE-03.R1` | `S-PIPE-03` Close a batch | Confirm before closing, then close through close_batch and clear the local batch. | After closing, the tab shows the empty state and the next pull is possible. |
| `S-PIPE-03.R2` | `S-PIPE-03` Close a batch | Leave leads that reached a result with the seller. | A lead with a saved result is still reachable in its tab after the batch closes. |
| `S-PIPE-04.R1` | `S-PIPE-04` Own leads outside a batch stay visible | Union the open batch's leads with every lead owned by the seller, newest first, capped at 300. | A lead added by hand shows in the batch tab with no open batch. |
| `S-PIPE-05.R1` | `S-PIPE-05` Lead row anatomy | Show the DND chip on a blocked lead and the status chip otherwise. | A lead with DND ticked shows the chip with its reason in the row. |
| `S-PIPE-05.R2` | `S-PIPE-05` Lead row anatomy | Show the CIL chip in a different state before and after the CIL is sent. | A lead that needs CIL shows the chip unmarked, then marked once sent. |
| `S-PIPE-06.R1` | `S-PIPE-06` Tick «رد» and «مردش» on a row | Ticking «مردش» record a no_answer attempt and untick it if the undo is used within 8 seconds. | After undo the attempt is voided, attempt_count is back where it was, and the row is unticked. |
| `S-PIPE-06.R2` | `S-PIPE-06` Tick «رد» and «مردش» on a row | Refuse a second «مردش» on a lead that already has one recorded. | The second tick is reverted with «مردش متسجل على العميل ده خلاص». |
| `S-PIPE-06.R3` | `S-PIPE-06` Tick «رد» and «مردش» on a row | Keep the undo to the caller's own attempt within two minutes. | A call on another seller's attempt is refused and an old one is refused. |
| `S-PIPE-07.R1` | `S-PIPE-07` Search inside a lead list | Filter the visible rows on name, phone and project, case- and space-insensitive. | Typing a phone fragment leaves only rows carrying it, and the count matches. |
| `S-PIPE-08.R1` | `S-PIPE-08` Filter a lead list by label | Show the label picker only when the list has labels, and filter to the chosen one. | Picking a label leaves only its leads; «كل الليبلز» restores all rows. |
| `S-PIPE-09.R1` | `S-PIPE-09` Campaign leads tab | List the seller's leads that carry any campaign-kind label, showing which campaign. | A lead labelled to a campaign appears in the tab without an open batch. |
| `S-PIPE-10.R1` | `S-PIPE-10` Future interest tab | Open the tab without an error card and list only the seller's future-interest leads. | The tab shows its empty state or its rows, never an error. |
| `S-PIPE-10.R2` | `S-PIPE-10` Future interest tab | Save a note on a future-interest lead and keep it after a reload. | The note typed in the row is there when the tab is reopened. |
| `S-PIPE-11.R1` | `S-PIPE-11` Follow-up tab | List the seller's leads whose result is interested, ordered by callback time. | A lead saved as interested with a callback appears in the tab in time order. |
| `S-PIPE-11.R2` | `S-PIPE-11` Follow-up tab | Open without an error card when the seller has no follow-ups. | An empty account shows the empty message, not an error. |
| `S-PIPE-12.R1` | `S-PIPE-12` Meeting tab | List only the seller's meeting-committed leads, ordered by the meeting time, unknown times last. | A meeting lead appears once, in time order. |
| `S-PIPE-13.R1` | `S-PIPE-13` Held-meetings tab | List the seller's meetings with held = true, newest first, one row per lead. | A meeting marked held shows in the tab with its details and result. |
| `S-PIPE-14.R1` | `S-PIPE-14` Add a client from the pipeline | Create a lead from the popup with name and phone required, and put it in the list at once. | The new lead's row is visible without a reload and its panel opens. |
| `S-PIPE-14.R2` | `S-PIPE-14` Add a client from the pipeline | Refuse a phone that already exists and say «موجود بالفعل». | Re-adding the same phone keeps the popup open with that message and creates nothing. |
| `S-PIPE-15.R1` | `S-PIPE-15` Where a lead goes after a result | Keep the lead with the seller when the saved result is follow-up (interested), meeting commitment (meeting_set) or future interest (future_potential). | After saving one of those three, the lead is still in the seller's own tabs and is not in the general pool. |
| `S-PIPE-15.R2` | `S-PIPE-15` Where a lead goes after a result | Release the lead to the general pool when the saved result is any other one. | After saving جديد, رقم غلط, مش مهتم, بروكر or ريسيل, the lead is no longer the seller's and can be pulled by someone else. |
| `S-PIPE-16.R1` | `S-PIPE-16` Batch size is fixed at 10, and only the head of sales changes it | Give a seller exactly 10 leads per pull, and give a seller or a team lead no screen or call that changes the size. | A pull opens a batch of 10, and a request to change the size from a seller or a team lead is refused. |
| `S-PIPE-16.R2` | `S-PIPE-16` Batch size is fixed at 10, and only the head of sales changes it | Let the head of sales change the batch size, and use the new number for every pull after it. | After the head of sales sets the size to 8, the next pull opens a batch of 8, and a team lead still cannot change it. |
| `S-PIPE-17.R1` | `S-PIPE-17` A batch closes only when every lead has a result | Refuse to close a batch that still holds a lead with no result, and name the leads still open. | With one lead left on جديد the close is refused and the message points at that lead; once it has a result the close goes through. |
| `S-PIPE-18.R1` | `S-PIPE-18` A no-answer lead goes back to the pool | Return a no-answer lead to the general pool with its result back at جديد and no owner. | After «مردش» the lead is unassigned and its result reads جديد. |
| `S-PIPE-18.R2` | `S-PIPE-18` A no-answer lead goes back to the pool | Let any seller pull a lead that was returned after a no-answer, not only the seller who had it. | A returned lead can land in another seller's next batch. |
| `S-PIPE-19.R1` | `S-PIPE-19` How many times a lead was pulled | Record a pull count per lead and add one every time the lead is drawn into a batch. | A lead pulled twice shows 2, and a lead never pulled shows 0. |
| `S-PIPE-19.R2` | `S-PIPE-19` How many times a lead was pulled | Show the pull count as a column in every list of leads: the batch, campaign, future interest, follow-up, meeting and held-meeting tabs, the data table and the CSV export. | The same lead shows the same number in each of those lists. |
| `S-LEAD-01.R1` | `S-LEAD-01` Open and collapse the lead panel | Open one panel at a time and paint the boxes for the lead's stored result. | Opening a second lead closes the first and shows the second's own fields. |
| `S-LEAD-02.R1` | `S-LEAD-02` Result: جديد | Show only the note box and the DND tick for «جديد». | Budget, payment, type, area, CIL, callback and meeting boxes are hidden. |
| `S-LEAD-03.R1` | `S-LEAD-03` Result: مش مهتم | Show the note box only, and set is_dnc with the status name as the reason on save. | After saving, the row carries the DND chip and the lead is excluded from pulls. |
| `S-LEAD-04.R1` | `S-LEAD-04` Result: مهتم ومتابعة (follow-up) | Show budget, payment, type, area, CIL, note and the next-call time for this result. | Exactly those boxes are visible and no meeting or resale box is. |
| `S-LEAD-04.R2` | `S-LEAD-04` Result: مهتم ومتابعة (follow-up) | Refuse the save when the next-call time is empty. | «حدد معاد المكالمة الجاية الأول» shows and nothing is written. |
| `S-LEAD-05.R1` | `S-LEAD-05` Result: الالتزام بالميتنج | Require the meeting time and create the meeting row in the same save. | The meeting shows on the calendar at that time and the lead is in the meeting tab. |
| `S-LEAD-05.R2` | `S-LEAD-05` Result: الالتزام بالميتنج | Keep the meeting details box visible for a held meeting. | After «الميتنج تم» the box stays and its fields become editable. |
| `S-LEAD-06.R1` | `S-LEAD-06` Result: اهتمام مستقبلي | Show the note box only and keep the lead reachable with no open batch. | The lead appears in «اهتمام مستقبلي» after saving. |
| `S-LEAD-07.R1` | `S-LEAD-07` Result: ريسيل | Show the «حط وحدة جديدة» button for this result and open the unit form after saving. | Saving with this result opens the resale form with the lead attached. |
| `S-LEAD-08.R1` | `S-LEAD-08` Result: رقم غلط | Show the note box only for «رقم غلط». | No rich box, callback or meeting box is visible. |
| `S-LEAD-09.R1` | `S-LEAD-09` Result: بروكر | Offer «بروكر» in the result picker and set DND with the status name as the reason on save. | A broker lead shows the DND chip and leaves the pool. |
| `S-LEAD-10.R1` | `S-LEAD-10` Save a result in one transaction | Write status, attempt and meeting atomically; a failure writes nothing. | A failed save leaves the panel open with an error and no half state. |
| `S-LEAD-10.R2` | `S-LEAD-10` Save a result in one transaction | Close the panel and toast «اتسجل» after a successful save. | The panel is gone and the row shows the new status. |
| `S-LEAD-11.R1` | `S-LEAD-11` Budget, payment and down-payment fields | Show the down-payment picker only for تقسيط, and its free-text box only for «أخرى». | Switching payment to cash hides and clears the down payment. |
| `S-LEAD-11.R2` | `S-LEAD-11` Budget, payment and down-payment fields | Store and repaint the chosen band, payment and down payment. | Reopening the lead shows the same values. |
| `S-LEAD-12.R1` | `S-LEAD-12` CIL question, mail text and proof | Record the yes/no answer per lead and keep it after a reload. | Reopening the lead shows the same answer selected. |
| `S-LEAD-12.R2` | `S-LEAD-12` CIL question, mail text and proof | On yes, offer the prefilled CIL mail, a photo and a sent button, and mark the row chip once sent. | After «CIL اتبعت» the row shows a marked CIL chip and the photo thumbnail opens. |
| `S-LEAD-13.R1` | `S-LEAD-13` Call history | List the lead's attempts newest first and exclude voided attempts from both list and count. | An undone «مردش» is absent from the list and from the count. |
| `S-LEAD-14.R1` | `S-LEAD-14` Do Not Call from the panel | Save the DND change immediately and revert the tick if the save fails. | Ticking shows «اتسجل: DND» and the row chip; unticking removes both. |
| `S-LEAD-14.R2` | `S-LEAD-14` Do Not Call from the panel | Keep the lead out of future pulls while it is blocked. | A blocked lead is never handed to a seller. |
| `S-LEAD-15.R1` | `S-LEAD-15` Call button | Open a tel: link with the lead's +20 number. | Pressing the button starts a call to that number on a phone. |
| `S-LEAD-15.R2` | `S-LEAD-15` Call button | Record the channel as call when the button is used. | The saved attempt carries channel = call. |
| `S-LEAD-16.R1` | `S-LEAD-16` WhatsApp button | Open wa.me for the lead's number in a new tab. | WhatsApp opens on that contact. |
| `S-LEAD-16.R2` | `S-LEAD-16` WhatsApp button | Record the channel as whatsapp when the button is used. | The saved attempt carries channel = whatsapp. |
| `S-LEAD-17.R1` | `S-LEAD-17` Meeting details | Keep the detail fields locked until «الميتنج تم» is ticked. | Before the tick the fields are hidden with the locked message; after it they open. |
| `S-LEAD-17.R2` | `S-LEAD-17` Meeting details | Save the details onto the meeting and show them in the calendar day list. | A saved feedback line appears in the day's event summary. |
| `S-LEAD-18.R1` | `S-LEAD-18` Roleplay on a follow-up | Save a developer roleplay per lead and author, and a shared one naming the other agent. | The other agent sees the shared roleplay under «رول بلاي مشترك معاك». |
| `S-LEAD-18.R2` | `S-LEAD-18` Roleplay on a follow-up | Let the author or a manager delete a roleplay, leaving the lead and the other roleplays untouched. | After delete the item is gone for both sides and the lead is unchanged. |
| `S-LEAD-19.R1` | `S-LEAD-19` Labels on a lead (managers only) | Let a boss add and remove labels on any visible lead and repaint its chips. | The new chips show on the row without a reload. |
| `S-LEAD-19.R2` | `S-LEAD-19` Labels on a lead (managers only) | Refuse label editing for a seller with «تعديل ليبلز الليد لصاحب الشركة والتيم ليدر بس». | A seller sees no add button and the refusal if forced. |

## H3 · Calendar and notifications

What is due and when, and how the app tells you about it. 11 sub-features, 15 requirements.

| Sub-feature | Code | Roles | What it does and what done looks like | Test case | Test file | Coverage |
| --- | --- | --- | --- | --- | --- | --- |
| Month calendar * | `S-CAL-01` | S, T, H, O | A month grid marks meetings and follow-ups per day, in Cairo time. Done = every scheduled meeting and callback lands on its own day with its dot. | 06-calendar | `tests/06-calendar.spec.ts` | partial |
| Week view | `S-CAL-02` | S, T, H, O | «أسبوعي» shows the same events as a week with today in view. Done = switching views keeps the events and scrolls to today. | none | none | uncovered |
| Open a lead from the calendar | `S-CAL-03` | S | Picking a day lists its events; tapping one opens the lead on its follow-up or meeting tab. Done = the lead panel is open on the right tab. | 06-calendar | `tests/06-calendar.spec.ts` | covered |
| Move between months and weeks | `S-CAL-04` | S, T, H, O | The arrows step back and forward a month or a week. Done = the header title and the events move with it. | none | none | uncovered |
| Calendar for a chosen seller | `S-CAL-05` | T, H, O | A boss sees the whole team, or one seller's events, from the seller picker. Done = choosing a seller narrows the grid to that person. | none | none | uncovered |
| Meeting summary in the day list | `S-CAL-06` | S, T, H, O | Each meeting in a day shows its approach, developer, project, place, direct sales name and feedback, and whether it is held. Done = a saved detail line reads in the day list. | none | none | uncovered |
| Notifications list and badge | `S-NOTIF-01` | S, T, H, O | The bell holds the user's notifications with an unread badge; tapping one opens the screen it belongs to. Done = the badge matches the unread count and each item routes correctly. | none | none | uncovered |
| Mark all read | `S-NOTIF-02` | S, T, H, O | «علّم الكل مقروء» clears the badge. Done = every item is read and the badge disappears. | none | none | uncovered |
| Per-event notification settings | `S-NOTIF-03` | S, T, H, O | Each event the role can receive has an in-app (always) and a phone switch, saved per user. Done = a switch off stops that event and survives a reload. | none | none | uncovered |
| Turn on phone notifications | `S-NOTIF-04` | S, T, H, O | «فعّل إشعارات الموبايل» asks the browser for permission, registers the push subscription and explains the home-screen requirement. Done = the device is subscribed and the state is reported honestly. | none | none | uncovered |
| Due reminders | `S-NOTIF-05` | S, T, H, O | A due callback or meeting pops a reminder with snooze, and can be snoozed or dismissed. Done = the reminder appears when its time comes and does not repeat once handled. | none | none | uncovered |

\* `S-CAL-01`: The case proves the grid and one day's list; the dot counts and the range are untested.


**Requirements**

| Req | Sub-feature | Must do | Acceptance condition |
| --- | --- | --- | --- |
| `S-CAL-01.R1` | `S-CAL-01` Month calendar | Draw the month grid with a dot per event and a legend for meeting and follow-up. | The grid renders for the current month with today marked. |
| `S-CAL-01.R2` | `S-CAL-01` Month calendar | Load only the events inside the visible range. | Events from the next month do not appear in this one. |
| `S-CAL-02.R1` | `S-CAL-02` Week view | Switch between month and week without losing the selected day. | Both views show the same events for the same days. |
| `S-CAL-03.R1` | `S-CAL-03` Open a lead from the calendar | Open the lead behind a calendar event and land on the tab that owns it. | The panel opens and the follow or meeting tab is marked on. |
| `S-CAL-04.R1` | `S-CAL-04` Move between months and weeks | Step one month or one week per press, keeping the view. | The title changes and the grid reloads that range. |
| `S-CAL-05.R1` | `S-CAL-05` Calendar for a chosen seller | Show a team lead their team plus themselves and let an owner or head of sales pick any seller. | Picking a seller leaves only their events on the grid. |
| `S-CAL-06.R1` | `S-CAL-06` Meeting summary in the day list | Render the saved meeting details under the event with a held/not-held chip. | A meeting with feedback shows that line; an empty one shows no summary. |
| `S-NOTIF-01.R1` | `S-NOTIF-01` Notifications list and badge | List the user's notifications newest first with an unread count on the rail and the bell. | The badge number equals the unread items and clears as they are read. |
| `S-NOTIF-01.R2` | `S-NOTIF-01` Notifications list and badge | Route a notification to its screen: request, broadcast, calendar or the list. | Tapping a request notification opens the requests tab. |
| `S-NOTIF-02.R1` | `S-NOTIF-02` Mark all read | Mark every notification read and drop the badge. | After the press the badge is gone and no item is unread. |
| `S-NOTIF-03.R1` | `S-NOTIF-03` Per-event notification settings | Show only the events the role can receive, with defaults per role. | A seller sees 8 events, the owner sees the owner set. |
| `S-NOTIF-03.R2` | `S-NOTIF-03` Per-event notification settings | Save each switch immediately and revert it if the save fails. | A failed save shows an error and the switch returns to its old state. |
| `S-NOTIF-04.R1` | `S-NOTIF-04` Turn on phone notifications | Register a push subscription with the server key and save it for the user. | The screen reports the device is subscribed. |
| `S-NOTIF-04.R2` | `S-NOTIF-04` Turn on phone notifications | Explain the unsupported-browser, denied-permission and not-configured cases instead of failing silently. | Each case shows its own message. |
| `S-NOTIF-05.R1` | `S-NOTIF-05` Due reminders | Pop a reminder at the event time, once per event, with snooze and dismiss. | A snoozed reminder returns at the snooze time and a dismissed one does not. |

## H4 · Resale and team coordination

Units for sale, requests between people, messages to the team. 12 sub-features, 16 requirements.

| Sub-feature | Code | Roles | What it does and what done looks like | Test case | Test file | Coverage |
| --- | --- | --- | --- | --- | --- | --- |
| Resale units list and filter | `S-RESALE-01` | T, H, O | «ريسيل» lists every seller's units with status filters (available, reserved, sold, withdrawn). Done = each unit shows its code, price and status, and the filter narrows the list. | none | none | uncovered |
| Put a unit up for sale | `S-RESALE-02` | T, H, O | The unit form captures project, area, type, size, rooms, price, payment, down payment, finishing, rent, delivery date, owner name and phone, photos and notes. Done = the unit is saved with its code and photos. | none | none | uncovered |
| Unit card and interested clients | `S-RESALE-03` | S, T, H, O | Each card shows the unit, its numbers and the clients attached to it, and lets a seller attach a lead as interested. Done = the lead is listed on the unit and the owner is asked before the number is shared. | none | none | uncovered |
| Approve a unit contact request | `S-RESALE-04` | T, H, O | A seller whose unit was asked about approves or refuses the request. Done = the requester is told either way and the number is released only on approval. | none | none | uncovered |
| Change a unit's status | `S-RESALE-05` | T, H, O | The unit moves between available, reserved, sold and withdrawn. Done = the status chip changes and the filter finds it in its new state. | none | none | uncovered |
| Unit money fields | `S-RESALE-06` | T, H, O | Price, down payment, the minimum down payment, the remaining amount and the expected rent are shown on the card. Done = the remaining amount is derived, not typed. | none | none | uncovered |
| Requests screen | `S-REQ-01` | S, T, H, O | «الريكوستات» splits into my requests, waiting on me, and answered. Done = each list holds the right requests and an empty list says so. | none | none | uncovered |
| Approve or refuse a request | `S-REQ-02` | T, H, O | A pending request can be approved or refused by whoever must decide it. Done = the decision is recorded with who made it and the requester is notified. | none | none | uncovered |
| Requests badge and popup | `S-REQ-03` | S, T, H, O | Unread requests show a count on the rail and a popup on sign-in. Done = the count matches the pending items and the popup shows once. | none | none | uncovered |
| Send a broadcast | `S-BCAST-01` | T, H, O | A manager sends a message to the whole team or to picked people. Done = every recipient gets it once and the send is refused with no recipients. | none | none | uncovered |
| Broadcast history and read receipts | `S-BCAST-02` | T, H, O | The sent list shows each broadcast with who read it. Done = a recipient opening it marks it read for the sender. | none | none | uncovered |
| Broadcast badge | `S-BCAST-03` | S, T, H, O | An unread broadcast badges the broadcasts tab. Done = the badge clears once it is read. | none | none | uncovered |

**Requirements**

| Req | Sub-feature | Must do | Acceptance condition |
| --- | --- | --- | --- |
| `S-RESALE-01.R1` | `S-RESALE-01` Resale units list and filter | List the units with code, price, size, rooms, finishing and status, newest first. | The count in the header matches the rows. |
| `S-RESALE-01.R2` | `S-RESALE-01` Resale units list and filter | Filter by status without losing the count. | Choosing «متاح» shows only available units. |
| `S-RESALE-02.R1` | `S-RESALE-02` Put a unit up for sale | Save a unit with its required fields and give it the next code (RS-000n). | The new unit appears at the top of the list with its code. |
| `S-RESALE-02.R2` | `S-RESALE-02` Put a unit up for sale | Store the unit's photos and show them on its card. | Uploaded photos appear on the card in the order added. |
| `S-RESALE-03.R1` | `S-RESALE-03` Unit card and interested clients | Attach a lead to a unit and count it on the card. | The card's client count goes up and the lead is listed. |
| `S-RESALE-03.R2` | `S-RESALE-03` Unit card and interested clients | Ask the unit's seller for approval before showing the owner's number. | A pending request is created and the number stays hidden until it is approved. |
| `S-RESALE-04.R1` | `S-RESALE-04` Approve a unit contact request | Approve or refuse a pending request and notify the requester. | The request leaves «مستنية ردك» and the requester sees the answer. |
| `S-RESALE-05.R1` | `S-RESALE-05` Change a unit's status | Change a unit's status and keep it in the right filter. | A unit set to «متباع» no longer appears under «متاح». |
| `S-RESALE-06.R1` | `S-RESALE-06` Unit money fields | Derive the remaining amount from price and down payment and show it in the card. | Changing the price changes the remaining amount with no manual edit. |
| `S-REQ-01.R1` | `S-REQ-01` Requests screen | Show three lists with their counts and an honest empty state for each. | A user with no requests sees three empty messages. |
| `S-REQ-02.R1` | `S-REQ-02` Approve or refuse a request | Record the decision with its author and time, and hide the buttons afterwards. | An answered request shows who answered and no longer offers the buttons. |
| `S-REQ-03.R1` | `S-REQ-03` Requests badge and popup | Badge the requests tab with the pending count and show the popup once per session. | The badge equals the pending requests; the popup does not repeat after dismissal. |
| `S-BCAST-01.R1` | `S-BCAST-01` Send a broadcast | Send to the whole team or to the picked people, refusing an empty message or empty pick. | «اكتب الرسالة الأول» and «اختار حد على الأقل» show instead of sending. |
| `S-BCAST-01.R2` | `S-BCAST-01` Send a broadcast | Record one recipient row per person for read tracking. | Each recipient sees it once and the sender's list counts them. |
| `S-BCAST-02.R1` | `S-BCAST-02` Broadcast history and read receipts | Show the sender each broadcast and which recipients have read it. | A recipient who opens the message appears as read. |
| `S-BCAST-03.R1` | `S-BCAST-03` Broadcast badge | Badge the broadcasts tab with the unread count for this user. | Reading the broadcast removes the badge. |

## H5 · Labels, knowledge and tools

Tagging leads, the project reference, the ROI calculator. 7 sub-features, 11 requirements.

| Sub-feature | Code | Roles | What it does and what done looks like | Test case | Test file | Coverage |
| --- | --- | --- | --- | --- | --- | --- |
| ROI calculator * | `S-TOOLS-01` | S, T, H, O | The ROI tool projects a paid amount over N years with a growth rate, per-year rates and cumulative ROI, kept per user. Done = the table, totals and rates match the stated formula and survive a reload. | 08-language (screen text only) | `tests/08-language.spec.ts` | partial |
| Knowledge map | `S-KNOW-01` | S, T, H, O | «معرفة» opens a map of areas and projects with pins, plus a list to jump from. Done = every area and project pin is on the map and a pin or a name selects it. | none | none | uncovered |
| Knowledge sections | `S-KNOW-02` | S, T, H, O | The tabs hold residential projects (coastal, first home, east, west), commercial projects and developers. Done = each section opens its own list without an error. | none | none | uncovered |
| Add a map point (managers) | `S-KNOW-03` | T, H, O | A manager adds a point with a name, coordinates and radius on the knowledge map. Done = the point is saved and visible to everyone. | none | none | uncovered |
| Label management | `S-LABEL-01` | T, H, O | «إدارة الليبلز» lists labels with their kind (list, campaign, project) and lets a manager create, rename and delete one. Done = the label exists for everyone and a delete removes it from leads. | none | none | uncovered |
| Assign labels from the labels screen | `S-LABEL-02` | T, H, O | From the labels screen a manager applies or removes a label on leads. Done = the lead chips update and the counts move. | none | none | uncovered |
| Label distribution to sellers | `S-LABEL-03` | T, H, O | A label can be shared between sellers by percentage, and a lead under it is routed by those shares. Done = routing follows the shares and the remainder goes to the last seller. | none | none | uncovered |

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
| `S-LABEL-02.R1` | `S-LABEL-02` Assign labels from the labels screen | Add and remove a label on chosen leads and repaint their chips. | The label's count changes by the number of leads changed. |
| `S-LABEL-03.R1` | `S-LABEL-03` Label distribution to sellers | Save a share per seller for a label and route new leads by those shares. | With 60/40, ten leads split six and four. |
| `S-LABEL-03.R2` | `S-LABEL-03` Label distribution to sellers | Refuse shares that do not add up, or renormalise them explicitly. | A 100% total is required and the screen says so. |

## H6 · Management views and reporting

The pipeline, the numbers and the data table for managers. 14 sub-features, 23 requirements.

| Sub-feature | Code | Roles | What it does and what done looks like | Test case | Test file | Coverage |
| --- | --- | --- | --- | --- | --- | --- |
| Batch screen for managers | `O-PIPE-01` | T, H, O | The pipeline tab for a manager shows every seller's open and closed batches with size and progress. Done = a batch's pulled and closed counts match its leads. | none | none | uncovered |
| Follow-up screen for managers | `O-PIPE-02` | T, H, O | Every interested lead in scope with its callback time, marked late when the time has passed. Done = a late callback is visibly late and the seller is named. | none | none | uncovered |
| Meeting screen for managers | `O-PIPE-03` | T, H, O | Every committed meeting in scope with its time, seller and held state. Done = upcoming meetings sort first and a held one is marked. | none | none | uncovered |
| Held-meetings screen for managers | `O-PIPE-04` | T, H, O | The meetings that were held, in scope, with their details and results. Done = a meeting marked held by a seller shows here for their manager. | none | none | uncovered |
| Campaign screen for managers | `O-PIPE-05` | T, H, O | A manager picks a campaign, sees its leads and sellers, uploads a new campaign list and turns on automatic routing. Done = uploaded leads land under the campaign and are routed by its sellers. | none | none | uncovered |
| Future-interest screen for managers | `O-PIPE-06` | T, H, O | Future-interest leads in scope with an editable date, status and note. Done = a manager can move one back into play and the seller sees it. | none | none | uncovered |
| Overview screen | `O-OVER-01` | O | The owner's landing screen shows the pool size, this week's calls, qualified leads and meetings, plus the newest leads. Done = the numbers match the data screen for the same week. | none | none | uncovered |
| KPI range and seller filter | `O-KPI-01` | H, O | Today, 7 days, 30 days or a custom date range, all sellers or one, with totals across the top. Done = the totals and the per-seller rows come from the same range. | none | none | uncovered |
| Per-seller KPI table | `O-KPI-02` | H, O | A row per seller with batches, leads, answered calls with a quality bar, follow-ups and meetings, plus a total row. Done = the bar separates answered calls that went somewhere from those that did not. | none | none | uncovered |
| Data table with database filters | `O-DATA-01` | H, O | The data screen queries the database, not the loaded screen, with filters for seller, status, project, budget, payment, DND, touched, text, dates and labels. Done = the result count and rows follow the filters. | none | none | uncovered |
| Saved filters | `O-DATA-02` | H, O | A filter set can be saved under a name and applied again, and cleared. Done = applying a saved set restores every part of it. | none | none | uncovered |
| Columns, sorting and paging | `O-DATA-03` | H, O | The table sorts by column, pages 50 rows at a time and shows only the chosen columns. Done = the sort arrow, page buttons and column choices agree with the rows shown. | none | none | uncovered |
| CSV export | `O-DATA-04` | H, O | «تصدير CSV» downloads the filtered leads as a UTF-8 CSV with a BOM and Arabic headers, safe against formula injection. Done = Excel opens it with Arabic headers and no cell runs as a formula. | 07-csv | `tests/07-csv.spec.ts` | covered |
| Label a lead from the data table | `O-DATA-05` | H, O | A «+ ليبل» control on a data row adds a label to that lead. Done = the label chip shows on the row and the count moves. | none | none | uncovered |

**Requirements**

| Req | Sub-feature | Must do | Acceptance condition |
| --- | --- | --- | --- |
| `O-PIPE-01.R1` | `O-PIPE-01` Batch screen for managers | List the batches in scope (team for a team lead, company for head of sales and owner) with size and state. | A new pull appears with its size and its seller. |
| `O-PIPE-02.R1` | `O-PIPE-02` Follow-up screen for managers | List interested leads in scope with callback time, seller and a late flag. | A callback in the past shows as late. |
| `O-PIPE-03.R1` | `O-PIPE-03` Meeting screen for managers | List meetings in scope with time, seller and held state. | A held meeting is marked and a past unheld one shows as late. |
| `O-PIPE-04.R1` | `O-PIPE-04` Held-meetings screen for managers | List held meetings in scope newest first with the seller and details. | A newly held meeting appears at the top for the manager. |
| `O-PIPE-05.R1` | `O-PIPE-05` Campaign screen for managers | Upload or paste a campaign list into a new or existing campaign label, dropping duplicates and blocked numbers. | A pasted list creates leads under that campaign and reports what was dropped. |
| `O-PIPE-05.R2` | `O-PIPE-05` Campaign screen for managers | Turn automatic routing on for a campaign and route new leads to its sellers. | With auto on, a new campaign lead is assigned to a seller without a manual step. |
| `O-PIPE-06.R1` | `O-PIPE-06` Future-interest screen for managers | List future-interest leads in scope and let a manager change their status, date and note. | A lead moved to interested appears in the seller's follow-up tab. |
| `O-OVER-01.R1` | `O-OVER-01` Overview screen | Show pool count, weekly attempts, qualified count and weekly meetings. | The pool count equals the unassigned, non-blocked leads. |
| `O-OVER-01.R2` | `O-OVER-01` Overview screen | List the five newest leads with a way into the data screen. | The list matches the newest leads by entry time. |
| `O-KPI-01.R1` | `O-KPI-01` KPI range and seller filter | Filter by today, 7 days, 30 days or a custom from/to range, inclusive of both days. | A one-day range counts only that day's batches and calls. |
| `O-KPI-01.R2` | `O-KPI-01` KPI range and seller filter | Count a lead once even when it was pulled more than once. | Two batches holding the same lead add one to the lead total, not two. |
| `O-KPI-02.R1` | `O-KPI-02` Per-seller KPI table | Show batches, distinct leads, answered, follow-ups and meetings per seller and in total. | The total row equals the sum of the rows. |
| `O-KPI-02.R2` | `O-KPI-02` Per-seller KPI table | Leave voided attempts out of every count. | An undone «مردش» does not raise the answered or calls figure. |
| `O-DATA-01.R1` | `O-DATA-01` Data table with database filters | Apply every visible filter in the query and report the true result count. | A seller filter leaves only that seller's leads and the count agrees. |
| `O-DATA-01.R2` | `O-DATA-01` Data table with database filters | Combine filters rather than replacing one with another. | Seller plus DND shows only that seller's blocked leads. |
| `O-DATA-02.R1` | `O-DATA-02` Saved filters | Save the current filter set with a name and reapply it exactly. | Applying a saved set restores the same rows as when it was saved. |
| `O-DATA-02.R2` | `O-DATA-02` Saved filters | Clear all filters in one press. | «مسح الفلاتر» returns the unfiltered table. |
| `O-DATA-03.R1` | `O-DATA-03` Columns, sorting and paging | Sort by any sortable column in both directions and page without losing the sort. | Sorting by last call then paging keeps the order. |
| `O-DATA-03.R2` | `O-DATA-03` Columns, sorting and paging | Remember the chosen columns per user. | A reload keeps the column set. |
| `O-DATA-04.R1` | `O-DATA-04` CSV export | Export the current filter as crm-leads-YYYY-MM-DD.csv with a UTF-8 BOM and the Arabic header row. | The file starts with EF BB BF and the header contains «العميل» and «التليفون». |
| `O-DATA-04.R2` | `O-DATA-04` CSV export | Neutralise any cell that starts with = + - @ or a tab, except plain numbers. | A name beginning with = is written so it cannot run as a formula. |
| `O-DATA-04.R3` | `O-DATA-04` CSV export | Leave voided attempts out of the exported counts. | The attempts column matches the panel's count. |
| `O-DATA-05.R1` | `O-DATA-05` Label a lead from the data table | Add a label to a lead from the data row and repaint the row. | The chosen label appears on the row without a reload. |

## H7 · Lead intake and distribution

Getting leads in and handing them to sellers. 6 sub-features, 10 requirements.

| Sub-feature | Code | Roles | What it does and what done looks like | Test case | Test file | Coverage |
| --- | --- | --- | --- | --- | --- | --- |
| Import list details | `O-IMPORT-01` | O | An import records the list name, vendor, price and what the data is (owners, buyers, tenants), plus the labels every imported lead gets. Done = the list is saved with its metadata and its leads carry the labels. | none | none | uncovered |
| Excel or CSV upload with column mapping | `O-IMPORT-02` | O | A sheet is read, its first row taken as headers, each column mapped to a lead field, and the sheet chosen when there are several. Done = the mapping preview matches the file and the import writes what was mapped. | none | none | uncovered |
| Paste rows and drop duplicates | `O-IMPORT-03` | O | Rows can be pasted instead of a file, and existing phones and suppressed numbers are dropped. Done = the report says how many were added and how many were skipped. | none | none | uncovered |
| Owner adds a client by hand | `O-IMPORT-04` | O | The owner's add form takes the lead's fields plus a seller and labels. Done = the lead is created with that owner and appears in that seller's pipeline. | none | none | uncovered |
| Pick leads to distribute | `O-DIST-01` | O | The distribution screen shows unassigned leads in buckets with counts and lets the owner pick them. Done = the selected count matches the ticks and the bucket tabs count correctly. | none | none | uncovered |
| Route to a seller or return to the pool | `O-DIST-02` | O | The picked leads go to a chosen seller, or back to the pool. Done = the lead leaves the unassigned list and lands on that seller. | none | none | uncovered |

**Requirements**

| Req | Sub-feature | Must do | Acceptance condition |
| --- | --- | --- | --- |
| `O-IMPORT-01.R1` | `O-IMPORT-01` Import list details | Save a list with name, vendor, optional price and kind, and attach the chosen labels to its leads. | Imported leads show the list's labels. |
| `O-IMPORT-01.R2` | `O-IMPORT-01` Import list details | Let a new label be created from the import form without leaving it. | A label created there is ticked and applied to this import. |
| `O-IMPORT-02.R1` | `O-IMPORT-02` Excel or CSV upload with column mapping | Read xlsx, xls and csv, offer the sheets, and map every column to a field or to Ignore. | A three-column sheet maps to name, phone and project and imports those only. |
| `O-IMPORT-02.R2` | `O-IMPORT-02` Excel or CSV upload with column mapping | Refuse an import with no phone column mapped. | «ظبط عمود الموبايل الأول» shows and nothing is written. |
| `O-IMPORT-03.R1` | `O-IMPORT-03` Paste rows and drop duplicates | Accept pasted lines with comma-separated fields and import them under the same rules. | A pasted row becomes a lead with its mapped fields. |
| `O-IMPORT-03.R2` | `O-IMPORT-03` Paste rows and drop duplicates | Skip phones already in the database or on the suppression list and report the counts. | Re-importing the same file adds nothing and says so. |
| `O-IMPORT-04.R1` | `O-IMPORT-04` Owner adds a client by hand | Create a lead with an assigned seller and labels from the owner form. | The lead shows in the chosen seller's pipeline immediately. |
| `O-DIST-01.R1` | `O-DIST-01` Pick leads to distribute | List unassigned leads in buckets with a count per bucket and select all or some. | The selected count equals the ticks; «اختار الكل» ticks the visible bucket. |
| `O-DIST-02.R1` | `O-DIST-02` Route to a seller or return to the pool | Assign the selected leads to the chosen seller in one action. | The seller sees them at their next load and the unassigned count drops. |
| `O-DIST-02.R2` | `O-DIST-02` Route to a seller or return to the pool | Return selected leads to the pool, clearing the owner and notifying the previous seller. | A returned lead shows as unassigned and the seller gets the «ليد اتسحب منك» notification. |

## H8 · People and attendance

Accounts, roles, the org chart and the working day. 8 sub-features, 13 requirements.

| Sub-feature | Code | Roles | What it does and what done looks like | Test case | Test file | Coverage |
| --- | --- | --- | --- | --- | --- | --- |
| Users list and new user | `O-USERS-01` | O | The users screen lists every account and creates one with name, username, password, email, phone, role and N+1 manager. Done = the new user can sign in with that username and password. | none | none | uncovered |
| Edit a user, disable, reset password, change phone | `O-USERS-02` | O | An account's name, role, manager, active flag, password and phone can be changed. Done = a disabled user is signed out at next boot and a new password works. | none | none | uncovered |
| Delete an account | `O-USERS-03` | O | The owner deletes another account (never their own or another owner). Done = the account can no longer sign in and its leads are not lost. | none | none | uncovered |
| Org chart | `O-USERS-04` | O | The org chart draws the reporting lines and lets the owner set an N+1 by dragging. Done = the chart redraws and the manager is saved. | none | none | uncovered |
| Attendance log | `O-ATT-01` | O | Attendance is listed by range or a single day, per seller or all, with check-in and check-out times and lateness. Done = the times are Cairo times and the lateness follows the work hours. | none | none | uncovered |
| Office locations (geofence) | `O-ATT-02` | O | Office points with a name, coordinates and radius can be added, edited, paused and deleted. Done = a punch is accepted only inside an active point's radius. | none | none | uncovered |
| Work hours | `O-ATT-03` | O | The working day's start and end set what counts as late or early. Done = changing them changes the lateness in the log. | none | none | uncovered |
| Punch in and out from the site | `S-ATT-01` | S, T, H | «تسجيل حضور» and «تسجيل انصراف» record the punch with the device location inside the office radius. Done = the button shows the state of the day and a second punch is refused. | none | none | uncovered |

**Requirements**

| Req | Sub-feature | Must do | Acceptance condition |
| --- | --- | --- | --- |
| `O-USERS-01.R1` | `O-USERS-01` Users list and new user | Create an account with a unique username, a password of at least 6 characters and a role. | The new user signs in and sees their role's screens. |
| `O-USERS-01.R2` | `O-USERS-01` Users list and new user | Refuse a username that already exists and say which one. | A duplicate username is refused with a clear message. |
| `O-USERS-02.R1` | `O-USERS-02` Edit a user, disable, reset password, change phone | Save name, role and N+1 manager, and keep a history of phone changes. | The user's role changes their screens at next sign-in. |
| `O-USERS-02.R2` | `O-USERS-02` Edit a user, disable, reset password, change phone | Set a new password and a new phone for a user, refusing one already in use. | The new password signs in; a taken phone is refused by name. |
| `O-USERS-03.R1` | `O-USERS-03` Delete an account | Delete a non-owner account other than the caller's own, and refuse those two cases. | A deleted user cannot sign in; the delete button is absent on the owner's own row. |
| `O-USERS-04.R1` | `O-USERS-04` Org chart | Draw every user under their manager and save a manager change made on the chart. | A dragged user appears under the new manager after a reload. |
| `O-ATT-01.R1` | `O-ATT-01` Attendance log | List check-in and check-out per user for a range or a day, in Cairo time, with lateness and early-leave minutes. | A 09:15 check-in against 09:00 work hours shows 15 minutes late. |
| `O-ATT-01.R2` | `O-ATT-01` Attendance log | Show the last movement per seller. | Each seller's latest punch appears in the last-movement list. |
| `O-ATT-02.R1` | `O-ATT-02` Office locations (geofence) | Create, edit, pause and delete an office point with its radius. | A paused point stops accepting punches. |
| `O-ATT-02.R2` | `O-ATT-02` Office locations (geofence) | Refuse a punch outside every active radius and say how far the user is. | A punch 2 km away is refused with the distance and the radius. |
| `O-ATT-03.R1` | `O-ATT-03` Work hours | Save the work start and end times and use them for lateness and early leave. | Moving the start to 10:00 makes a 09:15 check-in on time. |
| `S-ATT-01.R1` | `S-ATT-01` Punch in and out from the site | Record check-in then check-out once each per day, with the distance from the office. | The button reads «تسجيل حضور», then «تسجيل انصراف», then the time and disabled. |
| `S-ATT-01.R2` | `S-ATT-01` Punch in and out from the site | Refuse a second check-in, a check-out without a check-in, and a punch with no location. | Each case shows its own message and writes nothing. |

