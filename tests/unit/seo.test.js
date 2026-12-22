import { describe, expect, it } from 'vitest';
import {
  buildRobotPageDescription,
  buildRobotPageTitle,
  getReferencePublisher,
  getRobotDisplayName,
  truncateForSnippet,
} from '../../src/utils/seo.js';
import {
  getSubcategoryLandingPages,
  getSubcategoryPath,
  SUBCATEGORY_SEO,
} from '../../src/data/subcategory-seo.js';
import { CATEGORIES } from '../../src/data/categories.js';
import { buildLlmsTxt } from '../../src/pages/llms.txt.js';
import { getAllRobots } from '../../src/data/robots.js';

describe('robot page search metadata', () => {
  it('distinguishes reference publishers from product sites by hostname', () => {
    expect(getReferencePublisher('https://www.thepaper.cn/newsDetail_forward_10116390')).toBe(
      'The Paper',
    );
    expect(getReferencePublisher('https://robotsguide.com/robots/kuri')).toBe('IEEE Robots Guide');
    expect(getReferencePublisher('https://www.ithome.com/1/043/534.htm')).toBe('IT Home');
    expect(getReferencePublisher('https://m.ithome.com/html/1036498.htm')).toBe('IT Home');
    expect(getReferencePublisher('https://www.eurekalert.org/news-releases/1155760')).toBe(
      'EurekAlert!',
    );
    expect(
      getReferencePublisher('https://www.ubtrobot.com/cn/humanoid/products/walker-s3/'),
    ).toBeNull();
    expect(getReferencePublisher('https://techcrunch.com/2019/')).toBe('TechCrunch');
    expect(getReferencePublisher('https://www.prnewswire.com/news-releases/')).toBe('PR Newswire');
    expect(getReferencePublisher('https://ja.wikipedia.org/wiki/Robot')).toBe('Wikipedia');
    expect(getReferencePublisher('https://example.com/techcrunch.com')).toBeNull();
    expect(getReferencePublisher('https://techcrunch.com.example.com/')).toBeNull();
    expect(getReferencePublisher('')).toBeNull();
  });

  it('does not repeat a maker name that the model already carries', () => {
    expect(getRobotDisplayName({ manufacturer: 'AIMOGA', model: 'AiMOGA' })).toBe('AiMOGA');
    expect(getRobotDisplayName({ manufacturer: 'Figure', model: 'Figure 03' })).toBe('Figure 03');
    expect(getRobotDisplayName({ manufacturer: 'Unitree', model: 'G1' })).toBe('Unitree G1');
  });

  it('builds a specs title and shortens it for long names', () => {
    expect(
      buildRobotPageTitle(
        { manufacturer: 'Unitree', model: 'G1', price: '$16,000' },
        'Humanoid Robot',
      ),
    ).toBe('Unitree G1: Humanoid Robot Specs & Price | Robotics Directory');
    expect(
      buildRobotPageTitle(
        { manufacturer: 'Unitree', model: 'G1', price: 'Not disclosed' },
        'Humanoid Robot',
      ),
    ).toContain('Specs & Comparison');
    const long = buildRobotPageTitle(
      {
        manufacturer: 'Shenzhen Example Intelligent Technology',
        model: 'Ultra Long Model Name X1000 Pro',
      },
      'Commercial Robot',
    );
    expect(long).toBe(
      'Shenzhen Example Intelligent Technology Ultra Long Model Name X1000 Pro Specs',
    );
    expect(long).toContain('Ultra Long Model Name X1000 Pro');
  });

  it('keeps descriptions within snippet length on a word boundary', () => {
    const text = 'word '.repeat(60);
    const result = truncateForSnippet(text);
    expect(result.length).toBeLessThanOrEqual(160);
    expect(result.endsWith('word…')).toBe(true);
    expect(truncateForSnippet('Short text.')).toBe('Short text.');
    expect(
      buildRobotPageDescription(
        { manufacturer: 'Acme', model: 'R1', description: 'N/A' },
        'Cleaning Robot',
      ),
    ).toContain('Acme R1 cleaning robot by Acme');
  });

  it('gives every catalog robot a bounded title and description', () => {
    const { allRobots } = getAllRobots();
    const snippets = allRobots.map((robot) => buildRobotPageDescription(robot, 'Robot'));
    expect(new Set(snippets).size).toBe(allRobots.length);
    for (const robot of allRobots) {
      expect(buildRobotPageDescription(robot, 'Robot').length).toBeLessThanOrEqual(160);
      expect(buildRobotPageTitle(robot, 'Robot').length).toBeGreaterThan(0);
    }
  });
});

describe('subcategory landing pages', () => {
  it('covers every subcategory with a unique path', () => {
    const ids = CATEGORIES.flatMap((cat) => (cat.subcategories || []).map((sub) => sub.id));
    expect(Object.keys(SUBCATEGORY_SEO).sort()).toEqual([...ids].sort());
    const paths = getSubcategoryLandingPages().map(({ cat, sub }) =>
      getSubcategoryPath(cat.id, sub.id),
    );
    expect(new Set(paths).size).toBe(paths.length);
    for (const path of paths) expect(path).toMatch(/^\/category\/[a-z-]+\/[a-z0-9-]+\/$/);
  });
});

describe('llms.txt', () => {
  it('reports the live catalog size and links the landing pages', () => {
    const { allRobots } = getAllRobots();
    const text = buildLlmsTxt();
    expect(text).toContain(allRobots.length.toLocaleString('en-US'));
    expect(text).toContain('/category/outdoor/robotic-lawn-mowers/');
  });
});
