import { getAllBrands } from './brands.js';

export const OTHER_LETTER = '0-9';

/** First Latin letter of a brand name (diacritics removed); digits and other scripts share one page. */
export function getBrandLetter(name) {
  const first = name.normalize('NFKD').replace(/\p{M}/gu, '').charAt(0).toUpperCase();
  return /^[A-Z]$/.test(first) ? first : OTHER_LETTER;
}

let cachedGroups;
/** Brand index pages, "0-9" first, then A–Z; letters without brands are omitted. */
export function getBrandLetterGroups() {
  if (cachedGroups) return cachedGroups;
  const byLetter = new Map();
  for (const brand of getAllBrands()) {
    const letter = getBrandLetter(brand.name);
    if (!byLetter.has(letter)) byLetter.set(letter, []);
    byLetter.get(letter).push(brand);
  }
  const order = [OTHER_LETTER, ...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'];
  cachedGroups = order
    .filter((letter) => byLetter.has(letter))
    .map((letter) => ({
      letter,
      slug: letter.toLowerCase(),
      label: letter === OTHER_LETTER ? '0–9 & other' : letter,
      brands: byLetter.get(letter),
    }));
  return cachedGroups;
}
