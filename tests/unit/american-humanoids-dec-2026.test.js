import { describe, expect, it } from 'vitest';
import { getProductInsights } from '../../src/data/product-insights.js';
import { getAllRobots } from '../../src/data/robots.js';

const { allRobots } = getAllRobots();
const models = [
  ['tesla-optimus-v2-5', 'Tesla', 'Optimus V2.5'],
  ['foundation-phantom-mkii', 'Foundation', 'Phantom MKII'],
  ['ihmc-robotics-alex', 'IHMC Robotics', 'Alex'],
  ['roboligent-robin', 'Roboligent', 'Robin'],
  ['twolabs-tobi', 'Twolabs', 'Tobi'],
  ['robo-inc-robo-t1', 'Robo Inc.', 'ROBO-T1'],
];

describe('December 2026 humanoid additions', () => {
  it.each(models)('lists %s once with a named source', (id, manufacturer, model) => {
    const matches = allRobots.filter((robot) => robot.id === id);
    expect(matches).toHaveLength(1);
    expect(matches[0]).toMatchObject({ manufacturer, model, category: 'humanoid' });
    const evidence = getProductInsights(id);
    expect(evidence).toMatchObject({ manufacturer, model });
    expect(evidence.sources.map((source) => source.url)).toContain(matches[0].website);
  });

  it('keeps similarly named robots and previous versions as distinct entries', () => {
    expect(allRobots.map((robot) => robot.id)).toEqual(
      expect.arrayContaining([
        'tesla-optimus-gen-2',
        'foundation-phantom-mk1',
        'boardwalk-robotics-alex',
        'amazon-robin',
        ...models.map(([id]) => id),
      ]),
    );
  });
});
