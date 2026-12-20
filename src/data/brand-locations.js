import { readFileSync } from 'node:fs';
import { countries } from './countries.js';

const review = JSON.parse(readFileSync('data/brand-locations.json', 'utf8'));
export const locations = review.locations;
export const locationDate = review.checkedAt;

export function locationTerms(site) {
  if (!site) return '';
  const [en, de] = countries[site.country];
  const alias = {
    München: 'Munich',
    Köln: 'Cologne',
    Wien: 'Vienna',
    Zürich: 'Zurich',
    Kraków: 'Cracow',
  }[site.city];
  return [site.city, alias, en, de].filter(Boolean).join(' ');
}
