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

test('the first catalog page renders without downloading data and retries a failed filter load', async ({
  page,
}) => {
  let requests = 0;
  await page.route(/\/catalog-data\.js\?v=/, async (route) => {
    requests++;
    if (requests === 1) await route.abort();
    else await route.continue();
  });
  await page.goto('/');
  const cards = page.locator('#robotsGrid .robot-card');
  await expect(cards).toHaveCount(24);
  await expect(page.locator('#pagination')).toBeVisible();
  expect(requests).toBe(0);
  const firstModel = await cards.first().getAttribute('data-robot-id');

  await page.locator('#sortFilter').selectOption('name');
  await expect(page.locator('[data-catalog-retry]')).toBeVisible();
  await page.locator('[data-catalog-retry]').click();
  await expect(page.locator('#catalogStatus')).toBeHidden();
  await expect(cards.first()).not.toHaveAttribute('data-robot-id', firstModel);
  expect(requests).toBe(2);

  await page.locator('#sortFilter').selectOption('recommended');
  await expect(cards.first()).toHaveAttribute('data-robot-id', firstModel);
});
