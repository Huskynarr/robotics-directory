import { test, expect } from '@playwright/test';
import { getVideoGallery } from '../../src/data/video-gallery.js';

test('gallery keeps all model links and waits for a click before contacting YouTube', async ({
  page,
}) => {
  const requests = [];
  await page.route(/https:\/\/[^/]*(?:youtube(?:-nocookie)?|ytimg)\.com\//, async (route) => {
    requests.push(route.request().url());
    await route.fulfill({ contentType: 'text/html', body: '<title>Demo player</title>' });
  });
  await page.goto('/videos/');
  const gallery = getVideoGallery();
  await expect(page.locator('article .video-facade')).toHaveCount(gallery.videoCount);
  await expect(page.locator('article h3 a')).toHaveCount(gallery.modelCount);
  await expect(page.locator('main iframe')).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(
    true,
  );
  await page.locator('main a[href="#outdoor"]').click();
  await expect(page).toHaveURL(/#outdoor$/);
  expect(requests).toEqual([]);
  const button = page.locator('#outdoor .video-facade').first();
  const id = await button.getAttribute('data-video-id');
  await button.focus();
  await button.press('Enter');
  const player = page.locator('#outdoor iframe');
  await expect(player).toHaveAttribute(
    'src',
    `https://www.youtube-nocookie.com/embed/${id}?autoplay=1`,
  );
  await expect.poll(() => requests.length).toBe(1);
  await expect(player).toBeFocused();
});

test('catalog download and merged manufacturer profiles are reachable', async ({ page }) => {
  await page.goto('/stats/');
  const download = page.getByRole('link', { name: 'Download catalog (JSONL)' });
  await expect(download).toHaveAttribute('href', '/catalog.jsonl');
  await expect(download).toHaveAttribute('download', 'catalog.jsonl');
  await page.goto('/brands/catalog-honda-79f4f7589726/');
  await expect(page).toHaveURL(/\/brands\/honda-global\/$/);
  const model = page.locator('main a[href="/robot/honda-miimo-1500-live/"]').first();
  await model.click();
  await expect(page.locator('h1')).toContainText('Miimo 1500 Live');
  await expect(
    page.locator('main a[href*="store.honda.co.uk/p/miimo-1500-live"]').first(),
  ).toBeVisible();
});
