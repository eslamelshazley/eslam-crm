/* Requirements that cannot be exercised by the suite, with the reason, so the final count
   is honest: they are neither green nor silently dropped. A case for one of these is
   skipped with a `not-runnable` annotation and shows up in coverage.md under its own
   heading. Nothing else is allowed to skip for these reasons. */
export const NOT_RUNNABLE: Record<string, string> = {
  'A-AUTH-06.R1':
    "the app has exactly one owner account, the business owner's own. It is never given to the test suite, and a second owner is not created to make a case pass.",
};

export function notRunnableReason(code: string): string | undefined {
  return NOT_RUNNABLE[code];
}
