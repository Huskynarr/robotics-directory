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
    await expect(page.locator('#productSearchStatus')).toHaveAttribute(
      'data-search-state',
      'ready',
      { timeout: 15_000 },
    );
    expect(await cards.count()).toBeGreaterThan(0);
    expect(await cards.count()).toBeLessThan(24);
  });

  test('category pills filter by category', async ({ page, viewport }) => {
    const isMobile = viewport.width < 768;

    if (isMobile) {
      // Expanding a group keeps its subcategories available; View All selects it.
      await page.locator('#mobileMenuToggle').click();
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

    await expect(page.locator('#heroTitle')).toHaveText('Humanoids', { timeout: 15_000 });
    await expect(page.locator('#robotsGrid .robot-card').first()).toHaveAttribute(
      'data-category',
      'humanoid',
    );
    await expect(
      page.locator('#robotsGrid .robot-card:not([data-category="humanoid"])'),
    ).toHaveCount(0);
  });

  test('pagination works', async ({ page }) => {
    const pagination = page.locator('#pagination');
    await expect(pagination).toBeVisible();
    const nextBtn = pagination.locator('.pagination-btn').last();
    await nextBtn.click();
    await expect(pagination.locator('.pagination-info')).toHaveText(/^25-48 \/ /, {
      timeout: 15_000,
    });
  });

  test('reset filters clears all filters', async ({ page }) => {
    // Apply a filter first
    await page.locator('#searchInput').fill('Atlas');
    await expect(page).toHaveURL(/q=atlas/);
    // Reset
    await page.locator('#advancedToggle').click();
    await page.locator('#resetFilters').click();
    await expect(page.locator('#searchInput')).toHaveValue('');
    await expect(page).not.toHaveURL(/q=/);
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
  await expect(page.locator('#catalogStatus')).toBeHidden({ timeout: 15_000 });
  await expect(cards.first()).not.toHaveAttribute('data-robot-id', firstModel);
  expect(requests).toBe(2);

  await page.locator('#sortFilter').selectOption('recommended');
  await expect(cards.first()).toHaveAttribute('data-robot-id', firstModel);
});

test('the first row loads eagerly with a single priority image before and after filtering', async ({
  page,
}) => {
  await page.goto('/');
  const checkImages = async () => {
    const images = page.locator('#robotsGrid .card-image-main');
    await expect(images.first()).toHaveAttribute('fetchpriority', 'high');
    await expect(page.locator('#robotsGrid img[fetchpriority="high"]')).toHaveCount(1);
    await expect(images.nth(3)).toHaveAttribute('loading', 'eager');
    await expect(images.nth(4)).toHaveAttribute('loading', 'lazy');
    await expect(page.locator('#robotsGrid img:not([width][height])')).toHaveCount(0);
  };
  await checkImages();
  await page.locator('#sortFilter').selectOption('name');
  await expect(page.locator('#robotsGrid')).toHaveAttribute('aria-busy', 'false', {
    timeout: 15_000,
  });
  await checkImages();
});
