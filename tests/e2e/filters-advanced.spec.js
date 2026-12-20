import { test, expect } from '@playwright/test';

// The first filter interaction can fetch the catalog before rendering the new cards.
const waitForCatalog = (page) =>
  expect(page.locator('#robotsGrid')).toHaveAttribute('aria-busy', 'false', { timeout: 15_000 });

test.describe('Advanced filters', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('advanced filter panel toggles visibility', async ({ page }) => {
    const toggle = page.locator('#advancedToggle');
    const panel = page.locator('#advancedFilters');
    // Panel should be hidden initially
    await expect(panel).toHaveClass(/hidden/);
    await toggle.click();
    await page.waitForTimeout(200);
    await expect(panel).not.toHaveClass(/hidden/);
    // Toggle again to close
    await toggle.click();
    await page.waitForTimeout(200);
    await expect(panel).toHaveClass(/hidden/);
  });

  test('weight filter narrows results', async ({ page }) => {
    // Wait for initial render
    await page.waitForTimeout(1000);
    // Get total from pagination info (e.g., "1-24 of 202")
    const initialInfo = await page.locator('#pagination .pagination-info').textContent();
    const initialTotal = parseInt(initialInfo.match(/\/\s*(\d+)/)?.[1] || '0');
    expect(initialTotal).toBeGreaterThan(50);
    // Open advanced filters and select weight
    await page.locator('#advancedToggle').click();
    await page.waitForTimeout(300);
    await page.selectOption('#weightFilter', 'light');
    await waitForCatalog(page);
    const filteredInfo = await page.locator('#pagination .pagination-info').textContent();
    const filteredTotal = parseInt(filteredInfo.match(/\/\s*(\d+)/)?.[1] || '0');
    expect(filteredTotal).toBeGreaterThan(0);
    expect(filteredTotal).toBeLessThan(initialTotal);
  });

  test('sort by name works', async ({ page }) => {
    await page.selectOption('#sortFilter', 'name');
    await waitForCatalog(page);
    const names = await page.locator('#robotsGrid .robot-card h3').allTextContents();
    expect(names.length).toBeGreaterThan(1);
    // Verify alphabetical ordering
    for (let i = 1; i < names.length; i++) {
      expect(names[i].localeCompare(names[i - 1])).toBeGreaterThanOrEqual(0);
    }
  });

  test('manufacturer filter works', async ({ page }) => {
    await page.locator('#advancedToggle').click();
    await page.selectOption('#manufacturerFilter', { index: 1 }); // first manufacturer
    await waitForCatalog(page);
    const cards = page.locator('#robotsGrid .robot-card');
    const count = await cards.count();
    expect(count).toBeGreaterThan(0);
    // All cards should have the same manufacturer
    const manufacturers = await page.locator('#robotsGrid .manufacturer').allTextContents();
    const unique = [...new Set(manufacturers)];
    expect(unique).toHaveLength(1);
  });

  test('price pills filter by price range', async ({ page }) => {
    await page.locator('#advancedToggle').click();
    const lowPill = page.locator('[data-price="low"]');
    await lowPill.click();
    await waitForCatalog(page);
    await expect(lowPill).toHaveClass(/active/);
    const cards = page.locator('#robotsGrid .robot-card');
    const count = await cards.count();
    expect(count).toBeGreaterThan(0);
  });

  test('use case pills filter cross-category', async ({ page, viewport }) => {
    if (viewport.width < 768) return;
    await page.locator('#advancedToggle').click();
    const usecasePill = page.locator('[data-usecase]').first();
    if (await usecasePill.isVisible()) {
      await usecasePill.click();
      await page.waitForTimeout(500);
      const cards = page.locator('#robotsGrid .robot-card');
      const count = await cards.count();
      expect(count).toBeGreaterThan(0);
    }
  });

  test('active filter chips appear for category and can be dismissed', async ({ page }) => {
    // Apply a category filter via URL
    await page.goto('/?category=humanoid');
    await page.waitForTimeout(500);
    // There should be an active chip for the category
    const chips = page.locator('#activeFilters .filter-chip');
    const count = await chips.count();
    expect(count).toBeGreaterThan(0);
    // Click the dismiss button on the chip
    await chips.first().click();
    await page.waitForTimeout(300);
    // Category filter should be cleared - all robots visible
    const cards = page.locator('#robotsGrid .robot-card');
    const totalCount = await cards.count();
    expect(totalCount).toBeGreaterThan(20); // more than humanoid-only count
  });

  test('announces filters and keeps keyboard focus when removing them', async ({ page }) => {
    const search = page.getByRole('search', { name: 'Robot Catalog' });
    const input = search.getByRole('searchbox');
    await input.focus();
    await page.keyboard.press('Tab');
    await expect(search.getByRole('combobox', { name: 'Sort by' })).toBeFocused();
    await page.keyboard.press('Tab');
    const toggle = search.locator('#advancedToggle');
    await expect(toggle).toBeFocused();
    await page.keyboard.press('Space');
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    const low = search.locator('[data-price="low"]');
    await low.press('Space');
    await expect(low).toHaveAttribute('aria-pressed', 'true');
    await expect(low).toBeFocused();
    await expect(low).toHaveCSS('outline-style', 'solid');
    await waitForCatalog(page);
    const small = search.locator('[data-size="small"]');
    await small.press('Enter');
    await expect(small).toHaveAttribute('aria-pressed', 'true');
    const clearPrice = search.getByRole('button', { name: 'Remove filter Under $5,000' });
    const clearSize = search.getByRole('button', { name: 'Remove filter Small' });
    await clearPrice.press('Enter');
    await expect(clearSize).toBeFocused();
    await expect(low).toHaveAttribute('aria-pressed', 'false');
    await page.keyboard.press('Space');
    await expect(toggle).toBeFocused();
    await expect(small).toHaveAttribute('aria-pressed', 'false');
    await page.goBack();
    await expect(small).toHaveAttribute('aria-pressed', 'true');
    await search.locator('#resetFilters').press('Enter');
    await expect(small).toHaveAttribute('aria-pressed', 'false');
  });

  test('keeps German result counts and filter names in sync with catalog history', async ({
    page,
  }) => {
    await page.goto('/?lang=de&mfr=WIRobotics&form=wheeled');
    const search = page.getByRole('search', { name: 'Roboter-Katalog' });
    const count = page.locator('#robotGrid').getByRole('status');
    await expect(count).toHaveText('Roboter (1)', { timeout: 15_000 });
    await expect(
      search.getByRole('button', { name: /Filter entfernen Bauform.*Humanoide auf Rädern/ }),
    ).toBeVisible();
    await search.getByRole('combobox', { name: 'Bauform' }).selectOption('torso');
    await expect(count).toHaveText('Roboter (0)');
    await page.goBack();
    await expect(count).toHaveText('Roboter (1)');
    await search.locator('#resetFilters').click();
    const total = Number(await page.locator('#robotsGrid').getAttribute('data-total'));
    await expect(count).toHaveText(`Roboter (${total.toLocaleString('de')})`);
  });

  test('no results message when search has no match', async ({ page }) => {
    await page.locator('#searchInput').fill('xyznonexistentrobot12345');
    await page.waitForTimeout(800);
    const noResults = page.locator('#noResults');
    await expect(noResults).toBeVisible();
  });
});

test('budget filters separate the launch price from the announcement date', async ({ page }) => {
  await page.goto('/?mfr=Hypershell&price=low');
  const model = page.locator('#robotsGrid [data-robot-id="hypershell-x-ultra-s"].robot-card');
  await expect(model).toBeVisible({ timeout: 15_000 });
  await expect(model.locator('.price')).toContainText('1999 USD launch MSRP; May 20, 2026');
  await page.goto('/?mfr=Hypershell&price=high');
  await waitForCatalog(page);
  await expect(model).toHaveCount(0);
});
