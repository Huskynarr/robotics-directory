import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';
import { getAllBrands, isBrandIndexable } from './src/data/brands.js';
import { ROBOT_ID_ALIASES } from './src/data/robot-id-aliases.js';
import { SITE_URL } from './src/config/site.js';
import { getSubcategoryRobots } from './src/data/category-counts.js';
import {
  getSubcategoryLandingPages,
  getSubcategoryPath,
  MIN_INDEXABLE_SUBCATEGORY_SIZE,
} from './src/data/subcategory-seo.js';

const nonIndexableBrandPaths = new Set(
  getAllBrands()
    .filter((brand) => !isBrandIndexable(brand))
    .map((brand) => `/brands/${brand.id}/`),
);

const nonIndexableSubcategoryPaths = new Set(
  getSubcategoryLandingPages()
    .filter(
      ({ cat, sub }) =>
        getSubcategoryRobots(cat.id, sub.id).length < MIN_INDEXABLE_SUBCATEGORY_SIZE,
    )
    .map(({ cat, sub }) => getSubcategoryPath(cat.id, sub.id)),
);

const redirects = {
  ...Object.fromEntries(
    Object.entries(ROBOT_ID_ALIASES).map(([oldId, newId]) => [
      `/robot/${oldId}`,
      `/robot/${newId}/`,
    ]),
  ),
  '/brands/gaussian-robotics': '/brands/gausium-robotics/',
  '/brands/catalog-gobe-robots-d1e43fc49501': '/brands/gobe-robots/',
  '/brands/catalog-kubo-education-15053e87331f': '/brands/kubo-education/',
  '/brands/catalog-mecademic-1849f4f96590': '/brands/mecademic/',
  '/brands/catalog-indigo-europe-8301e774037a': '/brands/clevon/',
  '/brands/catalog-honda-79f4f7589726': '/brands/honda-global/',
  '/brands/catalog-ambrogio-e5b65758b4ba': '/brands/ambrogio/',
  '/brands/catalog-whalesbot-5d556098a7e5': '/brands/whalesbot/',
  '/brands/catalog-abz-innovation-a5d45c36b020': '/brands/abz-innovation/',
  '/brands/catalog-xlean-02909acba63c': '/brands/xlean-robotics/',
};

export default defineConfig({
  site: SITE_URL,
  output: 'static',
  redirects,
  integrations: [
    sitemap({
      filter: (page) => {
        const pathname = new URL(page).pathname;
        return (
          !nonIndexableBrandPaths.has(pathname) &&
          !nonIndexableSubcategoryPaths.has(pathname) &&
          !Object.hasOwn(redirects, pathname.replace(/\/$/, ''))
        );
      },
      chunks: {
        models: (page) => (new URL(page.url).pathname.startsWith('/robot/') ? page : null),
        companies: (page) => {
          const pathname = new URL(page.url).pathname;
          return /^\/brands\/[^/]+\/$/.test(pathname) ? page : null;
        },
      },
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
    // The Content Security Policy only allows fonts from our own files, not data: URLs.
    build: { assetsInlineLimit: (file) => (/\.woff2?$/.test(file) ? false : undefined) },
    // Astro leaves its own `cookie` dependency external in the prerender bundle. pnpm does not
    // hoist it, so Node could pick up an unrelated older copy from a parent directory.
    environments: { prerender: { resolve: { noExternal: ['cookie'] } } },
  },
});
