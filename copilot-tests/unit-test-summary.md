# Unit Test Execution Summary

**User Story:** [EPMCDMETST-57455](https://jiraeu.epam.com/browse/EPMCDMETST-57455) — Reset Email
**Suite:** `copilot-tests/reset-email.unit.test.js` (`emailResetService.resetEmail`)
**Scope:** Service-layer logic only, no HTTP/route layer

## Tools Used

| Tool | Purpose | Version |
|---|---|---|
| Jest | Test runner / assertions | ^30.4.2 |
| bcryptjs | Password hashing used by the code under test (compared, not mocked) | ^2.4.3 |

**Command:** `npx jest copilot-tests/reset-email.unit.test.js --verbose --runInBand`

## Test Case Results

| Test Case Name | Status |
|---|---|
| succeeds when current password matches and email not in use | Pass |
| fails when current password is incorrect | Pass |
| fails when new email is already used by another account | Pass |

## Totals

| Total Test Cases | Passed | Failed |
|---|---|---|
| 3 | 3 | 0 |
