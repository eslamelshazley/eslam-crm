Build 20261230-0600 (live at https://eslam-crm.vercel.app).
Backend: Supabase project bhwslmccrrywpxkggnlf.
Migrations applied in order: 46-59 (sql/ holds 53-59; 58 is the corrected crm_save_result with v_attempt bigint).
Rules for anyone editing this source:
- Start from this exact folder, never from an older copy.
- Bump CRM_BUILD in index.html, the BUILD constant in sw.js, and every ?v= query string in index.html on each build.
- One deployer only. Send changed files with md5s; do not deploy over the live project.
- The five lead-result states are approved and locked.
