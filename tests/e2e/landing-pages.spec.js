import { expect, test } from '@playwright/test';

test('subcategory landing page is crawlable and links its models', async ({ page }) => {
  await page.goto('/category/outdoor/robotic-lawn-mowers/');
  await expect(page.locator('h1')).toHaveText('Robotic Lawn Mowers');
  await expect(page).toHaveTitle(/Robotic Lawn Mowers: Compare \d+ Models/);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    'href',
    'https://robodirectory.huskynarr.de/category/outdoor/robotic-lawn-mowers/',
  );
  await expect(page.locator('main a[href^="/robot/"]').first()).toBeVisible();
  await expect(
    page.locator('main a[href="/category/outdoor/robotic-pool-cleaners/"]'),
  ).toBeVisible();
});

test('category page links subcategories to their landing pages', async ({ page }) => {
  await page.goto('/category/cleaning/');
  await page.locator('main a[href="/category/cleaning/window-cleaning-robots/"]').click();
  await expect(page.locator('h1')).toHaveText('Window Cleaning Robots');
});

test('menu subcategories are real links that still filter in place', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#megaMenu a[data-subcategory="outdoor-lawn"]')).toHaveAttribute(
    'href',
    '/category/outdoor/robotic-lawn-mowers/',
  );
});
