# Implementation Plan: Frontend Search Date Validation

Jira Story: EPMCDMETST-57455
Epic: EPMCDMETST-55137

## Dependency-Ordered Tasks

T1. Move bookingSearchDates assignment after all guards
- File: public/js/app.js
- Blockers: none

T2. Add check-in required guard
- File: public/js/app.js
- Depends on: T1

T3. Add check-out required guard
- File: public/js/app.js
- Depends on: T2

T4. Add date-order + invalid parse guard
- File: public/js/app.js
- Depends on: T3

T5. Add E2E tests for all validation branches + success branch
- File: tests/e2e/hotels.spec.js
- Depends on: T1-T4

T6. Add required indicators/attributes in search date inputs
- File: public/index.html
- Depends on: T2-T4

T7. Run validation and release gate
- Actions: run jest, run playwright, verify no regressions, update Jira status
- Depends on: T5 and T6

## Blocked Tasks
- T2 blocked until T1 complete.
- T3 blocked until T2 complete.
- T4 blocked until T3 complete.
- T5 blocked until T1-T4 complete.
- T6 blocked until T2-T4 complete.
- T7 blocked until T5 and T6 complete.
