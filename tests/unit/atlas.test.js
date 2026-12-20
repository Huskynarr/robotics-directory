import { describe, expect, it } from 'vitest';
import { atlas, sites } from '../../src/data/atlas.js';
import { locationDate, locations } from '../../src/data/brand-locations.js';
import { getBrandSearchText } from '../../src/data/brands.js';
import { locationMatches } from '../../src/data/countries.js';
import { getCatalogScript } from '../../src/data/catalog-script.js';
import { catalogRecords } from '../../src/pages/catalog.jsonl.js';
import { applyAdvancedRobotFilters } from '../../src/utils/robot-filters.js';

describe('manufacturer atlas', () => {
  it('maps every reviewed site to one real catalog brand and one country', () => {
    expect(sites.length).toBe(Object.keys(locations).length);
    expect(locationDate).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(atlas.flatMap((c) => c.members)).toHaveLength(sites.length);
    expect(new Set(atlas.map((c) => c.path)).size).toBe(atlas.length);
    for (const { brand, city, lat, lon, source, sample } of sites) {
      expect(new URL(source).protocol).toBe('https:');
      expect(city.length).toBeGreaterThan(1);
      expect(Math.abs(lat)).toBeLessThan(90);
      expect(Math.abs(lon)).toBeLessThan(180);
      expect(brand.robots).toContain(sample);
    }
    expect(getBrandSearchText(sites.find((s) => s.brand.id === 'agile-robots').brand)).toContain(
      'munchen munich germany deutschland',
    );
    expect(locationMatches('CH', 'DACH')).toBe(true);
    expect(locationMatches('AT', 'europe')).toBe(true);
    expect(locationMatches('US', 'DACH')).toBe(false);
  });
  it('returns the same model IDs on country pages, in catalog filters and in the public export', () => {
    const rows = JSON.parse(getCatalogScript().body.slice('window.__ROBOTS_DATA__='.length, -2));
    const exported = [...catalogRecords()].filter((r) => r.brandLocation);
    expect(exported).toHaveLength(atlas.flatMap((c) => c.robots).length);
    for (const c of atlas) {
      const expected = c.robots.map((r) => r.id).sort();
      expect(expected.length).toBeGreaterThan(0);
      expect(
        applyAdvancedRobotFilters(rows, { country: c.code })
          .map((r) => r.id)
          .sort(),
      ).toEqual(expected);
      expect(
        exported
          .filter((r) => r.brandLocation.country === c.code)
          .map((r) => r.id)
          .sort(),
      ).toEqual(expected);
    }
    expect(
      applyAdvancedRobotFilters(rows, { country: 'DACH', form: 'bipedal' }).map((r) => r.id),
    ).not.toContain('unitree-g1');
  });
});
