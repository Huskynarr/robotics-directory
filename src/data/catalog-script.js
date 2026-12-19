import { createHash } from 'node:crypto';
import { getAllRobots } from './robots.js';

let cached;

export function getCatalogScript() {
  if (!cached) {
    // Cards, filters and comparisons use tagsArray. Detail-only links and galleries
    // stay in the model pages and the public catalog export.
    const robots = JSON.stringify(getAllRobots().allRobots, (key, value) =>
      value === '' || key === 'tags' || key === 'website' || key === 'gallery' ? undefined : value,
    );
    const body = `window.__ROBOTS_DATA__=${robots};\n`;
    cached = { body, version: createHash('sha256').update(body).digest('hex').slice(0, 16) };
  }
  return cached;
}
