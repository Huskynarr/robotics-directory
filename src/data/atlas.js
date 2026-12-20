import { getAllBrands } from './brands.js';
import { locations } from './brand-locations.js';
import { countries, countryPath } from './countries.js';
import { compareRecommended } from '../utils/catalog-sort.js';

export const sites = getAllBrands()
  .filter((b) => locations[b.id])
  .map((brand) => ({
    ...locations[brand.id],
    brand,
    categories: brand.catalogCategories,
    sample: [...brand.robots].filter((r) => r.image).sort(compareRecommended)[0] || brand.robots[0],
  }));
export const atlas = Object.keys(countries)
  .map((code) => {
    const members = sites
      .filter((site) => site.country === code)
      .sort(
        (a, b) =>
          b.brand.modelCount - a.brand.modelCount || a.brand.name.localeCompare(b.brand.name, 'en'),
      );
    const robots = members.flatMap((site) => site.brand.robots);
    const categories = [...new Set(robots.map((r) => r.category))].sort();
    return { code, path: countryPath(code), name: countries[code][0], members, robots, categories };
  })
  .sort((a, b) => b.members.length - a.members.length || b.robots.length - a.robots.length);
