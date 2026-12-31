#!/usr/bin/env python3
"""Merge agent patches into e2e/hooks.json three-way, row by row.

A fill-only merge can add a field but can never replace one, so a patch that swaps a weak
read-back for a strong one is silently dropped and the weak one survives. This compares each
patch against its own base and applies the patch's change where the tree still holds the base
value; where the tree has already diverged it keeps the tree and records the conflict.

usage: merge-patches.py PATCH BASE_COMMIT [PATCH BASE_COMMIT ...]
"""
import json, subprocess, sys, os, shutil

REPO = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
HOOKS = os.path.join(REPO, 'e2e', 'hooks.json')
WORK = '/tmp/three-way'
EMPTY = (None, '', [], {})


def load(rows):
    return rows if isinstance(rows, list) else rows['rows']


def key(r):
    return r.get('code') or r.get('id')


def main(pairs):
    doc = json.load(open(HOOKS))
    tree = {key(r): r for r in load(doc)}
    report = []
    for pf, base in pairs:
        raw = subprocess.run(['git', '-C', REPO, 'show', f'{base}:e2e/hooks.json'],
                             capture_output=True, text=True)
        if raw.returncode != 0:
            report.append((os.path.basename(pf), 'no base commit ' + base, 0, 0, 0))
            continue
        shutil.rmtree(WORK, ignore_errors=True)
        os.makedirs(os.path.join(WORK, 'e2e'))
        open(os.path.join(WORK, 'e2e', 'hooks.json'), 'w').write(raw.stdout)
        subprocess.run(['patch', '-p1', '--force', '--no-backup-if-mismatch', '-i', pf],
                       cwd=WORK, capture_output=True, text=True)
        base_rows = {key(r): r for r in load(json.loads(raw.stdout))}
        try:
            patched = load(json.load(open(os.path.join(WORK, 'e2e', 'hooks.json'))))
        except Exception as exc:
            report.append((os.path.basename(pf), 'unreadable post-image: %s' % exc, 0, 0, 0))
            continue
        changed = added = conflicts = 0
        for pr in patched:
            k = key(pr)
            tgt = tree.get(k)
            if tgt is None:
                continue
            ob = base_rows.get(k, {})
            for f, v in pr.items():
                was = ob.get(f)
                if v == was:
                    continue
                if v in EMPTY and tgt.get(f) not in EMPTY:
                    # a patch that blanks a field is a deletion, not a fix: keep the tree value */
                    report.append((k, 'patch blanks ' + f + ', tree kept', 0, 0, 0))
                    continue
                if tgt.get(f) == was or (f not in tgt and was in EMPTY):
                    tgt[f] = v
                    if f in ob:
                        changed += 1
                    else:
                        added += 1
                elif tgt.get(f) not in EMPTY and v not in EMPTY and tgt.get(f) != v:
                    conflicts += 1
                    report.append((k, 'conflict on ' + f, 0, 0, 0))
        report.append((os.path.basename(pf), 'ok', changed, added, conflicts))
    json.dump(doc, open(HOOKS, 'w'), ensure_ascii=False, indent=1)
    for row in report:
        print('%-46s %-28s replaced %3d added %3d conflicts %3d' % row)


if __name__ == '__main__':
    args = sys.argv[1:]
    main(list(zip(args[0::2], args[1::2])))
