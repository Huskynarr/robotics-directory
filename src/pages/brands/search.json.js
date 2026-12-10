import { getAllBrands, getBrandSearchText } from '../../data/brands.js';
import { CATEGORY_LABELS } from '../../data/categories.js';

/**
 * Search index for /brands/, fetched only once someone searches.
 * Row: [id, name, modelCount, aliases, source categories, catalog category labels, search text].
 */
export function GET() {
  const rows = getAllBrands().map((brand) => [
    brand.id,
    brand.name,
    brand.modelCount,
    brand.aliases,
    brand.categories,
    brand.catalogCategories.map((category) => CATEGORY_LABELS[category] || category),
    getBrandSearchText(brand),
  ]);
  return new Response(JSON.stringify(rows), {
    headers: { 'Content-Type': 'application/json' },
  });
}
