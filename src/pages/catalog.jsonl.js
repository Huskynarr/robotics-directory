import { locations, locationDate } from '../data/brand-locations.js';
import { countryPath } from '../data/countries.js';
import { exportProject } from '../data/open-robots.js';
import { getMarketNote } from '../data/market.js';
import { SITE_URL } from '../config/site.js';
import { getAllBrands } from '../data/brands.js';
import { getProductInsights } from '../data/product-insights.js';
import { getAllRobots } from '../data/robots.js';
import { getReferencePublisher } from '../utils/seo.js';
import { extractYouTubeId } from '../utils/format.js';

// Use the same manufacturer mappings and public IDs as the HTML pages. Evidence
// belongs to the reviewed highlights, not necessarily every field of a CSV row.
export function* catalogRecords() {
  const profiles = new Map();
  const sites = new Map();
  for (const brand of getAllBrands()) {
    for (const name of brand.catalogManufacturers) {
      const site = locations[brand.id];
      if (site)
        sites.set(name, {
          country: site.country,
          city: site.city,
          source: site.source,
          checkedAt: locationDate,
          url: SITE_URL + countryPath(site.country),
        });
      profiles.set(name, `${SITE_URL}/brands/${brand.id}/`);
    }
  }
  for (const robot of getAllRobots().allRobots) {
    const {
      id,
      manufacturer,
      model,
      category,
      price,
      website,
      description,
      releaseDate,
      tagsArray,
      video,
      ...fields
    } = robot;
    delete fields.openProject;
    delete fields.tags;
    delete fields.image;
    delete fields.gallery;
    const evidence = getProductInsights(id);
    const videoId = extractYouTubeId(video);
    yield {
      id,
      manufacturer,
      model,
      category,
      url: `${SITE_URL}/robot/${id}/`,
      brandUrl: profiles.get(manufacturer),
      brandLocation: sites.get(manufacturer),
      website: website || undefined,
      referencePublisher: getReferencePublisher(website) || undefined,
      price: price || undefined,
      releaseDate: releaseDate || undefined,
      description: description || undefined,
      tags: tagsArray,
      specs: Object.fromEntries(Object.entries(fields).filter(([, value]) => value)),
      videoUrl: videoId ? `https://www.youtube.com/watch?v=${videoId}` : undefined,
      openProject: exportProject(id),
      marketNote: getMarketNote(id),
      highlights: evidence?.highlights,
      sources: evidence?.sources.map(({ url, type, checkedAt }) => ({ url, type, checkedAt })),
    };
  }
}

export function GET() {
  const lines = Array.from(catalogRecords(), (record) => JSON.stringify(record));
  return new Response(lines.join('\n') + '\n', {
    headers: { 'Content-Type': 'application/x-ndjson; charset=utf-8' },
  });
}
