# Requirements Document: Frontend Search Date Validation

Jira Story: EPMCDMETST-57455
Epic: EPMCDMETST-55137

## User Story
As a traveler, I want the search form to validate check-in and check-out dates before running a hotel search, so that I get immediate feedback and only submit meaningful, valid search criteria.

## Business Goal
The hotel search currently validates destination only. Date inputs can be empty or logically invalid when search is triggered, which causes confusing UX and stale booking prefill state. This story adds client-side guardrails before the API call.

## Functional Requirements
1. Destination remains required.
2. Check-in date is required.
3. Check-out date is required.
4. Check-out must be strictly after check-in.
5. On each validation failure, the system shows a clear error toast and focuses the first invalid field.
6. bookingSearchDates is assigned only after all validations pass.
7. When all validations pass, normal API search flow continues unchanged.

## Non-Functional Requirements
1. No API contract changes.
2. No new dependencies.
3. Validation executes before network call with negligible overhead.
4. UX messaging remains consistent with existing showToast pattern.

## Edge Cases
1. Destination empty with dates present: destination guard triggers first.
2. Check-in empty: search blocked.
3. Check-out empty: search blocked.
4. Check-out equal to check-in: search blocked.
5. Check-out before check-in: search blocked.
6. Programmatically prefilled invalid dates: blocked at submit time.
