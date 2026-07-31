const { validateSearchDates } = require('../public/js/app.js');

describe('validateSearchDates', () => {
  test('returns check-in error when check-in is empty', () => {
    const result = validateSearchDates('', '2026-09-10');
    expect(result).toEqual({ message: 'Please select a check-in date', field: 'checkin-search' });
  });

  test('returns check-out error when check-out is empty', () => {
    const result = validateSearchDates('2026-09-05', '');
    expect(result).toEqual({ message: 'Please select a check-out date', field: 'checkout-search' });
  });

  test('returns check-out error when check-out is the same day as check-in', () => {
    const result = validateSearchDates('2026-09-05', '2026-09-05');
    expect(result).toEqual({ message: 'Check-out date must be after check-in date', field: 'checkout-search' });
  });

  test('returns check-out error when check-out is earlier than check-in', () => {
    const result = validateSearchDates('2026-09-10', '2026-09-05');
    expect(result).toEqual({ message: 'Check-out date must be after check-in date', field: 'checkout-search' });
  });

  test('returns check-out error when check-in cannot be parsed as a valid date', () => {
    const result = validateSearchDates('invalid-date', '2026-09-10');
    expect(result).toEqual({ message: 'Check-out date must be after check-in date', field: 'checkout-search' });
  });

  test('returns check-out error when check-out cannot be parsed as a valid date', () => {
    const result = validateSearchDates('2026-09-05', 'not-a-date');
    expect(result).toEqual({ message: 'Check-out date must be after check-in date', field: 'checkout-search' });
  });

  test('returns null when both dates are present and check-out is after check-in', () => {
    const result = validateSearchDates('2026-09-05', '2026-09-10');
    expect(result).toBeNull();
  });
});
