import { describe, expect, it } from 'vitest';
import { translations } from '../../src/data/translations.js';
import { en } from '../../src/data/translations-en.js';
import { SUPPORTED_LANGUAGES } from '../../src/data/languages.js';
import { GET, getStaticPaths } from '../../src/pages/i18n/[lang].json.js';

describe('per-language translation files', () => {
  it('lists exactly the languages that have tables, English first', () => {
    expect(SUPPORTED_LANGUAGES).toEqual(Object.keys(translations));
    expect(SUPPORTED_LANGUAGES[0]).toBe('en');
    expect(translations.en).toBe(en);
  });

  it('emits one file per language with strings and description fallbacks', async () => {
    expect(getStaticPaths()).toHaveLength(SUPPORTED_LANGUAGES.length);
    const data = await GET({ params: { lang: 'de' } }).json();
    expect(data.strings['app.title']).toBe(translations.de['app.title']);
    expect(Object.keys(data.descriptions).length).toBeGreaterThan(0);
  });
});
