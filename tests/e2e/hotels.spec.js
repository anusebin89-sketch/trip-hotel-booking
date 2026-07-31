const { test, expect } = require('@playwright/test');

const BASE = 'http://localhost:8080';

test.describe('EPMCDMETST-55142/55145 | Hotel listing and filtering', () => {

  test('GET /api/hotels returns a list of hotels', async ({ request }) => {
    const res = await request.get(`${BASE}/api/hotels`);
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(Array.isArray(body.hotels)).toBeTruthy();
    expect(body.hotels.length).toBeGreaterThan(0);
  });

  test('GET /api/hotels?location= filters results', async ({ request }) => {
    const allRes = await request.get(`${BASE}/api/hotels`);
    const allHotels = (await allRes.json()).hotels;
    const location = allHotels[0].location;

    const res = await request.get(`${BASE}/api/hotels?location=${encodeURIComponent(location)}`);
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body.hotels.every(h => h.location.toLowerCase() === location.toLowerCase())).toBeTruthy();
  });

  test('GET /api/hotels/:id returns a single hotel', async ({ request }) => {
    const allRes = await request.get(`${BASE}/api/hotels`);
    const id = (await allRes.json()).hotels[0].id;
    const res = await request.get(`${BASE}/api/hotels/${id}`);
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body.hotel).toHaveProperty('id', id);
  });

  test('GET /api/hotels/:id returns 404 for unknown id', async ({ request }) => {
    const res = await request.get(`${BASE}/api/hotels/999999`);
    expect(res.status()).toBe(404);
  });

});

test.describe('EPMCDMETST-57455 | Search date validation', () => {

  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.selectOption('#destination', 'Paris');
  });

  test('blocks search when check-in is empty', async ({ page }) => {
    await page.fill('#checkout-search', '2030-01-12');
    await page.click('button:has-text("Search Hotels")');

    await expect(page.locator('#toast')).toContainText('Please select a check-in date');
    await expect(page.locator('#checkin-search')).toBeFocused();
    await expect(page.locator('#results-section')).toBeHidden();
  });

  test('blocks search when check-out is empty', async ({ page }) => {
    await page.fill('#checkin-search', '2030-01-10');
    await page.click('button:has-text("Search Hotels")');

    await expect(page.locator('#toast')).toContainText('Please select a check-out date');
    await expect(page.locator('#checkout-search')).toBeFocused();
    await expect(page.locator('#results-section')).toBeHidden();
  });

  test('blocks search when check-out equals check-in', async ({ page }) => {
    await page.fill('#checkin-search', '2030-01-10');
    await page.fill('#checkout-search', '2030-01-10');
    await page.click('button:has-text("Search Hotels")');

    await expect(page.locator('#toast')).toContainText('Check-out date must be after check-in date');
    await expect(page.locator('#checkout-search')).toBeFocused();
    await expect(page.locator('#results-section')).toBeHidden();
  });

  test('blocks search when check-out is before check-in', async ({ page }) => {
    await page.fill('#checkin-search', '2030-01-11');
    await page.fill('#checkout-search', '2030-01-10');
    await page.click('button:has-text("Search Hotels")');

    await expect(page.locator('#toast')).toContainText('Check-out date must be after check-in date');
    await expect(page.locator('#checkout-search')).toBeFocused();
    await expect(page.locator('#results-section')).toBeHidden();
  });

  test('shows results when destination and dates are valid', async ({ page }) => {
    await page.fill('#checkin-search', '2030-01-10');
    await page.fill('#checkout-search', '2030-01-12');
    await page.click('button:has-text("Search Hotels")');

    await expect(page.locator('#results-section')).toBeVisible();
    await expect(page.locator('#results-title')).toContainText('Hotels in Paris');
  });

  test('quickSearch destination card enforces date validation', async ({ page }) => {
    await page.click('.dest-card:has-text("Paris")');

    await expect(page.locator('#toast')).toContainText('Please select a check-in date');
    await expect(page.locator('#checkin-search')).toBeFocused();
    await expect(page.locator('#results-section')).toBeHidden();
  });

  test('quickSearch destination card shows results with valid dates', async ({ page }) => {
    await page.fill('#checkin-search', '2030-01-10');
    await page.fill('#checkout-search', '2030-01-12');

    await page.click('.dest-card:has-text("Paris")');

    await expect(page.locator('#results-section')).toBeVisible();
    await expect(page.locator('#results-title')).toContainText('Hotels in Paris');
  });

  test('blocks malformed programmatic date values', async ({ page }) => {
    await page.evaluate(() => {
      const checkIn = document.getElementById('checkin-search');
      const checkOut = document.getElementById('checkout-search');
      checkIn.type = 'text';
      checkOut.type = 'text';
      checkIn.value = 'invalid-date';
      checkOut.value = '2030-01-12';
    });
    await page.click('button:has-text("Search Hotels")');

    await expect(page.locator('#toast')).toContainText('Check-out date must be after check-in date');
    await expect(page.locator('#checkout-search')).toBeFocused();
    await expect(page.locator('#results-section')).toBeHidden();
  });

  test('shows explicit error state when hotels API returns non-2xx', async ({ page }) => {
    await page.route('**/api/hotels?location=*', route => {
      route.fulfill({
        status: 500,
        contentType: 'application/json',
        body: JSON.stringify({ error: 'Server error' })
      });
    });

    await page.fill('#checkin-search', '2030-01-10');
    await page.fill('#checkout-search', '2030-01-12');
    await page.click('button:has-text("Search Hotels")');

    await expect(page.locator('#toast')).toContainText('Unable to load hotels right now. Please try again.');
    await expect(page.locator('#results-section')).toBeVisible();
    await expect(page.locator('#hotels-grid')).toContainText('Something went wrong. Please try again.');
  });

});
