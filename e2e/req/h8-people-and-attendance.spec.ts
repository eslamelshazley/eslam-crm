import { test } from '../fixtures';
import { REQUIREMENTS, resolveCode } from '../requirements';

/* H8 — People and attendance. Five cases per requirement, named with its code plus
   a suffix (‑a … ‑e). A case still marked fixme reads as not written, never as a pass. */
const REQS = REQUIREMENTS.filter((r) => r.module === 'H8');

test.describe('H8 · People and attendance', () => {
});
