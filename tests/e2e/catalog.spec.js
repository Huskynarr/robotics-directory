import { test, expect } from '@playwright/test';

test.describe('Catalog page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('loads the homepage with robots', async ({ page }) => {
    await expect(page.locator('#robotsGrid')).toBeVisible();
    const cards = page.locator('#robotsGrid .robot-card');
    await expect(cards.first()).toBeVisible();
  });

  test('search filters robots', async ({ page }) => {
    const searchInput = page.locator('#searchInput');
    await searchInput.fill('Atlas');
    const cards = page.locator('#robotsGrid .robot-card');
    // Wait for the debounced search instead of a fixed delay (flaky on a busy runner).
    await expect.poll(() => cards.count()).toBeLessThan(24);
    expect(await cards.count()).toBeGreaterThan(0);
  });

  test('category pills filter by category', async ({ page, viewport }) => {
    const isMobile = viewport.width < 768;

    if (isMobile) {
      // Expanding a group keeps its subcategories available; View All selects it.
      await page.locator('#mobileMenuToggle').click();
      await page.waitForTimeout(200);
      const humanoidBtn = page.locator('.mobile-nav-item[data-category="humanoid"]');
      await humanoidBtn.click();
      await expect(page.locator('#mobileDrawer')).toHaveClass(/active/);
      await page.locator('[data-mobile-viewall][data-category="humanoid"]').click();
      await expect(page.locator('#mobileMenuToggle')).toHaveAttribute('aria-expanded', 'false');
    } else {
      // On desktop the mega-tab opens the panel; the "View All" button performs the filter.
      await page.locator('[data-megatab="humanoid"]').click();
      await page.locator('.mega-view-all[data-category="humanoid"]').first().click();
    }

    await page.waitForTimeout(200);
    const categories = await page.locator('#robotsGrid .category-badge').allTextContents();
    for (const cat of categories) {
      expect(cat.toLowerCase()).toContain('humanoid');
    }
  });

  test('pagination works', async ({ page }) => {
    const pagination = page.locator('#pagination');
    await expect(pagination).toBeVisible();
    const nextBtn = pagination.locator('.pagination-btn').last();
    await nextBtn.click();
    await page.waitForTimeout(200);
    const info = await pagination.locator('.pagination-info').textContent();
    expect(info).toContain('25');
  });

  test('reset filters clears all filters', async ({ page }) => {
    // Apply a filter first
    await page.locator('#searchInput').fill('Atlas');
    await page.waitForTimeout(500);
    // Reset
    await page.locator('#advancedToggle').click();
    await page.locator('#resetFilters').click();
    await page.waitForTimeout(200);
    const searchVal = await page.locator('#searchInput').inputValue();
    expect(searchVal).toBe('');
  });
});
