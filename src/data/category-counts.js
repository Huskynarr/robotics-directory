import { CATEGORIES } from './categories.js';
import { getAllRobots } from './robots.js';
import { matchesSubcategoryFilter } from './subcategory-filters.js';
import { getSubcategoryPath } from './subcategory-seo.js';

let cache;

/**
 * Robots per category and subcategory, computed once per build. The header renders
 * these counts on every page, so recomputing them per page cost minutes of build time.
 */
export function getCategoryRobotGroups() {
  if (cache) return cache;
  const { allRobots } = getAllRobots();
  cache = new Map(
    CATEGORIES.map((cat) => {
      const robots = allRobots.filter((r) => r.category === cat.id);
      const subcategories = new Map(
        (cat.subcategories || []).map((sub) => [
          sub.id,
          robots.filter((r) => matchesSubcategoryFilter(r, sub.filter)),
        ]),
      );
      return [cat.id, { robots, subcategories }];
    }),
  );
  return cache;
}

/** Robots of one subcategory (empty when unknown). */
export function getSubcategoryRobots(categoryId, subcategoryId) {
  return getCategoryRobotGroups().get(categoryId)?.subcategories.get(subcategoryId) || [];
}

let navigationCache;

/** Categories with model counts and landing-page links, as the header menus show them. */
export function getNavigationCategories() {
  if (navigationCache) return navigationCache;
  const groups = getCategoryRobotGroups();
  navigationCache = CATEGORIES.map((cat) => {
    const group = groups.get(cat.id);
    const subcategories = (cat.subcategories || []).map((sub) => ({
      ...sub,
      count: group?.subcategories.get(sub.id)?.length || 0,
      href: getSubcategoryPath(cat.id, sub.id) || `/?category=${cat.id}&sub=${sub.id}`,
    }));
    return { ...cat, totalCount: group?.robots.length || 0, subcategories };
  });
  return navigationCache;
}
