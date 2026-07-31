const { test, expect } = require('@playwright/test');

test.describe('EPMCDMETST-57455 | Hotel search date validation', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('blocks search and focuses check-in when check-in is empty', async ({ page }) => {
    await page.selectOption('#destination', 'Paris');
    await page.fill('#checkin-search', '');
    await page.fill('#checkout-search', '2026-09-10');

    await page.click('.btn-search');

    const toast = page.locator('#toast');
    await expect(toast).toBeVisible();
    await expect(toast).toHaveText('Please select a check-in date');
    await expect(toast).toHaveClass(/error/);
    await expect(page.locator('#checkin-search')).toBeFocused();
    await expect(page.locator('#results-section')).not.toBeVisible();
  });

  test('blocks search and focuses check-out when check-out is empty', async ({ page }) => {
    await page.selectOption('#destination', 'Paris');
    await page.fill('#checkin-search', '2026-09-05');
    await page.fill('#checkout-search', '');

    await page.click('.btn-search');

    const toast = page.locator('#toast');
    await expect(toast).toBeVisible();
    await expect(toast).toHaveText('Please select a check-out date');
    await expect(toast).toHaveClass(/error/);
    await expect(page.locator('#checkout-search')).toBeFocused();
    await expect(page.locator('#results-section')).not.toBeVisible();
  });

  test('blocks search when check-out is the same day as check-in', async ({ page }) => {
    await page.selectOption('#destination', 'Paris');
    await page.fill('#checkin-search', '2026-09-05');
    await page.fill('#checkout-search', '2026-09-05');

    await page.click('.btn-search');

    const toast = page.locator('#toast');
    await expect(toast).toBeVisible();
    await expect(toast).toHaveText('Check-out date must be after check-in date');
    await expect(page.locator('#checkout-search')).toBeFocused();
    await expect(page.locator('#results-section')).not.toBeVisible();
  });

  test('blocks search when check-out is earlier than check-in', async ({ page }) => {
    await page.selectOption('#destination', 'Paris');
    await page.fill('#checkin-search', '2026-09-10');
    await page.fill('#checkout-search', '2026-09-05');

    await page.click('.btn-search');

    const toast = page.locator('#toast');
    await expect(toast).toBeVisible();
    await expect(toast).toHaveText('Check-out date must be after check-in date');
    await expect(page.locator('#checkout-search')).toBeFocused();
    await expect(page.locator('#results-section')).not.toBeVisible();
  });

  test('executes search when destination and dates are all valid', async ({ page }) => {
    await page.selectOption('#destination', 'Paris');
    await page.fill('#checkin-search', '2026-09-05');
    await page.fill('#checkout-search', '2026-09-10');

    await page.click('.btn-search');

    await expect(page.locator('#results-section')).toBeVisible();
    await expect(page.locator('#results-title')).toHaveText('Hotels in Paris');
  });
});
