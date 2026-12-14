import { describe, expect, it } from 'vitest';
import { SITE_URL } from '../../src/config/site.js';
import { getAllRobots } from '../../src/data/robots.js';
import { getVideoGallery } from '../../src/data/video-gallery.js';
import { GET } from '../../src/pages/catalog.jsonl.js';
import { buildLlmsTxt } from '../../src/pages/llms.txt.js';

describe('catalog discovery', () => {
  it('exports one record per public model and preserves units, provenance and profile URLs', async () => {
    const response = GET();
    expect(response.headers.get('Content-Type')).toContain('ndjson');
    const text = await response.text();
    expect(text.endsWith('\n')).toBe(true);
    const records = text
      .trimEnd()
      .split('\n')
      .map((line) => JSON.parse(line));
    const { allRobots } = getAllRobots();
    expect(records.map((row) => row.id)).toEqual(allRobots.map((row) => row.id));
    expect(
      records.every(
        (row) =>
          row.url === `${SITE_URL}/robot/${row.id}/` &&
          row.brandUrl?.startsWith(`${SITE_URL}/brands/`),
      ),
    ).toBe(true);
    const kuri = records.find((row) => row.id === 'mayfield-robotics-kuri');
    expect(kuri).toMatchObject({
      website: 'https://robotsguide.com/robots/kuri',
      referencePublisher: 'IEEE Robots Guide',
    });
    expect(kuri).not.toHaveProperty('sources');
    const mower = records.find((row) => row.id === 'honda-miimo-1500-live');
    expect(mower).toMatchObject({
      brandUrl: `${SITE_URL}/brands/honda-global/`,
      specs: { workingWidth: '220 mm', chargingTime: '40 min' },
      sources: [
        expect.objectContaining({
          type: 'manufacturer',
          checkedAt: expect.stringMatching(/^\d{4}-\d{2}-\d{2}$/),
        }),
      ],
    });
    expect(mower.highlights.length).toBeGreaterThan(0);
    expect(mower.specs).not.toHaveProperty('image');
    expect(mower.specs).not.toHaveProperty('tags');
    expect(mower.specs).not.toHaveProperty('payload');
    expect(mower).not.toHaveProperty('videoUrl');
    expect(records.filter((row) => row.videoUrl)).toHaveLength(getVideoGallery().modelCount);
  });

  it('groups shared demos by video ID and skips missing or malformed videos', () => {
    const robots = [
      { category: 'outdoor', model: 'A', video: 'https://youtu.be/abcdef01234' },
      { category: 'outdoor', model: 'B', video: 'https://www.youtube.com/embed/abcdef01234' },
      { category: 'outdoor', model: 'C', video: 'https://youtu.be/broken' },
      { category: 'outdoor', model: 'D' },
    ];
    const { sections, modelCount, videoCount } = getVideoGallery(robots);
    expect(modelCount).toBe(2);
    expect(videoCount).toBe(1);
    expect(sections).toHaveLength(1);
    expect(sections[0].videos[0].robots).toEqual(robots.slice(0, 2));
  });

  it('lists the export and gallery with the actual manufacturer count', () => {
    const text = buildLlmsTxt();
    expect(text).toContain(`${SITE_URL}/catalog.jsonl`);
    expect(text).toContain(`${SITE_URL}/videos/`);
    expect(text).toContain(
      `${getAllRobots().manufacturers.length.toLocaleString('en-US')} manufacturers`,
    );
  });
});
