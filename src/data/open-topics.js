import { getAllRobots } from './robots.js';
import { applyAdvancedRobotFilters } from '../utils/robot-filters.js';
import { en } from './translations-en.js';

const definitions = [
  ['open-source-robots', 'all', { source: 'open' }, 'uc-berkeley-berkeley-humanoid-lite'],
  [
    'open-source-humanoids',
    'humanoids',
    { source: 'open', category: 'humanoid' },
    'stanford-university-toddlerbot',
  ],
  [
    'open-source-robotic-arms',
    'arms',
    { source: 'open', category: 'robotic-arm' },
    'seeed-studio-rebot-arm-b601-dm',
  ],
  ['3d-printable-robots', 'printable', { project: 'print' }, 'the-robot-studio-so-101'],
  ['diy-robots', 'diy', { project: 'build' }, 'rice-university-xlerobot'],
  ['ros2-robots', 'ros2', { project: 'ros2' }, 'hands-on-robotics-pupper-v3'],
  [
    'lerobot-compatible-robots',
    'lerobot',
    { project: 'lerobot' },
    'university-of-illinois-urbana-champaign-lekiwi',
  ],
];

const { allRobots } = getAllRobots();

export const openTopics = definitions.map(([slug, key, filters, featuredId]) => {
  const robots = applyAdvancedRobotFilters(allRobots, filters)
    .filter((r) => !filters.category || r.category === filters.category)
    .sort((a, b) => a.model.localeCompare(b.model, 'en'));
  const featured = robots.find((r) => r.id === featuredId);
  if (!featured) throw new Error(`Missing reference model for ${slug}`);
  const titleKey = key === 'all' ? 'open.title' : 'open.' + key;
  const introKey = 'open.intro.' + key;
  return {
    slug,
    path: '/' + slug + '/',
    key,
    titleKey,
    title: en[titleKey],
    introKey,
    description: en[introKey],
    catalog: '/?' + new URLSearchParams(filters),
    robots,
    featured,
  };
});
