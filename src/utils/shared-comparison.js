export const MAX_COMPARE = 4;
export function parseComparison(value) {
  const ids = value?.split(',') || [];
  if (
    ids.length < 2 ||
    ids.length > MAX_COMPARE ||
    new Set(ids).size !== ids.length ||
    ids.some((id) => !id || id !== id.trim())
  )
    return [];
  return ids;
}

export function comparisonUrl(ids, lang) {
  const params = new URLSearchParams({ models: ids.join(',') });
  if (lang && lang !== 'en') params.set('lang', lang);
  return '/compare/?' + params;
}
