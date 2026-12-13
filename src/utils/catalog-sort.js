import { RECOMMENDED_PRIORITY } from '../data/recommended-sort.js';

export const ROBOTS_PER_PAGE = 24;

// Ranks are looked up inside the sort comparator (thousands of calls per filter change),
// so compute each robot's rank once.
const recommendedRanks = new WeakMap();

function getRecommendedRank(robot) {
  let rank = recommendedRanks.get(robot);
  if (rank === undefined) {
    rank = computeRecommendedRank(robot);
    recommendedRanks.set(robot, rank);
  }
  return rank;
}

function computeRecommendedRank(robot) {
  const manufacturer = (robot.manufacturer || '').toLowerCase();
  const model = (robot.model || '').toLowerCase();
  const rank = RECOMMENDED_PRIORITY.findIndex((item) => {
    const itemManufacturer = item.manufacturer.toLowerCase();
    const itemModel = item.model?.toLowerCase();
    return manufacturer === itemManufacturer && (!itemModel || model === itemModel);
  });
  return rank === -1 ? Number.POSITIVE_INFINITY : rank;
}

export function compareNewest(a, b) {
  const ya = parseInt(a.releaseDate, 10);
  const yb = parseInt(b.releaseDate, 10);
  const va = Number.isFinite(ya) ? ya : -1;
  const vb = Number.isFinite(yb) ? yb : -1;
  if (va !== vb) return vb - va;
  return (b.__idx || 0) - (a.__idx || 0);
}

export function compareRecommended(a, b) {
  const rankA = getRecommendedRank(a);
  const rankB = getRecommendedRank(b);
  return rankA === rankB ? compareNewest(a, b) : rankA - rankB;
}
