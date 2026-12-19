export function normalizeRobotSearch(value) {
  const lower = String(value || '').toLowerCase();
  if (!/[^\x20-\x7e]|-| {2}/.test(lower)) return lower.trim();
  return lower
    .normalize('NFKD')
    .replace(/\p{M}/gu, '')
    .replace(/ß/g, 'ss')
    .replace(/[‐‑–—-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

// Catalog records and highlight arrays are immutable for the life of a page.
// Keep their normalized forms across keystrokes, including late-arriving highlights.
const catalogFields = new WeakMap();
const highlightFields = new WeakMap();

function getCatalogFields(robot) {
  if (!catalogFields.has(robot)) {
    const name = `${robot.manufacturer || ''} ${robot.model || ''}`;
    catalogFields.set(
      robot,
      [name, robot.description, ...(robot.tagsArray || [])].map(normalizeRobotSearch),
    );
  }
  return catalogFields.get(robot);
}

function getHighlightFields(highlights) {
  if (!highlightFields.has(highlights))
    highlightFields.set(highlights, highlights.map(normalizeRobotSearch));
  return highlightFields.get(highlights);
}

export function matchRobotSearch(robot, normalized, highlights) {
  if (!normalized || getCatalogFields(robot).some((text) => text.includes(normalized)))
    return { kind: 'catalog' };
  if (!Array.isArray(highlights)) return null;
  const index = getHighlightFields(highlights).findIndex((text) => text.includes(normalized));
  return index < 0 ? null : { kind: 'highlight', highlight: highlights[index] };
}

export function getRobotSearchMatch(robot, query, product) {
  return matchRobotSearch(robot, normalizeRobotSearch(query), product?.highlights);
}

// Give input, navigation and paint a turn while preparing the first search.
// Subsequent queries reuse these fields synchronously.
async function prepareFields(records, prepare) {
  let deadline = performance.now() + 16;
  for (const record of records) {
    prepare(record);
    if (performance.now() >= deadline) {
      if (globalThis.scheduler?.yield) await globalThis.scheduler.yield();
      else await new Promise((resolve) => setTimeout(resolve, 0));
      deadline = performance.now() + 16;
    }
  }
}

export function prepareCatalogSearch(robots) {
  return prepareFields(robots, getCatalogFields);
}

export function prepareHighlightSearch(highlights) {
  return prepareFields(Object.values(highlights), getHighlightFields);
}
