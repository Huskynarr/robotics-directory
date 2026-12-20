import { pairs } from '../data/comparison-pairs.js';
import { atlas } from '../data/atlas.js';
import { openTopics } from '../data/open-topics.js';
import { getAllRobots } from '../data/robots.js';
import { CATEGORIES, CATEGORY_LABELS } from '../data/categories.js';
import { getSubcategoryRobots } from '../data/category-counts.js';
import { getSubcategoryLandingPages } from '../data/subcategory-seo.js';
import { translations } from '../data/translations.js';
import { SITE_URL, SITE_NAME } from '../config/site.js';

const plural = (label) => (label.endsWith('s') ? label : `${label}s`);

/** llms.txt, generated at build time so the counts and links stay current. */
export function buildLlmsTxt() {
  const { allRobots, manufacturers } = getAllRobots();
  const languages = Object.keys(translations).length;
  const count = (predicate) => allRobots.filter(predicate).length;

  const categoryLines = CATEGORIES.map((cat) => {
    const label = plural(CATEGORY_LABELS[cat.id] || cat.id);
    const n = count((r) => r.category === cat.id);
    return `- [${label}](${SITE_URL}/category/${cat.id}/): ${n} models.`;
  });

  const subcategoryLines = getSubcategoryLandingPages().map(({ cat, sub, slug, name }) => {
    const n = getSubcategoryRobots(cat.id, sub.id).length;
    return `- [${name}](${SITE_URL}/category/${cat.id}/${slug}/): ${n} models.`;
  });

  return `# ${SITE_NAME}

> Free, open-source directory of ${allRobots.length.toLocaleString('en-US')} robots, systems and components from ${manufacturers.length.toLocaleString('en-US')} manufacturers across ${CATEGORIES.length} categories: humanoids, robot dogs, cleaning and lawn robots, robotic arms, commercial and educational robots. Every model has a specification page that links its official source where one exists, and the site offers search, filters, side-by-side comparison and a guided finder in ${languages} languages.

## Main Pages

- [Homepage](${SITE_URL}/): Searchable, filterable catalog of all robots.
- [Wheeled and dual-arm robots](${SITE_URL}/market/2026-12/): December 2026 market updates, trials, commercial availability and primary sources.
- [Robot Finder](${SITE_URL}/finder/): Guided recommendation by purpose, budget and specs.
- [Brands & Companies](${SITE_URL}/brands/): Manufacturer profiles with their product lines, also listed A–Z at ${SITE_URL}/brands/letter/a/ through /brands/letter/z/.
- [Video demos](${SITE_URL}/videos/): Robot videos grouped by category with links to the models shown.
- [Directory Statistics](${SITE_URL}/stats/): Category, price and manufacturer statistics.
- [Shareable comparisons](${SITE_URL}/compare/): Compare two to four robots by model ID.

## Model comparisons

${pairs.map(({ name, path }) => `- [${name}](${SITE_URL}${path})`).join('\n')}

## Manufacturer locations

[Manufacturer atlas](${SITE_URL}/countries/). One sourced company location per included brand. These are selected profiles and do not establish production origin or local availability.

${atlas.map(({ name, path, members, robots }) => `- [${name}](${SITE_URL}${path}): ${members.length} brands, ${robots.length} catalog models.`).join('\n')}

## Open robotics and build guides

${openTopics.map(({ title, path, robots }) => `- [${title}](${SITE_URL}${path}): ${robots.length} models.`).join('\n')}

## Categories

${categoryLines.join('\n')}

## Subcategories

${subcategoryLines.join('\n')}

## Robot Pages

Each robot has a page at ${SITE_URL}/robot/<id>/ with manufacturer, price (with currency and qualifiers such as "starting at" or "estimated"), weight, size, battery life, runtime, degrees of freedom, payload, speed, IP rating, terrain, release date, official source link, images and video where available.

## Feeds & Data

- [Catalog JSON Lines](${SITE_URL}/catalog.jsonl): One UTF-8 JSON object per model. Match by id, follow url and brandUrl for canonical pages, and use specs for measurements with units. Source type and checkedAt apply to reviewed highlights. Missing fields are unknown. Preserve currency, conditions and qualifiers when comparing prices.
- [RSS: latest robots](${SITE_URL}/rss.xml)
- [RSS per category](${SITE_URL}/feed/humanoid.xml): replace the category slug for others.
- [Sitemap index](${SITE_URL}/sitemap-index.xml)
- [Image sitemap](${SITE_URL}/sitemap-images.xml)
- [GitHub repository](https://github.com/Huskynarr/robotics-directory): source code and CSV data.
`;
}

export function GET() {
  return new Response(buildLlmsTxt(), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
