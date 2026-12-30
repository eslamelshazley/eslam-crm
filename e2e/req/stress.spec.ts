import { test } from '../fixtures';

/* O-PERF-01 — the stress case. It is deliberately NOT part of the normal suite: it
   needs 50 sellers, 25,000 leads, a low-end Android profile on a 3G link and 25
   concurrent users, so it runs as its own command:

     npm run test:stress

   The numbers below are the load it has to hold; the case is written when the
   environment for it exists. */
test.describe('O-PERF-01 · stress', () => {
  test('O-PERF-01-a · 50 sellers, 25,000 leads, 25 concurrent users, low-end Android on 3G', async () => {
    test.fixme(true, 'the stress environment is not set up yet — runs as its own command');
  });
});
