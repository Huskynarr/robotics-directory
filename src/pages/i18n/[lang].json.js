import { translations } from '../../data/translations.js';
import { descriptions } from '../../data/descriptions.js';

/** One file per UI language, fetched by the browser only when that language is chosen. */
export function getStaticPaths() {
  return Object.keys(translations).map((lang) => ({ params: { lang } }));
}

export function GET({ params }) {
  const { lang } = params;
  const robotDescriptions = Object.fromEntries(
    Object.entries(descriptions)
      .map(([id, entry]) => [id, entry[lang] || entry.en])
      .filter(([, text]) => text),
  );
  return new Response(
    JSON.stringify({ strings: translations[lang], descriptions: robotDescriptions }),
    { headers: { 'Content-Type': 'application/json; charset=utf-8' } },
  );
}
