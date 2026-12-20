import { it, expect } from 'vitest';
import { comparisonUrl, parseComparison } from '../../src/utils/shared-comparison.js';
import { pairs, pairNotesDe } from '../../src/data/comparison-pairs.js';
it('round trips the ordered comparison, even with non-standard identifiers', () => {
  const ids = ['a', 'b+two', 'c-3', 'd&x'];
  const url = new URL(comparisonUrl(ids, 'de'), 'https://example.test');
  expect(url.searchParams.get('lang')).toBe('de');
  expect(parseComparison(url.searchParams.get('models'))).toEqual(ids);
  for (const input of [null, '', 'x', 'x,', 'x,x', 'x, x', 'a,b,c,d,e'])
    expect(parseComparison(input)).toEqual([]);
  expect(new Set(pairs.map((p) => p.path)).size).toBe(pairs.length);
  expect(Object.keys(pairNotesDe).sort()).toEqual(pairs.flatMap((p) => p.ids).sort());
  for (const p of pairs)
    expect(p.models.map((m) => m.id)).toEqual(parseComparison(p.ids.join(',')));
});
