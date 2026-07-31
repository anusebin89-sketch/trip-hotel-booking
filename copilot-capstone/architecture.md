# Architecture Overview: Frontend Search Date Validation

Jira Story: EPMCDMETST-57455
Epic: EPMCDMETST-55137

## Scope
Client-side only change in searchHotels() in public/js/app.js, with optional required indicators in public/index.html and E2E coverage updates.

## Components
1. Search Form (public/index.html)
- Owns destination/check-in/check-out inputs.
- Adds required signal for both date fields.

2. Search Handler (public/js/app.js)
- Existing: destination check and API call.
- New: check-in required guard, check-out required guard, date-order guard.
- Critical ordering fix: bookingSearchDates assignment moved after all guards.

3. API Layer (routes/hotels.js)
- Unchanged.

4. Test Layer (tests/e2e/hotels.spec.js)
- Adds validation branch test coverage.

## Request Flow
1. User clicks Search Hotels.
2. Guard 1: destination present.
3. Guard 2: check-in present.
4. Guard 3: check-out present.
5. Guard 4: check-out > check-in and valid date parse.
6. Persist bookingSearchDates.
7. Fetch /api/hotels and render results.

## Diagram
```mermaid
flowchart TD
U[User] --> SH[searchHotels]
SH --> D{destination?}
D -- no --> E1[toast + focus destination]
D -- yes --> C1{check-in?}
C1 -- no --> E2[toast + focus check-in]
C1 -- yes --> C2{check-out?}
C2 -- no --> E3[toast + focus check-out]
C2 -- yes --> O{check-out after check-in?}
O -- no --> E4[toast + focus check-out]
O -- yes --> S[set bookingSearchDates]
S --> A[GET /api/hotels]
A --> R[Render results]
```

## Impacted Files
- public/js/app.js (modified)
- public/index.html (modified)
- tests/e2e/hotels.spec.js (modified)
- routes/hotels.js (no change)
