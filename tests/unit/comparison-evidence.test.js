import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import { getComparisonEvidence } from '../../src/data/comparison-evidence.js';
import { GET } from '../../src/pages/comparison-evidence.json.js';

const read = (name) => JSON.parse(fs.readFileSync(`data/competitors/${name}.json`, 'utf8'));

describe('public comparison provenance', () => {
  it('includes every reviewed product claim and its exact dated primary sources', () => {
    const evidence = getComparisonEvidence();
    const records = read('product-insights').products;
    expect(Object.keys(evidence.products)).toHaveLength(records.length);
    for (const product of records) {
      expect(evidence.products[product.robotId], product.robotId).toEqual({
        highlights: product.highlights,
        sources: product.sources,
      });
    }
  });

  it('keeps field statuses and qualifications separate from product highlights', () => {
    const evidence = getComparisonEvidence();
    const reviews = read('specification-reviews').reviews;
    expect(Object.keys(evidence.specifications)).toHaveLength(reviews.length);
    for (const review of reviews) {
      const actual = evidence.specifications[review.robotId];
      expect(actual.sources).toEqual(review.sources);
      expect(Object.keys(actual.fields)).toEqual(Object.keys(review.fields));
      for (const [key, field] of Object.entries(review.fields)) {
        expect(actual.fields[key]).toEqual({
          status: field.status,
          ...(field.note ? { note: field.note } : {}),
        });
      }
    }
  });

  it('serves JSON without source snapshots, internal research paths or supplier discovery URLs', async () => {
    const response = GET();
    expect(response.headers.get('Content-Type')).toBe('application/json; charset=utf-8');
    const body = await response.text();
    expect(JSON.parse(body)).toEqual(getComparisonEvidence());
    for (const privateField of [
      'reviewedFrom',
      'discoveredIn',
      'descriptionSha256',
      'scratch/',
      'sourceSnapshotAt',
    ])
      expect(body).not.toContain(privateField);
    expect(Object.keys(JSON.parse(body)).sort()).toEqual(['products', 'specifications']);
  });
});

describe('compact discovery payloads', () => {
  it('ships only the original reviewed statements for search', async () => {
    const { GET } = await import('../../src/pages/search-highlights.json.js');
    const highlights = await GET().json();
    expect(highlights).toEqual(
      Object.fromEntries(
        Object.entries(getComparisonEvidence().products).map(([id, product]) => [
          id,
          product.highlights,
        ]),
      ),
    );
  });

  it('covers the entire catalog and reproduces all public comparison data', async () => {
    const { getStaticPaths, GET } = await import('../../src/pages/comparison/[prefix].json.js');
    const { getAllRobots } = await import('../../src/data/robots.js');
    const groups = getStaticPaths();
    expect(new Set(groups.map(({ params }) => params.prefix))).toEqual(
      new Set(getAllRobots().allRobots.map(({ id }) => id.slice(0, 2))),
    );
    const joined = { products: {}, specifications: {} };
    for (const group of groups) {
      const body = await GET(group).json();
      for (const key of Object.keys(joined)) {
        expect(Object.keys(body[key]).every((id) => id.startsWith(group.params.prefix))).toBe(true);
        Object.assign(joined[key], body[key]);
      }
    }
    expect(joined).toEqual(getComparisonEvidence());
  });
});
