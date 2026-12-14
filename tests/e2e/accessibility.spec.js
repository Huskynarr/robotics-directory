import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const pages = [
  '/',
  '/finder/',
  '/stats/',
  '/videos/',
  '/brands/',
  // Same template as every letter page; Q is small enough to audit quickly under parallel load.
  '/brands/letter/q/',
  '/category/outdoor/',
  '/category/outdoor/robotic-lawn-mowers/',
  '/robot/westwood-robotics-themis-v2/',
  '/brands/hebi-robotics/',
  '/brands/zhigu-tianchu/',
  '/brands/dji-official/',
  '/robot/t-chef-tc-40ea-us/',
  '/brands/solartodo-limited/',
  '/brands/open-robotics/',
  '/brands/vlt-robotics/',
  '/brands/scalable-robotics/',
  '/brands/hand-plus-robotics/',
  '/brands/macco-robotics/',
];

for (const url of pages) {
  for (const mode of ['light', 'dark']) {
    test(`${url} has no WCAG 2.2 AA/AAA violations in ${mode} mode`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: mode });
      await page.goto(url);
      // Off-screen cards skip rendering (content-visibility: auto); axe would measure their
      // unlaid-out children as overlapping targets, so render them fully before auditing.
      await page.addStyleTag({
        content: '#brand-list > * { content-visibility: visible !important; }',
      });
      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag2aaa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .exclude('iframe')
        .analyze();

      expect(
        results.violations.map((violation) => ({
          id: violation.id,
          impact: violation.impact,
          nodes: violation.nodes.map((node) => node.target.join(' ')),
        })),
      ).toEqual([]);
    });
  }
}
