import { describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { getAllRobots } from '../../src/data/robots.js';
import { getCatalogScript } from '../../src/data/catalog-script.js';
import { projects, repositories, exportProject } from '../../src/data/open-robots.js';
import { buildCostsDe, projectNotesDe } from '../../src/data/open-robots-de.js';
import { hardwareUse, matchesSource } from '../../src/utils/open-robots.js';
import { applyAdvancedRobotFilters } from '../../src/utils/robot-filters.js';
import { projectRepositories, syncRepositories } from '../../scripts/sync-open-robots.mjs';
import { createRobotId } from '../../src/utils/format.js';
import { parseCSV } from '../../src/utils/csv-parser.js';

const { allRobots, robotsByCategory } = getAllRobots();
const byId = new Map(allRobots.map((r) => [r.id, r]));

describe('open robot evidence', () => {
  it('keeps German notes and parts estimates in sync with the reviewed projects', () => {
    expect(Object.keys(projectNotesDe).sort()).toEqual(Object.keys(projects).sort());
    const priced = Object.keys(projects).filter((id) => projects[id].buildCost);
    expect(Object.keys(buildCostsDe).sort()).toEqual(priced.sort());
    for (const id of priced) {
      expect(byId.get(id).openProject.buildCostDe).toBe(buildCostsDe[id]);
    }
    expect(getCatalogScript().body).not.toContain(projectNotesDe['the-robot-studio-so-101']);
  });

  it('covers the historical labels and every new project has a real catalog model and source', () => {
    const legacy = Object.keys(robotsByCategory).flatMap((category) =>
      parseCSV(readFileSync(`data/${category}.csv`, 'utf8'))
        .filter((row) => row.tags.split(';').includes('open-source'))
        .map(createRobotId),
    );
    expect(legacy.length).toBeGreaterThanOrEqual(65);
    for (const id of legacy) expect(projects[id], id).toBeDefined();
    for (const [id, p] of Object.entries(projects)) {
      expect(byId.get(id)?.openProject, id).toBeDefined();
      expect(p.source || p.repositories?.length, id).toBeTruthy();
      expect(p.scope.length, id).toBeGreaterThan(30);
      for (const url of [p.source, ...Object.values(p.resources || {})].filter(Boolean)) {
        expect(new URL(url).protocol, id).toBe('https:');
      }
      if (p.hardware) expect(hardwareUse(p.hardware), id).not.toBe('unknown');
      if (p.software)
        expect(p.software, id).toMatch(
          /^(Apache-2\.0|GPL-3\.0|MIT|BSD(-3-Clause)?|MulanPSL-2\.0|LGPL-3\.0|GPL-2\.0-or-later)$/,
        );
      if (p.modes?.includes('build')) {
        expect(p.difficulty, id).toMatch(/^(beginner|intermediate|advanced)$/);
        expect(p.resources.guide, id).toBeTruthy();
      }
      expect(byId.get(id).tagsArray.includes('open-source'), id).toBe(
        matchesSource(byId.get(id).openProject, 'open'),
      );
    }
    expect(Object.keys(repositories)).toEqual(projectRepositories(projects));
    for (const meta of Object.values(repositories)) {
      expect(meta.pushedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(meta.checkedAt >= meta.pushedAt).toBe(true);
    }
    expect(exportProject('the-robot-studio-so-101').repositories[0].url).toMatch(
      /github.com\/TheRobotStudio/,
    );
    const script = getCatalogScript().body;
    expect(script).not.toContain('github.com/TheRobotStudio/SO-ARM100#kits');
    expect(script).not.toContain(projects['the-robot-studio-so-101'].scope);
  });

  it('separates code, commercial hardware permissions, unconfirmed claims and build options', () => {
    const filtered = (source, project, form) =>
      applyAdvancedRobotFilters(allRobots, { source, project, form }).map((r) => r.id);
    expect(filtered('software')).toContain('pollen-robotics-reachy-mini');
    expect(filtered('hardware')).not.toContain('stanford-university-toddlerbot');
    expect(filtered('restricted', 'print')).toContain('inmoov-inmoov');
    expect(filtered('open')).not.toContain('inmoov-inmoov');
    expect(filtered('unconfirmed')).toContain('faraday-future-ff-faber');
    expect(filtered('both', 'build', 'torso')).toContain('poppy-project-poppy-torso');
    expect(filtered('both', 'lerobot')).toContain('the-robot-studio-so-101');
    expect(filtered('software', 'ros2')).toContain('clearpath-robotics-turtlebot-4');
    expect(filtered('hardware', 'kit')).toContain('source-robotics-parol6');
    expect(filtered('open', 'print')).toContain('uc-berkeley-berkeley-humanoid-lite');
    expect(filtered('open', 'buy')).toContain('hiwonder-wonderduck');
    expect(filtered('__proto__', 'bad')).toHaveLength(allRobots.length);
  });
});

describe('GitHub refresh', () => {
  it.each([403, 429])(
    'stops at HTTP %i when rate limited and keeps dated snapshots',
    async (status) => {
      const snapshot = { checkedAt: '2026-01-01', pushedAt: '2025-11-02', archived: true };
      const previous = { 'one/test': snapshot, 'two/test': snapshot };
      const request = vi
        .fn()
        .mockResolvedValue(new Response('', { status, headers: { 'x-ratelimit-remaining': '0' } }));
      const { next, failures } = await syncRepositories(Object.keys(previous), previous, {
        request,
      });
      expect(request).toHaveBeenCalledTimes(1);
      expect(next).toEqual(previous);
      expect(failures).toHaveLength(2);
    },
  );

  it('updates activity only and keeps the previous date on failures', async () => {
    const old = { checkedAt: '2026-01-01', pushedAt: '2025-11-02', archived: false };
    const request = vi
      .fn()
      .mockResolvedValueOnce(
        Response.json({
          private: false,
          full_name: 'one/test',
          archived: true,
          pushed_at: '2026-01-04T15:00:00Z',
          license: { spdx_id: 'MIT' },
        }),
      )
      .mockResolvedValueOnce(new Response('', { status: 404 }))
      .mockResolvedValueOnce(Response.json({ private: true, full_name: 'private/repo' }));
    const { next, failures } = await syncRepositories(
      ['one/test', 'two/test', 'private/repo'],
      { 'two/test': old },
      { request, today: '2026-01-06' },
    );
    expect(next).toEqual({
      'one/test': { pushedAt: '2026-01-04', checkedAt: '2026-01-06', archived: true },
      'two/test': old,
    });
    expect(failures).toHaveLength(2);
    expect(() => projectRepositories({ a: { repositories: ['https://example.com/a'] } })).toThrow();
  });
});
