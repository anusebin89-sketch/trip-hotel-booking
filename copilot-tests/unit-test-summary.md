# Unit Test Execution Summary

**User Story:** [EPMCDMETST-57455](https://jiraeu.epam.com/browse/EPMCDMETST-57455) — Validate check-in/check-out dates before hotel search
**Suite:** `copilot-tests/search-date-validation.unit.test.js` (`validateSearchDates`)
**Scope:** Pure client-side validation logic extracted from `searchHotels()` in `public/js/app.js`, tested in isolation without a browser/DOM.

## Tools Used

| Tool | Purpose | Version |
|---|---|---|
| Jest | Test runner / assertions | ^30.4.2 |

**Command:** `npx jest copilot-tests/search-date-validation.unit.test.js --verbose --runInBand`

## Test Case Results

| Test Case Name | Status |
|---|---|
| returns check-in error when check-in is empty | Pass |
| returns check-out error when check-out is empty | Pass |
| returns check-out error when check-out is the same day as check-in | Pass |
| returns check-out error when check-out is earlier than check-in | Pass |
| returns null when both dates are present and check-out is after check-in | Pass |

## Totals

| Total Test Cases | Passed | Failed |
|---|---|---|
| 5 | 5 | 0 |

