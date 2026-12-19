import { getAllRobots } from '../../data/robots.js';
import { getComparisonEvidence } from '../../data/comparison-evidence.js';
import { comparisonPrefix } from '../../utils/load-product-evidence.js';

export function getStaticPaths() {
  const evidence = getComparisonEvidence();
  const groups = new Map();
  // Include models with no reviews, so their comparison still gets a valid response.
  for (const { id } of getAllRobots().allRobots) {
    const prefix = comparisonPrefix(id);
    if (!groups.has(prefix)) groups.set(prefix, { products: {}, specifications: {} });
    const group = groups.get(prefix);
    if (evidence.products[id]) group.products[id] = evidence.products[id];
    if (evidence.specifications[id]) group.specifications[id] = evidence.specifications[id];
  }
  return Array.from(groups, ([prefix, props]) => ({ params: { prefix }, props }));
}

export function GET({ props }) {
  return Response.json(props);
}
