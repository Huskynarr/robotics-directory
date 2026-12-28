import { describe, expect, it } from 'vitest';
import { isSeriesImage } from '../../src/utils/format.js';
import { translations } from '../../src/data/translations.js';
import { getAllRobots } from '../../src/data/robots.js';

describe('series photos', () => {
  it('recognises only photos in a series folder', () => {
    expect(isSeriesImage('images/robotic-arm/series/kawasaki-rs007l-series.webp')).toBe(true);
    expect(isSeriesImage('/images/commercial/series/x.webp')).toBe(true);
    expect(isSeriesImage('images/commercial/series-one.webp')).toBe(false);
    expect(isSeriesImage('')).toBe(false);
    expect(isSeriesImage(undefined)).toBe(false);
  });

  it('has the hint in every language', () => {
    for (const [lang, table] of Object.entries(translations)) {
      expect(table['image.series'], lang).toBeTruthy();
      expect(table['image.seriesNote'], lang).toBeTruthy();
    }
  });

  it('is used in the catalog', () => {
    const { allRobots } = getAllRobots();
    const marked = allRobots.filter((robot) => isSeriesImage(robot.image));
    expect(marked.length).toBeGreaterThan(200);
  });
});
