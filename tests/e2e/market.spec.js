import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('market review links the research to the catalog and back', async ({ page }) => {
  await page.goto('/market/2026-12/');
  await expect(page.locator('main article')).toHaveCount(36);
  await expect(page.locator('main article h3 a')).toHaveCount(43);
  await expect(page.locator('main article').first()).toContainText('Tianyi 3.0');
  await expect(page.locator('main article').first()).toContainText('19 Dec 2026');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.locator('main a[href="/robot/seres-airob-w11/"]').click();
  await expect(page.locator('#market-update')).toBeVisible();
  await expect(page.locator('main a[href*="cnfin.com"]').first()).toContainText(
    'China Financial Information Network',
  );
  await page.locator('main a[href="/market/2026-12/"]').click();
  await expect(page.locator('main article')).toHaveCount(36);
});

test('robot design works across categories, chips, history and reset', async ({ page }) => {
  await page.goto('/market/2026-12/?lang=de');
  await page.locator('main a[href="/?form=wheeled"]').click();
  await expect(page.locator('#formFilter')).toHaveValue('wheeled');
  await page.locator('#manufacturerFilter').selectOption('WIRobotics');
  await expect(page.locator('#robotsGrid .robot-card')).toHaveCount(1, { timeout: 15000 });
  await expect(page.locator('#robotsGrid .robot-card')).toHaveAttribute(
    'data-robot-id',
    'wirobotics-allex-02',
  );
  await page.locator('#formFilter').selectOption('torso');
  await expect(page.locator('#noResults')).toBeVisible();
  await page.goBack();
  await expect(page.locator('#formFilter')).toHaveValue('wheeled');
  await page.locator('[data-clear="form"]').click();
  await expect(page.locator('#formFilter')).toHaveValue('');
  await expect(page).not.toHaveURL(/form=/);
  await page.locator('#formFilter').selectOption('stationary');
  await page.locator('#resetFilters').click();
  await expect(page.locator('#formFilter')).toHaveValue('');
  await expect(page.locator('#robotsGrid .robot-card')).toHaveCount(24);
});

test('the market report is accessible with German navigation', async ({ page }) => {
  test.setTimeout(60_000);
  await page.goto('/market/2026-12/?lang=de');
  await expect(page.locator('main a[href="/?form=wheeled"]')).toHaveText('Humanoide auf Rädern');
  const result = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(result.violations.map((v) => ({ id: v.id, nodes: v.nodes.map((n) => n.target) }))).toEqual(
    [],
  );
});
