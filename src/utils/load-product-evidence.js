const comparisonRequests = new Map();

function isRecord(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function validHighlights(texts) {
  return (
    Array.isArray(texts) && texts.length > 0 && texts.every((text) => typeof text === 'string')
  );
}

export async function loadSearchHighlights() {
  const response = await fetch('/search-highlights.json');
  if (!response.ok) throw new Error('Search highlights unavailable');
  const highlights = await response.json();
  if (!isRecord(highlights) || !Object.values(highlights).every(validHighlights))
    throw new Error('Invalid search highlights');
  return highlights;
}

// The same ID prefix groups related models in one cacheable static file.
export function comparisonPrefix(id) {
  return id.slice(0, 2);
}

function loadGroup(prefix) {
  if (!comparisonRequests.has(prefix)) {
    const request = fetch(`/comparison/${prefix}.json`)
      .then((response) => {
        if (!response.ok) throw new Error('Product evidence unavailable');
        return response.json();
      })
      .then((evidence) => {
        if (
          !isRecord(evidence?.products) ||
          !isRecord(evidence.specifications) ||
          !Object.values(evidence.products).every(
            (product) => validHighlights(product?.highlights) && Array.isArray(product.sources),
          )
        )
          throw new Error('Invalid product evidence');
        return evidence;
      })
      .catch((error) => {
        comparisonRequests.delete(prefix);
        throw error;
      });
    comparisonRequests.set(prefix, request);
  }
  return comparisonRequests.get(prefix);
}

export async function loadProductEvidence(robots) {
  const prefixes = new Set(robots.map(({ id }) => comparisonPrefix(id)));
  const groups = await Promise.all([...prefixes].map(loadGroup));
  return {
    products: Object.assign({}, ...groups.map((group) => group.products)),
    specifications: Object.assign({}, ...groups.map((group) => group.specifications)),
  };
}
