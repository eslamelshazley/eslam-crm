# Bundle: the traceability figures become database rows

Base: `integration/crm-467` at `5df1a77` (the branch moved from 580d012 while this was built; status.html
is unchanged between the two). 0196 and 0197 are the database branch's, so this file is 0198.

## Files and where they go

| file | goes to | md5 |
|---|---|---|
| `0198_traceability_figures.sql` | `migrations/0198_traceability_figures.sql` (new file) | `6961905e0028b6c81fbc0e62d07c1a50` |
| `status.html` | `status.html` in the repo root (replaces the current page, md5 `b73e69b4f538c8eede2a5c1210c2f9db`) | `e11b370aa7d18460840c1062f64db3d0` |

Nothing else changes. `node tools/bump-build.mjs --check` passes after the swap: 26 stamps agree
(status.html carries `window.CRM_BUILD` and one `?v=` on `config.js`).

## The table

### `public.traceability_figures`: one row per figure

| column | type | |
|---|---|---|
| `key` | text, primary key | stable name, e.g. `requirements_live` |
| `label` | text not null | what the page prints above the number |
| `value` | integer, nullable | the number. null means not measured, which is not 0 |
| `note` | text | the small line under the label |
| `sort_order` | smallint not null | page order, so moving a card is also an UPDATE |
| `updated_at` | timestamptz not null default now() | |
| `updated_by` | uuid references `profiles(id)` | |

Seven rows, seeded at the c480b950 map's figures:

| key | label | value | note |
|---|---|---|---|
| `requirements_live` | Requirements live | 352 | live requirements; superseded not counted |
| `requirements_with_case` | Requirements with a case | 352 | every live requirement is named by a case |
| `cases_written` | Test cases written | 2244 | case rows in the test map |
| `cases_runnable` | Cases that can run | 238 | collected and runnable against this build |
| `cases_executed` | Cases executed | null | no published run since build 0645 |
| `cases_passed` | Cases passed | null | no published run since build 0645 |
| `cases_failed` | Cases failed | null | no published run since build 0645 |

### `public.traceability_layers`: one row per layer of the chain

| column | type | |
|---|---|---|
| `layer` | text, primary key | `reqs`, `hld`, `lld`, `code`, `test` (check constraint) |
| `label` | text not null | |
| `items` | integer not null | how many of the thing exist |
| `linked` | integer, nullable | how many carry a pointer to the next layer, never more than `items` |
| `note` | text | |
| `sort_order`, `updated_at`, `updated_by` | | as above |

Five rows. `linked` is a pointer to the next layer, not to any layer:

| layer | items | linked | note |
|---|---|---|---|
| reqs | 352 | 352 to HLD | live requirements; superseded not counted |
| hld | 527 | 527 to LLD | every HLD id is implemented by an LLD id |
| lld | 1972 | 1943 to code | 29 carry no code pointer |
| code | 772 | null | distinct pointers; nothing points forward |
| test | 2244 | 2239 to a requirement | case rows; 5 name no requirement |

`code` has no `linked` because nothing points forward from a code pointer.

### Reading and writing

- Two views, `traceability_figures_public` and `traceability_layers_public`, select granted to
  `anon` and `authenticated`. The page reads these. They carry counts, labels and notes only: no
  lead, no name, no account.
- Both tables have RLS enabled and **not** forced. That is deliberate: the owner's plain
  `update public.traceability_figures ...` from the SQL editor is the path this file exists for,
  and a forced policy would turn that UPDATE into a silent no-op. The API roles get no table
  grant and no permissive policy, so the tables stay closed to them.
- Two owner-only writers, for when the change comes from the app rather than the SQL editor:
  `crm_traceability_figure_set(p_key text, p_value integer)` and
  `crm_traceability_layer_set(p_layer text, p_items integer, p_linked integer)`. They refuse a
  negative number, an unknown key, `linked > items`, `cases_executed > cases_written`,
  `cases_runnable > cases_written`, `cases_passed + cases_failed > cases_executed`, and
  `requirements_with_case > requirements_live`.
- Re-running the file never overwrites a value or a note: both inserts are `on conflict do nothing`.

## What the page reads

Two GETs against the project's REST endpoint, using `url` and `anonKey` from `config.js`:

```
GET {url}/rest/v1/traceability_figures_public?select=key,label,value,note,sort_order,updated_at&order=sort_order.asc
GET {url}/rest/v1/traceability_layers_public?select=layer,label,items,linked,note,sort_order,updated_at&order=sort_order.asc
```

Nothing else. The page no longer reads `e2e/traceability.json` or `e2e/test_map.json`, and it holds
no number of its own: the build stamp under the title is the only literal it prints, and it says so.

If the database does not answer, the page shows one red line and no figures. It never falls back to
a cached or typed number. If the views come back empty (0198 not applied yet), it says that instead.

## The test he set

```sql
update public.traceability_figures set value = 353, updated_at = now()
 where key = 'requirements_live';
```

Reload the page: 353. No build, no deploy.

## What the page no longer shows, and why

The old page also drew the ids behind the figures: the LLD ids with no code pointer, the code hop
verdicts, the retired containers, and the per-requirement table. All of it was derived at load from
`e2e/traceability.json`, and every heading on it carried a count that only changed when the build
regenerated that file. Keeping it would have left the page with two kinds of number: rows he can
edit and figures that need a build.

Those ids are still in `e2e/traceability.json`, which is still deployed. If he wants the lists on the
page again, the next step is a second table, one row per gap id, filled by the same build step; the
page then reads it like these two. That is a bigger change and not in this bundle.

## Where each seeded number came from

- 352 requirements live, 352 with a case, 1972 LLD ids, 1943 with a code pointer, 527 HLD ids:
  the map regenerated tonight, `traceability-c480b950.json`, as relayed. That file is not in the
  repo at 5df1a77; the repo's `e2e/traceability.json` there is one regeneration behind and still
  says 1331 LLD ids and 1295 with a pointer.
- 2244 case rows, 2239 mapped, 238 runnable: `e2e/test_map.json` at 5df1a77.
- executed / passed / failed: nothing. `README-BUILD.txt` records that no full-suite run has been
  published since build 0645, so they are null and the page prints "not measured". They fill in when
  a run publishes them, or with one UPDATE.

**Ship the map with the migration.** If `e2e/traceability.json` is not regenerated and committed
from the same c480b950 map, the page will say 1972 while the file in the tree says 1331, and the
next person to check one against the other finds a contradiction. The migration header says this
too.

## Verification done, and not done

- `0198` parsed by pglast, which wraps PostgreSQL's own parser: all 26 statements accepted.
  No Postgres server is available here, so the file has not been executed; it is not applied anywhere.
- `status.html` rendered in headless Chrome against a local mock of the two views with the seeded
  values: screenshot `status-page-db.png`. Also rendered against a 503 to check the failure path:
  one red line, no figures, no fallback.
- No test suite was run, per his instruction tonight.

## Open points for him

1. executed / passed / failed are blank until a run publishes them. If he has the numbers from the
   last run, they go in with one UPDATE each.
2. `cases_runnable` (238) is a seventh figure I added; it is what makes the blank executed figure
   readable. Drop the row if he does not want it.
3. The id lists described above are off the page. Say the word and they come back as a third table.
4. `.vercelignore` still keeps `e2e/traceability.json` and `e2e/test_map.json` in the deployment
   (about 3.4 MB) because the page used to read them. Harmless; can be dropped once nothing does.
