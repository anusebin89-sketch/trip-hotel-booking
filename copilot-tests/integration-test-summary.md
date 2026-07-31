# Integration Test Execution Summary

**User Story:** [EPMCDMETST-57455](https://jiraeu.epam.com/browse/EPMCDMETST-57455) — Reset Email
**Suite:** `tests/resetEmail.test.js` (`POST /api/auth/reset-email`)
**Scope:** Full HTTP request/response flow (route → middleware → service → repository)

## Tools Used

| Tool | Purpose | Version |
|---|---|---|
| Jest | Test runner / assertions | ^30.4.2 |
| Supertest | HTTP assertions against the Express app | ^7.2.2 |

**Command:** `npx jest tests/resetEmail.test.js --verbose --runInBand`

## Test Case Results

| Test Case Name | Status |
|---|---|
| rejects when not authenticated | Pass |
| rejects incorrect current password | Pass |
| rejects duplicate email | Pass |
| updates email when validated | Pass |
| rejects with 429 after exceeding the rate limit | Pass |

## Totals

| Total Test Cases | Passed | Failed |
|---|---|---|
| 5 | 5 | 0 |
