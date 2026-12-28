import { expect, test } from '@playwright/test';

test.describe('series photos', () => {
  test('the detail page says that the photo shows the series', async ({ page }) => {
    await page.goto('/robot/kawasaki-rs007n/');
    await expect(page.locator('#seriesImageNote')).toHaveText(
      'The photo shows the series, not necessarily this exact model.',
    );
    await expect(page.locator('#mainImage')).toHaveAttribute('aria-describedby', 'seriesImageNote');
  });

  test('the hint is translated', async ({ page }) => {
    await page.goto('/robot/kawasaki-rs007n/?lang=de');
    await expect(page.locator('#seriesImageNote')).toContainText(
      'Die Abbildung zeigt die Baureihe',
    );
  });

  test('a photo of the exact model has no hint', async ({ page }) => {
    await page.goto('/robot/kawasaki-rs007l/');
    await expect(page.locator('#mainImage')).toBeVisible();
    await expect(page.locator('#seriesImageNote')).toHaveCount(0);
  });
});
