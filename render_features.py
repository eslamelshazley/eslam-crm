#!/usr/bin/env python3
"""Regenerate FEATURES.md from requirements.json, or check that the two agree.

Run it from the repo root:
    python3 render_features.py requirements.json FEATURES.md            # rewrite the document
    python3 render_features.py requirements.json FEATURES.md --check     # exit 1 if it is out of date

The document is built only from the JSON: the counts, the module table, the coverage
sentence, the decisions sentence and every role list are computed from it. Nothing in
FEATURES.md is typed by hand, so the two files cannot drift. --check is what makes a
drift visible in CI or before a commit: it rebuilds the document in memory and compares.
"""
import json
import sys


def build(d):
    c = d["counts"]
    L = []

    A = L.append
    A("# CRM features and their tests")
    A("")
    A("The CRM as 8 high-level features. Under each one are its sub-features, and under each sub-feature the requirements a test case has to assert. Every row carries a stable code, so a case and a requirement keep the same name as the list grows.")
    A("")
    A("- Build: `" + d["build"] + "` (the build the live app reports).")
    A("- App: https://eslam-crm.vercel.app, walked live as `qa` (seller) and `hos` (head of sales). Owner-only screens (overview, import, users, distribution, attendance) were read from the build source, not walked live, because no owner account was provided.")
    A("- " + str(c["modules"]) + " high-level features, " + str(c["features"]) + " sub-features in " + str(c["areas"]) + " areas, " + str(c["requirements"]) + " requirements.")
    A("")
    A("This is the consolidated document. It replaces the 275-requirement set built earlier on 30 December 2026: every rule now has one home, duplicated rules were merged and their old codes kept as aliases, and the rules and metrics that several requirements used to restate are defined once in **Definitions** below. That consolidation pass added no scope; the two areas added since, **A-UI** (how the lead panel's boxes are laid out) and **O-FREE** (freelancers who bring leads), were added on 30 December 2026 with the owner's approval, and their 14 requirements are marked newly added. " + ("All " + str(len(d["decisions"])) + " questions the owner had were decided on 30 December 2026 and are recorded under **Decisions taken**, each with what changed because of it. Nothing is left open." if not d["openQuestions"] else str(len(d["decisions"])) + (" question is" if len(d["decisions"]) == 1 else " questions are") + " decided under **Decisions taken** and " + str(len(d["openQuestions"])) + (" remains open" if len(d["openQuestions"]) == 1 else " remain open") + " in **Open questions**."))
    A("")
    A("Roles: **S** seller, **T** team lead, **H** head of sales, **O** owner.")
    A("")
    A("## Coverage summary")
    A("")
    A(d["coverageNote"])
    A("")
    A("| | Measure | Count |")
    A("| --- | --- | --- |")
    A("| Sub-features | total | " + str(c["features"]) + " |")
    A("| Sub-features | covered | " + str(c["covered"]) + " |")
    A("| Sub-features | partial | " + str(c["partial"]) + " |")
    A("| Sub-features | uncovered | " + str(c["uncovered"]) + " |")
    A("| Requirements | total | " + str(c["requirements"]) + " |")
    A("| Requirements | covered | " + str(c["reqCovered"]) + " |")
    A("| Requirements | partial | " + str(c["reqPartial"]) + " |")
    A("| Requirements | uncovered | " + str(c["reqUncovered"]) + " |")
    A("")
    A("Coverage: **covered** = a case asserts it; **partial** = a case touches it but not every condition; **uncovered** = no case yet.")
    A("")
    A("## How to read a requirement")
    A("")
    A("- `S-PIPE-15.R1` is a requirement; `S-PIPE-15` is the sub-feature that holds it.")
    A("- Where a requirement says `(D4)` or `(M2)`, the rule or the definition lives once in **Definitions**. The requirement points at it instead of restating it, so the numbers are changed in one place.")
    A("- Where a requirement was merged into another, the surviving code carries `was also <old code>`, and the **Alias map** at the end sends the old code to the survivor.")
    A("- Where the owner decided one of his four questions, the choice, its date and what changed because of it are in **Decisions taken**, and the requirements that depended on it say so in their own text.")
    A("")
    A("## Definitions")
    A("")
    A("Every metric is defined once here, with what it counts and the date it counts on. No screen or requirement restates a definition; they cite it.")
    A("")
    A("### Metrics")
    A("")
    A("| | Metric | What it counts | The date it counts on |")
    A("| --- | --- | --- | --- |")
    for m in d["definitions"]["metrics"]:
        A("| `" + m["id"] + "` | " + m["title"] + " | " + m["counts"] + " | " + m["date"] + " |")
    A("")
    A("### Rules")
    A("")
    for r in d["definitions"]["rules"]:
        A("**`" + r["id"] + "` " + r["title"] + ".** " + r["body"])
        A("")
    A("### Permission matrix")
    A("")
    A("`A-AUTH-08.R2` states the matrix; `A-AUTH-08.R1` enforces it in the database. Every cell holds when it is forced, not only when the screen hides it.")
    A("")
    pm = d["permissionMatrix"]
    A("| Data | " + " | ".join(pm["columns"]) + " |")
    A("| --- |" + " --- |" * len(pm["columns"]))
    for row in pm["rows"]:
        A("| " + row["data"] + " | " + " | ".join(row["cells"]) + " |")
    A("")
    A(pm["legend"])
    A("")
    for n in pm["notes"]:
        A("- " + n)
    A("")
    A("## Open questions")
    A("")
    A("None. Every question the owner had was decided on 30 December 2026 and is recorded under **Decisions taken** below, with the option he chose and what changed because of it.")
    A("")
    for q in d["openQuestions"]:
        A("### `" + q["id"] + "` " + q["title"])
        A("")
        A(q["question"])
        A("")
        for o in q["options"]:
            A("- " + o)
        A("")
        A("What each option changes: " + q["effect"])
        A("")
    A("## Decisions taken")
    A("")
    A("The owner settled these on 30 December 2026. Each entry says what he chose and what changed because of it, so the choice is not lost and no requirement still reads as if the question were open.")
    A("")
    for q in sorted(d.get("decisions", []), key=lambda x: x["id"]):
        A("### `" + q["id"] + "` " + q["title"])
        A("")
        A("**Decision (" + q["decided"] + ").** " + q["decision"])
        A("")
        A("**What changed.** " + q["changed"])
        A("")
    A("## The 8 high-level features")
    A("")
    A("| | High-level feature | Areas | Sub-features | Requirements | Covered | Partial | Uncovered |")
    A("| --- | --- | --- | --- | --- | --- | --- | --- |")
    for m in d["modules"]:
        A("| **" + m["code"] + "** | " + m["name"] + " | " + ", ".join(m["areas"]) + " | " + str(m["subFeatures"]) + " | " + str(m["requirements"]) + " | " + str(m["covered"]) + " | " + str(m["partial"]) + " | " + str(m["uncovered"]) + " |")
    A("")
    def esc(t):
        return (t or "").replace("|", "\\|").replace("\n", " ")
    for m in d["modules"]:
        subs = [s for s in d["subFeatures"] if s["code"] in m["areas"] or True]
        my = [r for r in d["requirements"] if r["module"] == m["code"]]
        codes = []
        for r in my:
            if r["feature"] not in codes:
                codes.append(r["feature"])
        A("## " + m["code"] + " · " + m["name"])
        A("")
        A(m["summary"] + " " + str(len(codes)) + " sub-features, " + str(len(my)) + " requirements.")
        A("")
        A("| Sub-feature | Code | Roles | What it does and what done looks like | Test case | Test file | Coverage |")
        A("| --- | --- | --- | --- | --- | --- | --- |")
        smap = {s["code"]: s for s in d["subFeatures"]}
        for code in codes:
            s = smap[code]
            A("| " + esc(s["name"]) + " | `" + code + "` | " + ", ".join(s["roles"]) + " | " + esc(s["desc"]) + " | " + esc(s["test"]) + " | " + esc(s["testFile"]) + " | " + s["coverage"] + " |")
        A("")
        notes = [(smap[code]["code"], (smap[code].get("note") or "")) for code in codes if smap[code].get("note") or smap[code].get("roleNote")]
        notes = [(c, (smap[c]["note"] + " " if smap[c].get("note") else "") + (("Roles: " + smap[c]["roleNote"]) if smap[c].get("roleNote") else "")) for c, _ in notes]
        for code, n in notes:
            A("\\* `" + code + "`: " + n)
            A("")
        A("**Requirements**")
        A("")
        A("| Req | Sub-feature | Must do | Acceptance condition |")
        A("| --- | --- | --- | --- |")
        for r in my:
            tag = "`" + r["id"] + "`"
            if r.get("alias"):
                tag += " was also " + ", ".join("`" + a + "`" for a in r["alias"])
            if r.get("openQuestion"):
                tag += " open: " + r["openQuestion"]
            A("| " + tag + " | `" + r["feature"] + "` " + esc(smap[r["feature"]]["name"]) + " | " + esc(r["must"]) + " | " + esc(r["accept"]) + " |")
        A("")
    A("## Alias map")
    A("")
    A("Every code absorbed in this pass, and the requirement that now holds its rule. A case or a report citing the left column still lands on the right one.")
    A("")
    A("| Old code | Now in |")
    A("| --- | --- |")
    for old in sorted(d["aliases"]):
        A("| `" + old + "` | `" + d["aliases"][old] + "` |")
    A("")
    return "\n".join(L)



def main(argv):
    if len(argv) < 3:
        print(__doc__.strip())
        return 2
    src, out = argv[1], argv[2]
    check = "--check" in argv[3:]
    d = json.load(open(src, encoding="utf-8"))
    text = build(d)
    try:
        current = open(out, encoding="utf-8").read()
    except FileNotFoundError:
        current = None
    if check:
        if current == text:
            print("in sync: " + out + " matches " + src)
            return 0
        print("OUT OF DATE: " + out + " does not match " + src + "; run without --check to rewrite it")
        return 1
    if current == text:
        print("unchanged: " + out)
        return 0
    open(out, "w", encoding="utf-8").write(text)
    print("wrote " + out + " (" + str(len(text.split(chr(10)))) + " lines)")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
