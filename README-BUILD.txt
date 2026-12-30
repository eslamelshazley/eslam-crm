Build: see CRM_BUILD in index.html, which is the live build number and the one every other stamp is checked against.
Backend: Supabase project bhwslmccrrywpxkggnlf.

Migrations: 46-59 are applied (sql/ holds 53-59). 0119 through 0123 are written and committed but NOT applied; when they are applied the order is 0120, 0121, 0119, 0122, 0123, because 0122 depends on columns 0121 creates.

End-to-end tests: not in this repository. e2e/ holds only the maps that status.html reads at runtime (requirements, hld, lld_code_map, test_map, traceability, code_map). There is no test runner here: no package.json, no playwright.config.ts, no spec files, no e2e/README.md. The map carries 2,412 generated case rows; 56 of them can run against this build; the rest are blocked on elements or read-backs the build does not carry yet. No full-suite run has been published since build 0645.

Rules for anyone editing this source:
- Start from this exact folder, never from an older copy.
- Bump the build with `node tools/bump-build.mjs <stamp>`. It writes CRM_BUILD in index.html and status.html, the BUILD constant in sw.js, every ?v= query string in every root .html, and the build field in e2e/requirements.json. `node tools/bump-build.mjs --check` exits non-zero when any of them disagree, and it is run before every push.
- One deployer only. Send changed files with md5s; do not deploy over the live project.
- The five lead-result states are approved and locked.
