import { describe, expect, it } from 'vitest';
import { marketEntries, getMarketNote, formatMarketDate } from '../../src/data/market.js';
import { getAllRobots } from '../../src/data/robots.js';
import { getBrandForManufacturer } from '../../src/data/brands.js';
import { getProductInsights } from '../../src/data/product-insights.js';
import { getReferencePublisher } from '../../src/utils/seo.js';
import { applyAdvancedRobotFilters } from '../../src/utils/robot-filters.js';
import { ROBOT_FORMS } from '../../src/data/robot-forms.js';
import { ROBOT_ID_ALIASES } from '../../src/data/robot-id-aliases.js';
import { catalogRecords } from '../../src/pages/catalog.jsonl.js';

const robots = getAllRobots().allRobots;
const models = marketEntries.flatMap((entry) => entry.robots);
const ids = (form) => applyAdvancedRobotFilters(robots, { form }).map((r) => r.id);

describe('December market review', () => {
  it('resolves all families to distinct models and keeps dates separate from release years', () => {
    expect(marketEntries).toHaveLength(36);
    expect(marketEntries.filter((entry) => entry.reported)).toHaveLength(20);
    expect(new Set(models.map((r) => r.id)).size).toBe(43);
    expect(new Set(models.map((r) => getBrandForManufacturer(r.manufacturer).id)).size).toBe(28);
    expect(formatMarketDate('2026-10')).toBe('Oct 2026');
    expect(getMarketNote('wirobotics-allex-02').status).toBe('Announced');
    expect(models.find((r) => r.id === 'wirobotics-allex-02').releaseDate).toBe('');
    for (const model of models) {
      const note = getMarketNote(model.id);
      expect(note.sources.length).toBeGreaterThan(0);
      expect(note.sources.every((s) => new URL(s.url).protocol === 'https:')).toBe(true);
    }
  });

  it('keeps publisher references distinct from primary product highlights in the public export', () => {
    const records = [...catalogRecords()].filter((r) => r.marketNote);
    expect(records).toHaveLength(models.length);
    for (const id of ['syndexy-c1', 'seres-airob-w11']) {
      const row = records.find((r) => r.id === id);
      expect(row.referencePublisher).toBeTruthy();
      expect(getReferencePublisher(row.website)).toBe(row.referencePublisher);
      expect(getProductInsights(id)).toBeNull();
      expect(row.marketNote.sources).toHaveLength(2);
    }
    expect(getMarketNote('galbot-galbot-s1').note).toMatch(/50 kg.*30 kg/);
    expect(getMarketNote('pudu-robotics-pudu-d7').note).toMatch(/20 kg.*14 kg/);
  });

  it('separates the two Embodied manufacturers and preserves the AIR01 link', () => {
    expect(ROBOT_ID_ALIASES['embodied-air01']).toBe('embodied-ai-air01');
    expect(getBrandForManufacturer('Embodied AI').robots.map((r) => r.id)).toEqual([
      'embodied-ai-air01',
    ]);
    expect(getBrandForManufacturer('Embodied').robots.map((r) => r.id)).toContain('embodied-moxie');
  });

  it('filters by design across categories without giving a fixed base powered mobility', () => {
    for (const key of Object.keys(ROBOT_FORMS)) expect(ids(key).length).toBeGreaterThan(0);
    expect(ids('wheeled')).toEqual(
      expect.arrayContaining(['wirobotics-allex-02', 'unitree-r1-a5-d']),
    );
    expect(ids('stationary')).toContain('yaskawa-motoman-next-nhc10de');
    expect(ids('dual-arm')).toContain('multiway-robotics-h01');
    expect(ids('torso')).toContain('ubtech-uworld-u1-lite');
    expect(ids('mobile')).not.toContain('unitree-g1-d-standard');
    expect(ids('bipedal')).not.toContain('x-humanoid-tianyi-3-0');
    expect(ids('constructor')).toHaveLength(robots.length);
  });
});
