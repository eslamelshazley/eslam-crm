import { test } from '../fixtures';

/* O-PERF-01 — the stress case. It is deliberately NOT part of the normal suite: it
   needs 50 sellers, 25,000 leads, a low-end Android profile on a 3G link and 25
   concurrent users, so it runs as its own command:

     npm run test:stress

   The numbers below are the load it has to hold. The case is declared with test.fixme
   rather than skipped inside its body: it is not written yet, and a reader of the case
   files has to be able to see that without running it. */
test.describe('O-PERF-01 · stress', () => {
  test.fixme('O-PERF-01.R1 · 50 sellers, 25,000 leads, 25 concurrent users, low-end Android on 3G', async () => {
    /* the load is the title; the assertions land when the environment for it exists */
  });
});
