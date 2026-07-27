# Code Review — Reset Email Feature

Reviewer: Senior Peer Reviewer
Date: 2026-07-25

This review covers the codebase and the implemented reset-email functionality against the SDLC checklist items you provided. For each area I list findings, risk level, concrete locations, and suggested code fixes.

---

**1. Correctness**

Question: Does each component behave as specified in `requirements.md`?

Findings:
- Overall the implementation follows the requirements: authenticated users can reset email by supplying current password and new email; server-side password verification, duplicate email check, email length and format limits, and atomic update are implemented.
- Minor correctness gaps:
  - `routes/auth.js` register/login handlers are missing try/catch and `next(err)` usage: an unexpected error (e.g., file write failure during create) may result in an unhandled rejection rather than a structured error response. (See `routes/auth.js` around `router.post('/register'` and `router.post('/login'`).)
  - Duplicate import and unused `rateLimiter` variable in `routes/auth.js` (possible merge leftover) — could cause lint warnings.

Files/lines:
- `routes/auth.js` — register handler starting at line ~14, login handler at line ~36. (Search: `router.post('/register'`, `router.post('/login'`)

Suggested correction (wrap handlers with try/catch and call `next(err)`):

```js
// routes/auth.js — improved error handling for register/login
router.post('/register', async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    // ... existing validation and create logic ...
  } catch (err) {
    next(err);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;
    // ... existing login logic ...
  } catch (err) {
    next(err);
  }
});
```

Rationale: ensures consistent error responses via `errorHandler`.

---

**2. Security**

Question: Are secrets excluded from output? Is user input validated?

Findings:
- The code uses a default hard-coded `SESSION_SECRET` when `process.env.SESSION_SECRET` is not set:
  - `server.js` sets `secret: process.env.SESSION_SECRET || 'stayred-dev-secret-change-in-prod'` (line ~51). This is acceptable for local dev only but dangerous if accidentally used in staging/production.
- Logging of sensitive values:
  - `services/emailResetService.js` logs `newEmail` in both success and failure cases (lines ~58–59). Email is PII — avoid logging full email in structured logs.
- Input validation:
  - The reset-email payload is validated server-side (`middleware/validation.js`) — good.
  - Client-side also validates email — good for UX but not a security boundary.

Files/lines:
- `server.js` — session secret default (line 51).
- `services/emailResetService.js` — logger.info/ error logging newEmail (lines ~58–59).

Suggested corrections:

A) Enforce explicit session secret in production (server.js):

```js
// server.js — session config (improved)
const sessionSecret = process.env.SESSION_SECRET;
if (isProd && !sessionSecret) {
  // Fail fast in production if no secret is provided
  logger.error('SESSION_SECRET must be set in production');
  throw new Error('SESSION_SECRET is required in production');
}

app.use(session({
  secret: sessionSecret || 'stayred-dev-secret-change-in-prod',
  resave: false,
  saveUninitialized: false,
  cookie: { secure: isProd, httpOnly: true, sameSite: 'lax', maxAge: 24*60*60*1000 }
}));
```

B) Avoid logging PII; mask the email in logs (services/emailResetService.js):

```js
function maskEmail(email) {
  if (!email) return '';
  const [local, domain] = email.split('@');
  const maskedLocal = local.length > 2 ? local[0] + '***' + local.slice(-1) : '***';
  return `${maskedLocal}@${domain}`;
}

// then use:
logger.error({ userId: user.id, email: maskEmail(newEmail) }, 'email-reset:update-failed');
logger.info({ userId: user.id, email: maskEmail(newEmail) }, 'email-reset:updated');
```

Note: even masked email is still PII — consider whether logging it is necessary. You may choose to log `userId` only.

C) Remove duplicate/unused requires in `routes/auth.js` to avoid accidental usage of unreviewed middlewares.

---

**3. Error Handling**

Question: Are API failures, missing files, and empty repos handled gracefully?

Findings:
- The `database/db.js` load/persist functions recover from missing or unreadable DB file by returning a fresh `createEmpty()` — good.
- Many route handlers (register/login) lack try/catch (noted above) — fix suggested.
- `errorHandler.js` logs the entire `err` object via `console.error({ requestId: req.id, err }, ...)`. This can inadvertently include sensitive details (for example, if an error object contains request body or stack with secrets). Use the structured logger and log only message and stack.

Files/lines:
- `middleware/errorHandler.js` — `console.error({ requestId: req.id, err }, 'Unhandled error');` (line ~15)

Suggested correction (use the app's logger and avoid printing raw err object):

```js
// middleware/errorHandler.js — safer logging
const { logger } = require('./logger');

function errorHandler(err, req, res, next) {
  const status = err.status || err.statusCode || 500;
  const message = status < 500 ? err.message : 'Internal server error';

  if (status >= 500) {
    // Log only the message + stack, avoid printing request bodies here
    logger.error({ requestId: req.id, message: err.message, stack: err.stack }, 'Unhandled error');
  }

  res.status(status).json({ error: message, requestId: req.id });
}
```

Rationale: reduces risk of leakage and centralizes logging format.

---

**4. Test Coverage**

Question: Do tests cover happy path and edge cases?

Findings:
- You added unit tests under `copilot_tests/reset-email.unit.test.js` which cover:
  - success path
  - incorrect password
  - duplicate email scenario
- Gaps:
  - Missing tests for:
    - Unauthenticated access to `/api/auth/reset-email` (should return 401)
    - Route-level validation failures (missing fields, invalid format) — currently validation middleware exists but not unit-tested
    - Repository failure (e.g., `updateEmail` returns null) — simulate DB write failure
    - Concurrency / conflicting writes — hard to unit test with file DB but worth asserting error flows

Recommendations:
- Add unit tests that exercise the route-level behavior (using `supertest`) to verify status codes and error payloads.
- Add a test where `UserRepository.updateEmail` returns null to ensure server responds with 500 and the error is logged.

Example unit test (route-level using `supertest`):

```js
// tests/reset-email.route.test.js (example)
const request = require('supertest');
const app = require('../server'); // export your express app for testing

describe('POST /api/auth/reset-email', () => {
  test('rejects unauthenticated requests', async () => {
    const res = await request(app)
      .post('/api/auth/reset-email')
      .send({ currentPassword: 'x', newEmail: 'a@b.com' });
    expect(res.status).toBe(401);
  });
});
```

---

**5. Code Clarity**

Question: Are function names self-explanatory and logic clear?

Findings:
- Generally good naming and modular structure (`services/`, `middleware/`, `database/`).
- `db.js` mixes raw and sanitized user-find helpers (`findUserById` vs `findUserByIdRaw`) — consider renaming `findUserByIdRaw` to `findUserByIdWithPassword` for clarity.
- `middleware/monitor.js` is intentionally small; consider documenting metrics names and units.
- Duplicate import lines in `routes/auth.js` reduce clarity — remove duplicates.

Suggested rename:
- `findUserByIdRaw` -> `findUserWithSecretsById` or `findUserIncludePassword` (pick consistent name)

---

**6. DRY Principle**

Question: Is there duplicated logic that can be refactored?

Findings:
- Email validation regex and max-length are duplicated client-side (`public/js/app.js`) and server-side (`middleware/validation.js` and `services/emailResetService.js` uses its own regex). This violates DRY and may drift.

Recommendation and suggested refactor:
- Create a shared constants module (e.g., `lib/constants.js` or `config/validation.js`) exporting `EMAIL_REGEX` and `EMAIL_MAX_LENGTH` and import it server-side. For client use, keep client-side copy for UX but document the source of truth.

Example shared module (server-side):

```js
// lib/validation.js
const EMAIL_MAX_LENGTH = 100;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
module.exports = { EMAIL_MAX_LENGTH, EMAIL_REGEX };
```

Then in `middleware/validation.js` and `services/emailResetService.js` import from `../lib/validation`.

---

**7. Dependency Safety**

Question: Are any packages known-vulnerable or outdated?

Findings:
- `package.json` contains commonly used packages. I cannot perform a live vulnerability scan from here, but recommend:
  - Run `npm audit` and `npm outdated` locally to find known vulnerabilities or outdated versions.
  - Consider switching from `bcryptjs` to `bcrypt` (native) only if performance is a concern and native modules are acceptable in your environment. `bcryptjs` is pure-js and acceptable for many apps but slower.
  - Keep `helmet`, `express-session`, and `cors` up-to-date and monitor advisories.

Files:
- `package.json` — dependencies at project root.

Example commands to run locally:

```bash
npm audit
npm outdated
```

---

Summary of high-priority fixes to apply now
1. Wrap async route handlers (`register`, `login`) with try/catch and call `next(err)`. (`routes/auth.js`)
2. Remove duplicate imports and unused `rateLimiter` require in `routes/auth.js`.
3. Do not log raw `newEmail` in `services/emailResetService.js`; mask or drop it.
4. Require `SESSION_SECRET` in production (fail fast) in `server.js`.
5. Replace `console.error` in `middleware/errorHandler.js` with structured logger usage and avoid logging raw error objects that may contain sensitive info.
6. Add route-level and integration tests covering unauthenticated access and validation failures.
7. Centralize email validation constants to avoid duplication.

---

Corrected code suggestions are embedded throughout this document. If you want, I can:
- Apply the code changes automatically (create patches and run tests) — confirm and I will push commits for the fixes above.
- Or produce individual PR-ready patch files for your review.

I will save this review as `copilot-capstone/codereview.md` (this file) in the repo. Please let me know whether you want me to automatically apply the most critical fixes (safety & error handling) now; I can commit and run unit tests before opening a PR.
