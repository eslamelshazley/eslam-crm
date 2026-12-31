/* Harness-only config: the base config, plus the one launch flag the local stack needs.
   Not part of the suite; nothing here changes what the tests assert. */
import base from './playwright.config';
export default {
  ...base,
  use: {
    ...base.use,
    launchOptions: { args: ['--host-resolver-rules=MAP bhwslmccrrywpxkggnlf 127.0.0.1'] },
  },
};
