# Change note: the consolidation pass, 30 December 2026

**What this pass did.** It turned the 275-requirement set into one document where every rule has one home. Nothing was added: every requirement, result, screen and number here was already in the old `requirements.json`, in `FEATURES.md`, or in your review list. He then decided all four questions (Q1, Q2, Q3, Q4) and both files record those decisions with what changed because of each.

**Numbers.** 275 requirements became **257**; 18 codes were absorbed and kept as aliases. 147 sub-features and 25 areas are unchanged, with one title per area now. Coverage, both measures: **147 sub-features** (15 covered, 13 partial, 119 uncovered) and **257 requirements** (28 covered, 18 partial, 211 uncovered). The summary says which is which and never adds them.

**Files.** `requirements.json` (one object per requirement, plus the definitions, the matrix, the open questions and the alias map), `FEATURES.md` (the same content as the document you read), and this note.

## 1. What merged into what

| Absorbed | Now in | Why |
| --- | --- | --- |
| `A-AUTH-08.R3` | `A-AUTH-08.R2` | Both said "state the matrix and enforce it". One requirement now states it, the matrix lives in Definitions. |
| `S-PIPE-03.R2` | `S-PIPE-15.R1` | Where a result sends a lead is one rule; the close now applies it instead of repeating it. |
| `S-PIPE-20.R2` | `S-PIPE-20.R1` | The retry and the pool return are the cooling rule (D1). |
| `S-PIPE-20.R3` | `S-PIPE-20.R1` | When the cooling starts is the same rule (D1). |
| `S-LEAD-15.R2` | `S-LEAD-15.R3` | Recording the channel on press contradicted "write nothing on press". The save-time rule won. |
| `S-LEAD-16.R2` | `S-LEAD-15.R3` | Same rule, second copy for WhatsApp. |
| `S-DEAL-02.R3` | `S-DEAL-01.R2` | The commission formula was written twice. |
| `S-RESALE-03.R2` | `S-REQ-02.R1` | Who decides a request was stated in three places; the request rule is the home. |
| `S-LABEL-03.R3` | `S-LABEL-03.R1` | "Leave the lead in the pool when nobody is eligible" was inside R1 already. |
| `S-NOTIF-03.R4` | `S-NOTIF-03.R1` | The owner's event set is the manager set plus the owner events, stated once. |
| `O-PIPE-05.R5` | `O-PIPE-05.R2` | Campaign routing and who changes it, one place. |
| `O-KPI-01.R2` | `O-KPI-01.R3` | "Company total is distinct, seller rows are not" is one rule. |
| `O-KPI-02.R3` | `O-KPI-02.R1` | Answered versus qualified is now M2 and M4, cited. |
| `O-DIST-03.R3` | `O-DIST-03.R1` | Reassignment scope by role was written twice in the same sub-feature. |
| `O-IMPORT-03.R3` | `O-IMPORT-03.R5` | Two report sentences plus the category list; one report rule now. |
| `O-IMPORT-03.R4` | `O-IMPORT-03.R5` | Same report, the in-file duplicate category. |
| `O-IMPORT-05.R3` | `O-IMPORT-05.R1` | The attribution sentence appeared twice, word for word. |
| `O-USERS-03.R3` | `O-USERS-03.R1` | The soft-delete rule was stated twice. |

## 2. Contradictions resolved, and how

Your item numbers are kept.

- **2, what restarts the inactivity counter.** It restarts on a recorded attempt only. A note, a label, a status or DND edit, or a change of owner does not restart it. Stated once in D2, cited by `S-PIPE-22.R1`.
- **3, per-batch history against the global cap.** They are two different things and both stay: each batch keeps its own attempts and result (`S-PIPE-17.R2`, `S-LEAD-13.R3`), while the cap counts every attempt across every seller. The cap is a rolling 3-day window: cooling does not reset it and a return to the pool does not restart it, only time clears it. D2 says all of this once.
- **4, the company distinct total.** `O-KPI-01.R3` now says the company figure is distinct and the seller rows are their own column, and that the two are never added or used to check each other. M6 defines it. The old acceptance line "the total row equals the sum of the rows" is gone: `O-KPI-02.R1` now says every column adds up except distinct leads.
- **5, the permission matrix.** It is now 13 kinds of data against 8 operations, with one role set per cell, in Definitions. `A-AUTH-08.R2` states it and `A-AUTH-08.R1` enforces it.
- **6, the team lead and future interest.** `O-PIPE-06.R1` now lets the head of sales and the owner edit the date, status and note. A team lead reads the list and moves a lead by reassignment, which is what `O-PIPE-07.R3` and the matrix already said. The contradiction is gone rather than hidden.
- **7, the team lead changing an owner.** Said explicitly in `S-PIPE-21.R1` (distribution) and `O-DIST-03.R1` (reassignment), in `O-PIPE-07.R3`, and in a matrix note: there is no direct owner field for a team lead.
- **8, two paths creating a sale.** `S-DEAL-01.R1` is the only thing that creates a sale, from a held meeting. `S-DEAL-02` is now a view and edit surface over that one record, and says so. One sale per lead, a second is refused.
- **9 and 10, dates and the attempts metric.** Every metric has one date in the metrics table: calls, answered and no-answer on the attempt's date; qualified on the save that first took the lead there; meetings on the scheduled time; distinct leads on the pull or handover that gave it to that seller; sale on the sale date; batches on the open date; conversion has no date of its own. Calls (attempts) is M1, a count of attempt rows, voided ones excluded.
- **11 and 16, attribution.** D3: the source is fixed at first capture (list, vendor, campaign label, first seller) and never rewritten by a later pull, handover, reassignment, result change or pool return. With more than one campaign label the first one captured is the source and a later one is a tag. A sale keeps both the closing seller and the source seller.
- **13, label routing against campaign routing.** Two named settings: label routing shares (`S-LABEL-03.R1`, changed by a team lead and above) and campaign routing mode, priority and caps (`O-PIPE-05.R2`, head of sales and owner). Each says it is not the other.
- **15, the import report.** `O-IMPORT-03.R5`: rows read = added + duplicate in file + duplicate in database + bad number + blocked by DND. One category per row, the five add to the rows read, and a row that is both a duplicate and a bad number counts as the duplicate.
- **17, the two counts.** `S-PIPE-04.R2`, `O-OVER-01.R1` and `O-DIST-05.R1` now separate the open batch count from the owned-lead count (and the load figures) as separate figures that page and are named on screen.
- **18, deleting a user against deleting a customer's data.** `O-USERS-03.R1` is the soft delete with its effects written out: sign-in stops, the profile row stays, leads return to the pool unowned, attempts and meetings stay under the name, audit rows stay, the reports keep the person's periods marked, the username is held. `O-OPS-04.R3` is the customer's data: name and phone masked, record anonymised, attempts and meetings kept under it, KPI figures unchanged, number suppressed against a later import.
- **19, the owner's event list.** One list per role, no repeats: `S-NOTIF-03.R1`.
- **20, who customises notifications.** The defaults are administrative and live in the company settings (`O-OPS-03.R1`); each user switches their own events on their own account (`S-NOTIF-03.R5`), and a new account starts on its role's default.
- **21, the resale unit link.** D6 and `S-RESALE-03.R1`: the link survives a change of owner, a result reset to جديد and a return to the pool, the unit card keeps the lead as an interested client and names whoever holds it now, and a sale keeps the link.
- **22, one assignment rule.** D5 and `S-PIPE-21.R1`: pull, manual distribution, campaign routing, reassignment and a flagged lead taken from the pool all use one operation that sets the owner, writes the source once, adds a pull, clears the flag and claims the lead in one transaction. `O-PERF-02.R1` is the atomicity promise, `O-DIST-03.R1` and `S-LABEL-03.R1` point at the same operation.
- **23, retention per data type.** D7 gives a period per data type, each taken from a rule already in the document: 36 months for the lead, its attempts, meetings and audit rows purged with it; accounts and their logs kept with the account; drafts 30 days; device keys until sign-out; backups 7 or 14 days plus a month of dumps; a suppressed number while it stands and permanently after a deletion request. The notification log is the one row the document states no period for, and D7 says so instead of inventing one.
- **25, one cooling period.** D1, cited by `S-PIPE-18.R1`, `S-PIPE-20.R1`, `S-PIPE-20.R4`, `S-PIPE-20.R5` and the pull.
- **26 to 29.** Campaign routing: merge 11 above. Reassignment permissions: merge 14. Soft delete: merge 18. Attribution: merge 17.
- **30, the coverage summary.** It now says it counts sub-features, gives both numbers, and states that they are never added.

## 3. Definitions added (the single home for each rule)

Metrics, each with what it counts and its date: **M1** calls, **M2** answered, **M3** no-answer, **M4** qualified, **M5** meetings and held meetings, **M6** distinct leads, **M7** conversion, **M8** sale, **M9** batches. Rules: **D1** the cooling period, **D2** attempts, the cap and the inactivity counter, **D3** source attribution, **D4** the final-states table, **D5** assignment, **D6** the lead and its resale unit, **D7** retention per data type. Plus the permission matrix.

D4 is new as a table and settles one more thing I found while merging: `S-LEAD-21` said only «جديد» and «رقم غلط» return a lead to the pool, while `S-PIPE-15` released every result except follow-up, meeting and future interest. D4 now states which results return the lead and which block the number, and both requirements cite it.

## 4. Decisions taken

Settled by the owner on 30 December 2026, and now written into both files as decisions rather than questions:

- **Q1, ownership of a stale lead: option B.** A stale lead becomes unowned as soon as the «متاح في البول» flag appears, like a no-answer return, and the pool hands it to whoever pulls it first. `S-PIPE-22.R1`, `R2` and `R3` now return the lead to the pool unowned and flagged, keep the seller who last held it as its source (D3), and give it to the first seller who pulls it through D5. A flagged lead counts in the pool because nobody owns it.
- **Q2, the commission split: option D, changed twice.** The split is set by the owner or the head of sales, either one alone, and both may change it afterwards; it is not locked on save. Every change is recorded. `S-DEAL-01.R2` computes the commission from the split and states who sets it and that every change is audited; `S-DEAL-02.R1` and `R2` say the same on the closed-deals tab and refuse a team lead and a seller; `O-AUDIT-01.R1` now audits the split among the fields it records; the permission matrix row for the sale carries the rule in its note.
- **Q5, whether a booked date holds the lead: yes.** The clock runs from the later of the last activity and the lead's next scheduled date, so a lead with a callback three weeks out is not returned before it, and a lead with no scheduled date falls back to its last activity. `S-PIPE-22.R1` states the clock that way and `D2` defines activity the same way. A booked date can now hold a lead with no attempt, so the pool count and the exception list read the scheduled date when they decide whether a lead is stale.
- **Q3, what the load cap counts: option A, held per seller.** The cap counts the leads a seller owns, one value per seller with 50 as the default, and a team lead or above changes it for a single seller rather than for the whole company. A seller at or over his cap is handed no new lead by any path: pull, manual distribution, automatic routing or reassignment. `O-DIST-06.R1` states the cap, its default and the four paths it blocks; `O-DIST-05.R1` says the owned-lead figure is the one it counts; `S-PIPE-01.R1`, `S-PIPE-21.R1`, `O-PIPE-05.R2` and `O-DIST-03.R1` each refuse the path they own for a seller at or over the cap.

No question is left open now.


## 6. Fixes after his review

1. **The source seller now locks.** D3 says it in words: nobody edits the source seller afterwards, and a correction to a sale corrects the closing seller only. `S-DEAL-02.R1` no longer lists the source seller among the editable facts.
2. **The inactivity period has a default.** 14 days, set per team by a team lead and per seller by the head of sales or the owner, stated in `S-PIPE-22.R1` and in the sub-feature's description.
3. **The resale roles agree.** `S-RESALE-02.R1` now says a seller saves the unit from inside the lead's «ريسيل» result and has no resale tab, and carries all four roles; the resale list stays a manager's screen. `S-RESALE-04.R1` and `S-REQ-02.R1` carry the seller too, because the unit's lister decides whatever their own role is.
4. **Every sub-feature's role list is now derived from its requirements, not typed by hand.** The list in the sub-feature table is the union of the roles on its requirements, so it cannot contradict them again. That corrected ten: `S-PIPE-20` (all four), `S-CAL-03` (S, T), `S-RESALE-04` and `S-REQ-02` (all four), `S-BCAST-01` (T, H, O), `O-OVER-01` (T, H, O), `O-DATA-04` (T, H, O), `O-DIST-03` (T, H, O), `O-ATT-01` (H, O) and `O-DND-01` (H, O). `O-DND-01` is the one place the two differ on purpose: the screen is the head of sales' and the owner's, and `O-DND-01.R2` states the refusal for a seller and a team lead, so the footnote on that row says so.
5. **The two files cannot disagree now.** `FEATURES.md` is generated from `requirements.json` by the same script that writes it, and the sentence about how many questions were decided is computed from the decisions and open questions in the JSON, not typed. The JSON's `what` text was rewritten the same way.


6. **The commission split is settled, and it changed what we recorded.** The owner or the head of sales sets it, either one alone, and both may change it afterwards; it no longer locks on save, and every change is recorded. `S-DEAL-01.R2`, `S-DEAL-02.R1`, `S-DEAL-02.R2`, the sale row's note in the permission matrix, the Q2 decision entry and `O-AUDIT-01.R1` all say exactly that.
7. **The inactivity period is worded as a setting, not a fixed number.** Configurable by a team lead and above, per team and per seller, with 14 days as the starting value (`S-PIPE-22.R1` and its sub-feature description).

## 5. Two things worth your eye

1. **The matrix changed for campaign routing, and you confirmed it.** The old matrix gave campaign routing to the owner alone while `O-PIPE-05.R2` gave it to the head of sales and the owner. The matrix now follows the requirement: head of sales and owner.
2. **`O-OPS-01` still carries the pending cost decision** on the backup plan ($25 a month for Pro). It was pending before this pass and I left it as it stands; it is not one of the four questions you asked me to hold open.

## 7. The private pool is time-limited now

The rule he gave after the review, written as one rule in two parts so the two do not fight:

- **`S-PIPE-15.R1` is the first part: a result decides the tab.** Follow-up, meeting and future interest keep the lead in the seller's private pool; every other result releases it at once; D4 says what that does to the number.
- **`S-PIPE-22.R1` is the second part: the clock decides how long the tab holds it.** The private pool is every lead a seller holds outside the general pool, whether he added it, a result kept it or it was handed to him. The clock starts when the lead enters and restarts on activity; when the period passes with nothing happening the lead returns to the general pool unowned and flagged, and the first seller who pulls it takes it. No tab is exempt, future interest included. The period is configurable by a team lead and above, per team and per seller, 14 days to start.
- **`S-PIPE-22.R2` now holds the self-added case:** a lead a seller adds himself goes straight into his private pool the moment he sets a result on it (meeting, follow-up or future interest), with the clock running. `S-PIPE-14.R1` says the same at the add form.
- **The source is not implied by who added the lead.** It is a field the person adding fills, naming whoever they want or nobody, and no path writes it: not adding, not a pull, not a handover, not a reassignment, not a return to the pool. Once written it is fixed at that first capture. D3 says this once; `S-PIPE-21.R1` and `S-PIPE-22.R1` and `R3` now leave the source field alone and keep the last holder on the lead's history instead.
- **`D2` defines activity** as a recorded attempt or a saved result, and says a note, a label, a status or DND edit, or a change of owner is not activity.
- **The scheduled date is settled too (`Q5`):** the clock runs from the later of the last activity and the lead's next scheduled date, so a booked callback or meeting holds the lead until it passes, and a lead with no scheduled date falls back to its last activity.

Three sub-feature descriptions that still said follow-up leads stay with the seller for good were corrected with it (`S-PIPE-03`, `S-LEAD-06`, `S-PIPE-15`).

## 8. The box layout is a requirements area now (A-UI)

**What he asked for.** On 30 December 2026 he asked whether the lead panel's boxes had a rule of their own, and approved adding one: «اعملها و حاول دايماً تعمل grouping للfields» / «فى بوكس». This is new scope. It consolidates nothing that was already in the document, so every requirement in it is marked newly added and uncovered.

**The inventory lives once.** `D8` "The lead panel's boxes" lists the eight boxes and the fields each holds: بيانات الليد, النتيجة, الاهتمام, CIL, المتابعة, الميتنج (with its three labelled rows), الملاحظة, تاريخ المكالمات. The requirements cite D8 instead of restating the inventory, the same way they cite D1 to D7.

**The area.** `A-UI` "How the boxes are laid out", under H1, with 8 sub-features and one requirement each:

| Code | What it fixes |
| --- | --- |
| `A-UI-01` | Fields sit in one titled box each, and nothing sits outside a box except the lead's name, its chips and «سجّل» |
| `A-UI-02` | One fixed box order, so a box never changes place between two leads |
| `A-UI-03` | Which boxes show is decided by the stored result alone, and النتيجة never hides on a lead the seller owns |
| `A-UI-04` | The field the result requires and «سجّل» both fit the first screen of a phone panel |
| `A-UI-05` | The meeting box's three labelled rows: who, what, the outcome |
| `A-UI-06` | The same titles, order and wording on the seller panel, a manager's lead view and the calendar day list |
| `A-UI-07` | An empty box keeps its title and shows a dash per empty field |
| `A-UI-08` | The row's state chips sit together instead of loose text spread across the row |

**Numbers.** 147 sub-features became **155**, 257 requirements became **265**, 25 areas became **26**. H1 now carries 26 sub-features and 35 requirements. Coverage, both measures: **155 sub-features** (15 covered, 13 partial, 127 uncovered) and **265 requirements** (28 covered, 18 partial, 219 uncovered). The 8 new ones are uncovered with no test.

**Nothing else moved.** No existing requirement, sub-feature, wording, decision or code changed, and no alias was needed: the area is new, so no old code points into it.

**Two sentences changed with it.** Both said there was no new scope, which stops being true now: the opening of `FEATURES.md` and the JSON's `what` text say the consolidation added no scope and that A-UI was added after it with his approval. `FEATURES.md` is regenerated from `requirements.json` by `render_features.py`, and `--check` is clean.

- **Two text corrections after his review, 30 December 2026.** `D5` no longer writes the source: the source is just a field and has nothing to do with distribution, so the assignment operation sets the owner, adds one to the pull count, clears the pool flag and claims the lead, and does nothing else. `S-PIPE-22.R1`'s acceptance now agrees with its own must: the seller who had the lead still reads in its history with the source field unchanged.
- **"Logged by" is a second field, added 30 December 2026 at his instruction.** The source stays exactly what the person adding the lead types. A separate field records who logged the lead: the account that added it by hand, or the account that ran the import that created it, written once at creation, never editable afterwards, and kept apart from the source. `D3` states it at the end of the attribution rule, `D8` now lists it in بيانات الليد beside the source, and `S-PIPE-14.R3` is the requirement: shown read-only, nobody changes it from the panel, a manager included, and changing the source leaves it as it was. 265 requirements became **266**, all of them uncovered (28 covered, 18 partial, 220 uncovered).

## 9. Freelancers who bring leads (O-FREE)

**What he said.** «ممكن فريلانسر يجيبلى ليد ساعتها انا عايز احط اسمه و دا هيكون ليه عموله غير عمولة البياع»: a freelancer outside the company brings a lead, the lead records his name, and he earns a commission of his own that is not the seller's. This is new scope, added 30 December 2026.

**The rule lives once.** `D9` "The freelancer who brought a lead": one register, each freelancer with a name, a phone and one commission term (a percentage of the sale or a fixed amount per closed sale), set per freelancer; a freelancer is never a user account and never signs in; the lead records him at intake and the sale carries him, where his commission is computed once as its own amount beside the seller's and never out of it; and it is kept apart from the source (D3) and from logged by (S-PIPE-14.R3).

**The area.** `O-FREE` "Freelancers who bring leads", under H7, six sub-features with one requirement each:

| Code | Roles | What it fixes |
| --- | --- | --- |
| `O-FREE-01` | O, H | One register: name, phone, one term; owner or head of sales only, and every change audited |
| `O-FREE-02` | S, T, H, O | The freelancer on the lead, read-only in بيانات الليد beside the source and logged by, and frozen once a sale is recorded |
| `O-FREE-03` | O, H | His commission on the sale as its own amount beside the seller's, and counted as a cost in the deal's own figures and in every figure that reports what a deal or a source produced (O-IMPORT-05.R1, O-KPI-02.R1) |
| `O-FREE-04` | O, H | A changed term applies to later sales only and never rewrites a recorded sale |
| `O-FREE-05` | O, H | One payout screen per freelancer per period, with the owner marking a payout as paid |
| `O-FREE-06` | O, H | A freelancer is never a user account, and a user is never made a freelancer |

**Numbers.** 155 sub-features became **161**, 266 requirements became **272**, 26 areas became **27**. H7 now carries 18 sub-features and 27 requirements. Coverage, both measures: **161 sub-features** (15 covered, 13 partial, 133 uncovered) and **272 requirements** (28 covered, 18 partial, 226 uncovered). All 6 are uncovered with no test.

**D8 and the opening sentence.** بيانات الليد in `D8` now lists the freelancer between the source and logged by. The `FEATURES.md` opening and the JSON's `what` text now say two areas were added (A-UI and O-FREE), with their 14 requirements marked newly added, instead of one.
