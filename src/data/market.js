import review from '../../data/market/2026-12.json';
import { getAllRobots } from './robots.js';

export const marketPath = '/market/2026-12/';
export const marketDate = review.checkedAt;
const catalog = new Map(getAllRobots().allRobots.map((robot) => [robot.id, robot]));
const byRobot = new Map();

export const marketEntries = review.entries.map(({ robotIds, ...item }) => {
  const robots = robotIds.map((id) => {
    const robot = catalog.get(id);
    if (!robot || byRobot.has(id)) throw new Error(`Invalid or repeated market entry: ${id}`);
    byRobot.set(id, item);
    return robot;
  });
  return { ...item, robots };
});

export function getMarketNote(id) {
  return byRobot.get(id);
}

export function formatMarketDate(value) {
  const hasDay = value.length === 10;
  return new Date(value).toLocaleDateString('en-GB', {
    day: hasDay ? 'numeric' : undefined,
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
}
