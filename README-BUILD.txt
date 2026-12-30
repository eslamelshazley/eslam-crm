Build: see CRM_BUILD in index.html, which is the live build number and the one every other stamp is checked against.
Backend: Supabase project bhwslmccrrywpxkggnlf.

Migrations: 46-59 are applied (sql/ holds 53-59). 0119 through 0126 are written and committed but NOT applied. When they are applied the order is 0120, 0121, 0119, 0122, 0123, 0124, 0125, 0126, because 0122 depends on columns 0121 creates and 0119's severity write needs a column 0121 creates.

End-to-end tests: Playwright, in e2e/. 54 spec files: 27 generated under e2e/req/gen from hooks.json (regenerate rather than hand-edit), 9 under e2e/req of which h1 and h2 carry cases and h3 to h8 are empty placeholders, and 18 hand-written under e2e/tests. Run them from e2e with npx playwright test.
  - e2e/.env holds the four accounts and is not in git; copy e2e/.env.example and fill it. Without it the helpers skip with a named reason, so a run with no .env looks like 54 files of skips rather than an error.
  - e2e/state/ holds saved sessions and is not in git. A stale one fails at sign-in and looks exactly like a broken app; delete e2e/state/*.json before reporting a suite-wide failure.
  - The map carries 2,412 generated case rows; 56 of them can run against this build. No full-suite run has been published since build 0645.

Rules for anyone editing this source:
- Start from this exact folder, never from an older copy.
- Bump the build with `node tools/bump-build.mjs <stamp>`. It writes CRM_BUILD in index.html and status.html, the BUILD constant in sw.js, every ?v= query string in every root .html, and the build field in e2e/requirements.json. `node tools/bump-build.mjs --check` exits non-zero when any of them disagree, and it is run before every push.
- One deployer only. Send changed files with md5s; do not deploy over the live project.
- The five lead-result states are approved and locked.
