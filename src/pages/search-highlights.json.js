import { getAllRobots } from '../data/robots.js';
import { getProductInsights } from '../data/product-insights.js';

export function GET() {
  const highlights = {};
  for (const { id } of getAllRobots().allRobots) {
    const product = getProductInsights(id);
    if (product) highlights[id] = product.highlights;
  }
  return Response.json(highlights);
}
