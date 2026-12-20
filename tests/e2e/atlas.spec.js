import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { atlas, sites } from '../../src/data/atlas.js';
import { pairs } from '../../src/data/comparison-pairs.js';
import { SITE_URL } from '../../src/config/site.js';

test('atlas links the regional map, city and model search to documented manufacturers', async ({
  page,
}) => {
  await page.goto('/countries/?lang=de');
  await expect(page.locator('h1')).toHaveText('Herstelleratlas');
  await expect(page.locator('[data-member]')).toHaveCount(sites.length);
  await page.locator('[data-region=DACH]').click();
  await expect(page.locator('[data-country]:visible')).toHaveCount(3);
  await expect(page).toHaveURL(/region=DACH/);
  await page.locator('#atlas-query').fill('munchen agile');
  await expect(page.locator('[data-member]:visible')).toHaveCount(1);
  await expect(page.locator('#atlas-status')).toContainText('Marken 1');
  await expect(page.locator('circle:visible')).toHaveCount(1);
  await page.locator('[data-region=asia]').click();
  await expect(page.locator('#atlas-empty')).toBeVisible();
  await page.goBack();
  await expect(page.locator('[data-member]:visible')).toHaveCount(1);
  await page.locator('#atlas-reset').click();
  await expect(page.locator('#atlas-query')).toBeFocused();
  await expect(page.locator('[data-member]:visible')).toHaveCount(sites.length);
  await page.locator('#atlas-query').fill('4NE-1');
  await page.locator('[data-member=neura-robotics] a').click();
  await expect(page.locator('[data-company-site]')).toContainText('Metzingen');
  await expect(page.locator('[data-company-site] a').last()).toHaveAttribute(
    'href',
    'https://neura-robotics.com/imprint/',
  );
  await page.locator('[data-company-site] a').first().click();
  await expect(page.locator('h1')).toContainText('Deutschland');
  const de = atlas.find((c) => c.code === 'DE');
  await expect(page.locator('[data-company-site]')).toHaveCount(de.members.length);
  await page.locator('main a[href*="category=humanoid"]').click();
  await expect(page.locator('#countryFilter')).toHaveValue('DE');
  await expect(page.locator('[data-clear=country]')).toContainText('Deutschland');
  await expect(page.locator('#robotsGrid .robot-card')).toHaveCount(
    de.robots.filter((r) => r.category === 'humanoid').length,
  );
  await page.locator('[data-clear=country]').click();
  await expect(page).not.toHaveURL(/country=/);
  await page.goBack();
  await expect(page.locator('#countryFilter')).toHaveValue('DE');
});
test('brand search supports city names and manufacturer links', async ({ page }) => {
  await page.goto('/brands/?q=Munich%20Agile');
  await expect(page.locator('#brand-list a[href="/brands/agile-robots/"]').first()).toBeVisible();
  await page.goto('/robot/unitree-g1/');
  const country = page
    .getByRole('region', { name: 'G1', exact: true })
    .getByRole('link', { name: 'China' });
  await expect(country).toHaveAttribute('href', '/countries/china/');
  await country.click();
  await expect(page.locator('h1')).toHaveText('Robot manufacturers in China');
});
test('a shared comparison keeps order and language and preserves the visitor’s own selection', async ({
  page,
}) => {
  await page.goto('/countries/germany/?lang=de');
  await expect(page.locator('html')).toHaveAttribute('lang', 'de');
  const choices = page.locator('main [data-compare-id]');
  const ids = await choices.evaluateAll((buttons) =>
    buttons
      .slice(0, 2)
      .reverse()
      .map((b) => b.dataset.compareId),
  );
  for (const id of ids) await page.locator('[data-compare-id="' + id + '"]').click();
  await page.locator('#compareBarBtn').click();
  const link = page.locator('#share-comparison');
  await expect(link).toHaveAttribute('href', /models=.*lang=de/);
  await page.evaluate(() =>
    localStorage.setItem('compareRobots', JSON.stringify(['unitree-g1', 'unitree-h1'])),
  );
  await link.click();
  await expect(page.locator('[data-comparison-state=ready]')).toBeVisible({ timeout: 15000 });
  const links = await page
    .locator('thead a')
    .evaluateAll((all) => all.map((a) => a.getAttribute('href')));
  expect(links).toEqual(ids.map((id) => '/robot/' + id + '/?lang=de'));
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('compareRobots')))).toEqual([
    'unitree-g1',
    'unitree-h1',
  ]);
  await page.goto('/compare/?models=unitree-g1,missing');
  await expect(page.locator('#compareTableContainer')).toContainText('two to four');
  await expect(page.locator('#copy-comparison')).toBeHidden();
});
test('atlas and comparison routes are discoverable and link to real models', async ({
  request,
}) => {
  const sitemap = await (await request.get('/sitemap-pages-0.xml')).text();
  const llms = await (await request.get('/llms.txt')).text();
  for (const entry of [...atlas, ...pairs]) {
    expect(sitemap).toContain(SITE_URL + entry.path + '</loc>');
    expect(llms).toContain(SITE_URL + entry.path);
    const response = await request.get(entry.path);
    expect(response.ok()).toBe(true);
    const html = await response.text();
    expect(html).toContain('rel="canonical" href="' + SITE_URL + entry.path + '"');
    expect(html).not.toContain('noindex');
    for (const id of entry.ids || []) expect(html).toContain('/robot/' + id + '/');
  }
});
for (const path of ['/countries/', '/countries/germany/', '/compare/unitree-g1-vs-unitree-h1/']) {
  test('mobile layout, dark mode and accessibility on ' + path, async ({ page }) => {
    test.setTimeout(60000);
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.goto(path + '?lang=de');
    await expect(page.locator('html')).toHaveAttribute('lang', 'de');
    if (path.includes('compare'))
      await expect(page.locator('[data-comparison-state=ready]')).toBeVisible({ timeout: 15000 });
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth - innerWidth),
    ).toBeLessThanOrEqual(0);
    const result = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(result.violations.map((v) => [v.id, v.nodes.slice(0, 2).map((n) => n.target)])).toEqual(
      [],
    );
  });
}
