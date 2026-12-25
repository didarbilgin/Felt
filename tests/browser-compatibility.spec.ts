import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  // Keep these startup checks independent of a running API/database.
  await page.route('**/api/**', (route) => route.fulfill({ json: {} }));
});

for (const restriction of ['none', 'randomUUID', 'localStorage', 'sessionStorage', 'storageMethods'] as const) {
  test(`public navigation with browser restriction: ${restriction}`, async ({ page }) => {
    const errors: string[] = [];
    const visits: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('request', (request) => {
      if (request.url().endsWith('/api/analytics/page-views')) {
        visits.push(JSON.parse(request.postData()!).visitor_id);
      }
    });
    await page.addInitScript((restriction) => {
      if (restriction === 'randomUUID') {
        Object.defineProperty(Crypto.prototype, 'randomUUID', { value: undefined });
      } else if (restriction === 'storageMethods') {
        for (const method of ['getItem', 'setItem']) {
          Object.defineProperty(Storage.prototype, method, {
            value() { throw new DOMException('Storage access denied', 'SecurityError'); },
          });
        }
      } else if (restriction !== 'none') {
        Object.defineProperty(window, restriction, {
          get() { throw new DOMException('Storage access denied', 'SecurityError'); },
        });
      }
    }, restriction);

    await page.goto('/');
    await expect(page.locator('header')).toBeVisible();
    await expect(page.locator('main h1')).toBeVisible();
    if (restriction !== 'sessionStorage' && restriction !== 'storageMethods') {
      await expect.poll(() => visits.length).toBe(1);
      expect(visits[0]).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i);
    }
    await page.locator('footer').getByRole('link', { name: 'Hakkında', exact: true }).click();
    await expect(page).toHaveURL(/\/about$/);
    await expect(page.locator('main h1')).toBeVisible();
    expect(errors).toEqual([]);
  });
}
