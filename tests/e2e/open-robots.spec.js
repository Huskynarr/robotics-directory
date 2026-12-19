import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { openTopics } from '../../src/data/open-topics.js';
import { SITE_URL } from '../../src/config/site.js';

const wait = (page) =>
  expect(page.locator('#robotsGrid')).toHaveAttribute('aria-busy', 'false', { timeout: 15000 });

for (const topic of openTopics) {
  test(`${topic.slug} connects search, licensed models and build information`, async ({ page }) => {
    await page.goto(topic.path);
    await expect(page.locator('h1')).toHaveText(topic.title);
    await expect(page.locator('link[rel=canonical]')).toHaveAttribute(
      'href',
      SITE_URL + topic.path,
    );
    await expect(page.locator('main tbody tr')).toHaveCount(topic.robots.length);
    const links = await page
      .locator('main tbody th a')
      .evaluateAll((a) => a.map((el) => el.getAttribute('href')));
    expect(links).toEqual(topic.robots.map((r) => `/robot/${r.id}/#open-project`));
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
    await page
      .locator('main a[data-i18n="open.catalog"], main a:has([data-i18n="open.catalog"])')
      .first()
      .click();
    await wait(page);
    await expect(page.locator('#catalogResultCount')).toHaveText(`Robots (${topic.robots.length})`);
    const visible = await page
      .locator('#robotsGrid .robot-card')
      .evaluateAll((els) => els.map((card) => card.dataset.robotId));
    expect(visible.length).toBe(Math.min(24, topic.robots.length));
    expect(visible.every((id) => topic.robots.some((r) => r.id === id))).toBe(true);
  });
}

test('German filters combine with shape and restore chips across history and reset', async ({
  page,
}) => {
  await page.goto('/?lang=de&source=both&project=build&form=torso');
  await wait(page);
  const search = page.getByRole('search');
  await expect(search.locator('#sourceFilter')).toHaveValue('both');
  await expect(search.locator('#projectFilter')).toHaveValue('build');
  await expect(page.locator('#robotsGrid .robot-card')).toHaveAttribute(
    'data-robot-id',
    'poppy-project-poppy-torso',
  );
  await expect(page.locator('#robotsGrid .project-badge')).toHaveText(
    'Offene Hardware und Software',
  );
  await expect(page.locator('#robotsGrid .robot-card a')).toHaveAttribute(
    'href',
    '/robot/poppy-project-poppy-torso/?lang=de',
  );
  await search.locator('#projectFilter').selectOption('ros2');
  await expect(page.locator('#noResults')).toBeVisible();
  await page.goBack();
  await expect(search.locator('#projectFilter')).toHaveValue('build');
  await search.getByRole('button', { name: /Filter entfernen.*Selbstbau/ }).press('Enter');
  await expect(page).not.toHaveURL(/project=/);
  await search.locator('#resetFilters').click();
  await expect(search.locator('#sourceFilter')).toHaveValue('');
  await expect(page.locator('#activeFilters button')).toHaveCount(0);
  await page.goto('/?source=unknown&project=__proto__');
  await expect(page).not.toHaveURL(/(source|project)=/);
});

test('commercial restrictions stay separate from code licences in the project profile', async ({
  page,
}) => {
  await page.goto('/robot/stanford-university-toddlerbot/?lang=de');
  const panel = page.locator('#open-project');
  await expect(panel).toContainText('Nur nicht kommerziell');
  await expect(panel.locator('[data-project-de]').first()).toHaveAttribute('lang', 'de');
  await expect(panel).toContainText('Onshape- und Druckdateien');
  await expect(panel).toContainText('CC-BY-NC-SA-4.0');
  await expect(panel).toContainText('MIT');
  await expect(panel.getByRole('link', { name: 'Stückliste' })).toHaveAttribute(
    'href',
    /01_bill_of_materials/,
  );
  await expect(panel).toContainText('Letzter Push');
  await panel.getByRole('link', { name: 'Open-Source-Roboter' }).click();
  await expect(page.locator('h1')).toHaveText('Open-Source-Roboter');
});

test('switches project notes and costs back to English without a reload', async ({ page }) => {
  await page.goto('/robot/the-robot-studio-so-101/?lang=de');
  const project = page.locator('#open-project');
  await expect(project).toContainText('121,94 US-Dollar');
  await expect(project).toContainText('einzelne Folgearm');
  await page.locator('#languageSelect').selectOption('en', { force: true });
  await expect(project).toContainText('$121.94');
  await expect(project).toContainText('two-arm teleoperation');
  await expect(project.locator('p[lang=en]')).toBeVisible();
});

test('comparison separates project budgets, acquisition routes and licence terms', async ({
  page,
}) => {
  await page.addInitScript(() =>
    localStorage.setItem(
      'compareRobots',
      JSON.stringify(['the-robot-studio-so-101', 'pollen-robotics-reachy-mini']),
    ),
  );
  await page.goto('/?lang=de');
  await expect(page.locator('html')).toHaveAttribute('lang', 'de');
  await page.locator('#compareBarBtn').click();
  const table = page.locator('#compareTableContainer');
  await expect(table.locator('[data-project-field=modes]')).toContainText('Selbstbau');
  await expect(table.locator('[data-project-field=modes]')).toContainText('Bausatz');
  await expect(table.locator('[data-project-field=modes]')).toContainText('Fertiggerät');
  await expect(table.locator('[data-project-field=buildCost]')).toContainText('121,94 US-Dollar');
  await expect(table.locator('[data-project-field=terms]')).toContainText('Nur nicht kommerziell');
});

for (const colorScheme of ['light', 'dark']) {
  test(`topic navigation and build options are accessible in ${colorScheme} mode`, async ({
    page,
  }) => {
    test.setTimeout(60000);
    await page.emulateMedia({ colorScheme });
    await page.goto('/open-source-robots/?lang=de');
    await expect(page.locator('h1')).toHaveText('Open-Source-Roboter');
    const area = page.locator('.project-scroll');
    await area.focus();
    await expect(area).toBeFocused();
    if (await area.evaluate((el) => el.scrollWidth > el.clientWidth)) {
      await page.keyboard.press('ArrowRight');
      await expect.poll(() => area.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0);
    }
    const audit = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(audit.violations.map((v) => [v.id, v.nodes.slice(0, 3).map((n) => n.target)])).toEqual(
      [],
    );
  });
}

test('all topic pages are indexable and publish the exact list of linked models', async ({
  request,
}) => {
  const sitemap = await (await request.get('/sitemap-pages-0.xml')).text();
  const llms = await (await request.get('/llms.txt')).text();
  for (const topic of openTopics) {
    expect(sitemap).toContain(topic.path + '</loc>');
    expect(llms).toContain(SITE_URL + topic.path);
    const html = await (await request.get(topic.path)).text();
    expect(html).not.toContain('noindex');
    const schemas = [
      ...html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>(.*?)<\/script>/gs),
    ].map((m) => JSON.parse(m[1]));
    const list = schemas.find((s) => s['@type'] === 'CollectionPage').mainEntity;
    expect(list.numberOfItems).toBe(topic.robots.length);
    expect(list.itemListElement.map((item) => item.url)).toEqual(
      topic.robots.map((r) => SITE_URL + '/robot/' + r.id + '/'),
    );
  }
});
