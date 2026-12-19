import { afterEach, describe, expect, it, vi } from 'vitest';
const body = {
  products: { robot: { highlights: ['A scoped claim'], sources: [] } },
  specifications: {},
};
afterEach(() => {
  vi.unstubAllGlobals();
  vi.resetModules();
});
const robots = [{ id: 'robot' }, { id: 'rover' }];
describe('on-demand search and comparison evidence loading', () => {
  it('shares pending requests and a resolved result without fetching on import', async () => {
    let resolve;
    const pending = new Promise((done) => {
      resolve = done;
    });
    const fetch = vi.fn(() => pending);
    vi.stubGlobal('fetch', fetch);
    const { loadProductEvidence } = await import('../../src/utils/load-product-evidence.js');
    expect(fetch).not.toHaveBeenCalled();
    const first = loadProductEvidence(robots);
    const second = loadProductEvidence(robots);
    expect(fetch).toHaveBeenCalledWith('/comparison/ro.json');
    expect(fetch).toHaveBeenCalledTimes(1);
    resolve({ ok: true, json: async () => body });
    expect(await Promise.all([first, second])).toEqual([body, body]);
    expect(await loadProductEvidence(robots)).toEqual(body);
    expect(fetch).toHaveBeenCalledTimes(1);
  });
  it('allows retry after HTTP failure and invalid product payloads', async () => {
    const fetch = vi
      .fn()
      .mockResolvedValueOnce({ ok: false })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ products: { robot: { highlights: 'bad' } }, specifications: {} }),
      })
      .mockResolvedValueOnce({ ok: true, json: async () => body });
    vi.stubGlobal('fetch', fetch);
    const { loadProductEvidence } = await import('../../src/utils/load-product-evidence.js');
    await expect(loadProductEvidence(robots)).rejects.toThrow('unavailable');
    await expect(loadProductEvidence(robots)).rejects.toThrow('Invalid');
    await expect(loadProductEvidence(robots)).resolves.toEqual(body);
    expect(fetch).toHaveBeenCalledTimes(3);
  });

  it('fetches each additional group once and merges claims and field reviews', async () => {
    const specifications = { arm: { fields: {}, sources: [] } };
    const fetch = vi
      .fn()
      .mockResolvedValueOnce(Response.json(body))
      .mockResolvedValueOnce(Response.json({ products: {}, specifications }));
    vi.stubGlobal('fetch', fetch);
    const { loadProductEvidence } = await import('../../src/utils/load-product-evidence.js');
    await loadProductEvidence(robots);
    expect(await loadProductEvidence([...robots, { id: 'arm' }])).toEqual({
      products: body.products,
      specifications,
    });
    expect(fetch.mock.calls).toEqual([['/comparison/ro.json'], ['/comparison/ar.json']]);
  });

  it('rejects malformed search text and permits a retry independently of comparison', async () => {
    const fetch = vi
      .fn()
      .mockResolvedValueOnce(Response.json({ robot: [1] }))
      .mockResolvedValueOnce(Response.json({ robot: ['A scoped claim'] }));
    vi.stubGlobal('fetch', fetch);
    const { loadSearchHighlights } = await import('../../src/utils/load-product-evidence.js');
    await expect(loadSearchHighlights()).rejects.toThrow('Invalid');
    await expect(loadSearchHighlights()).resolves.toEqual({ robot: ['A scoped claim'] });
    expect(fetch).toHaveBeenCalledWith('/search-highlights.json');
  });
});
