# Integration Test Result Summary

| Test Case | Status |
|---|---|
| register a new user and receive 201 | pass |
| reject registration with missing fields (400) | pass |
| reject registration with short password (400) | pass |
| reject duplicate email registration (409) | pass |
| login with correct credentials returns 200 | pass |
| reject login with wrong password (401) | pass |
| reject login with unknown email (401) | pass |
| create a booking when authenticated (201) | pass |
| reject booking when not authenticated (401) | pass |
| reject booking with declined card (402) | pass |
| reject booking with invalid dates (400) | pass |
| reject booking with missing fields (400) | pass |
| GET /api/bookings/my returns user bookings | pass |
| GET /api/bookings/my returns 401 when unauthenticated | pass |
| returns X-Request-Id header on every response | pass |
| returns structured JSON error on 404 | pass |
| response includes X-Content-Type-Options header | pass |
| response includes X-Frame-Options header | pass |
| response includes Content-Security-Policy header | pass |
| GET /api/hotels returns a list of hotels | pass |
| GET /api/hotels?location= filters results | pass |
| GET /api/hotels/:id returns a single hotel | pass |
| GET /api/hotels/:id returns 404 for unknown id | pass |
| successfully updates email with correct current password | pass |
| rejects reset when current password is incorrect | pass |
| rejects reset when new email is already registered | pass |
| rejects reset when new email format is invalid | pass |

## Overall Summary

- Total test cases: 27
- Total pass count: 27
- Total failure count: 0
- Total broken count: 0