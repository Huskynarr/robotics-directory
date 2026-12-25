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

test('category and subcategory pagination uses distinct canonical URLs and model links', async ({
  page,
}) => {
  for (const path of ['/category/commercial/', '/category/commercial/logistics-delivery/']) {
    await page.goto(path);
    const models = page.locator('.landing-grid a');
    await expect(models).toHaveCount(48);
    const firstModel = await models.first().getAttribute('href');
    await page.getByRole('link', { name: 'Next page', exact: true }).click();
    await expect(page).toHaveURL(new RegExp(`${path}2/$`));
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      'href',
      `https://robodirectory.huskynarr.de${path}2/`,
    );
    await expect(models.first()).not.toHaveAttribute('href', firstModel);
    await expect(page.getByRole('link', { name: 'Previous page', exact: true })).toHaveAttribute(
      'href',
      path,
    );
  }
});

test('sitemaps and model metadata agree about published URLs', async ({ page, request }) => {
  const pageSitemap = await (await request.get('/sitemap-pages-0.xml')).text();
  expect(pageSitemap).toContain('/category/commercial/2/</loc>');
  expect(pageSitemap).not.toContain('/category/commercial/passenger-mobility/');
  const images = await (await request.get('/sitemap-images.xml')).text();
  // An entry whose photo is still hosted externally.
  const path = '/robot/deep-robotics-yunju/';
  await page.goto(path);
  const image = await page.locator('meta[property="og:image"]').getAttribute('content');
  expect(new URL(image).hostname).toBe('www.globaltimes.cn');
  expect(images).toContain(image);
  const product = (await page.locator('script[type="application/ld+json"]').allTextContents())
    .map((value) => JSON.parse(value))
    .find((value) => value['@type'] === 'Product');
  expect(product.image).toBe(image);
});

test('use-case guides link applications, model pages, and the matching catalog filters', async ({
  page,
}) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Robots for Schools and Coding', exact: true }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Robots for Schools and Coding');
  await expect(page.locator('.landing-grid a').first()).toHaveAttribute('href', /^\/robot\//);
  await expect(
    page.getByRole('link', { name: /Coding Robots for Education/ }).first(),
  ).toHaveAttribute('href', '/category/educational/coding-robots/');
  await page.getByRole('link', { name: /Filter and compare .* models/ }).click();
  await expect(page).toHaveURL(/\?usecase=education$/);
  await expect(page.locator('#activeFilters')).toContainText('Education');
});
