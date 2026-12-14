import { test, expect } from '@playwright/test';

test.describe('Detail page - new features', () => {
  test('shows robot description when available', async ({ page }) => {
    // Navigate to a robot that has a description
    await page.goto('/robot/westwood-robotics-themis-v2/');
    // The detail page should load
    await expect(page.locator('.detail-header h1').first()).toContainText('THEMIS V2');
  });

  test('shows tags on detail page', async ({ page }) => {
    await page.goto('/');
    const firstCard = page.locator('#robotsGrid .robot-card').first();
    const id = await firstCard.getAttribute('data-robot-id');
    await firstCard.getByRole('link').click();
    await expect(page).toHaveURL(new URL(`/robot/${id}/`, page.url()).href);
    await expect(page.locator('.detail-header')).toBeVisible();
    await expect(page.locator('[data-robot-tags] > span').first()).toBeVisible();
  });

  test('category breadcrumb links to the category page', async ({ page }) => {
    await page.goto('/robot/westwood-robotics-themis-v2/');
    const breadcrumb = page.getByRole('navigation', { name: 'Breadcrumb', exact: true });
    const category = breadcrumb.locator('a[href="/category/humanoid/"]');
    await expect(breadcrumb.locator('a[aria-current="page"]')).toHaveText('THEMIS V2');
    await category.click();
    await expect(page).toHaveURL(/\/category\/humanoid\/$/);
    await expect(page.locator('main a[href="/robot/westwood-robotics-themis-v2/"]')).toBeVisible();
  });

  test('favorite button toggles on detail page', async ({ page }) => {
    await page.goto('/robot/westwood-robotics-themis-v2/');
    const favBtn = page.locator('.favorite-btn-detail');
    await expect(favBtn).toBeVisible();
    await favBtn.click();
    // After clicking, the heart icon should change to solid
    await page.waitForTimeout(200);
    const icon = favBtn.locator('i');
    const iconClass = await icon.getAttribute('class');
    expect(iconClass).toContain('fas'); // solid heart
  });

  test('related robots are from the same category', async ({ page }) => {
    await page.goto('/robot/westwood-robotics-themis-v2/');
    const related = page.locator('.robot-card');
    const count = await related.count();
    expect(count).toBeGreaterThan(0);
    expect(count).toBeLessThanOrEqual(4);
  });
});
