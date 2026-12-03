import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';
import { getAllBrands, isBrandIndexable } from './src/data/brands.js';
import { ROBOT_ID_ALIASES } from './src/data/robot-id-aliases.js';

const nonIndexableBrandPaths = new Set(
  getAllBrands()
    .filter((brand) => !isBrandIndexable(brand))
    .map((brand) => `/brands/${brand.id}/`),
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
};

export default defineConfig({
  site: 'https://robodirectory.huskynarr.de',
  output: 'static',
  redirects,
  integrations: [
    sitemap({
      filter: (page) => {
        const pathname = new URL(page).pathname;
        return (
          !nonIndexableBrandPaths.has(pathname) &&
          !Object.hasOwn(redirects, pathname.replace(/\/$/, ''))
        );
      },
      chunks: {
        models: (page) => (new URL(page.url).pathname.startsWith('/robot/') ? page : null),
        companies: (page) => {
          const pathname = new URL(page.url).pathname;
          return pathname.startsWith('/brands/') && pathname !== '/brands/' ? page : null;
        },
      },
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
});
