// These filters overlap. A two-arm robot may have a fixed or a mobile base.
const humanoid = (robot) => robot.category === 'humanoid' || robot.tagsArray.includes('humanoid');
export const ROBOT_FORMS = {
  wheeled: (robot) => humanoid(robot) && robot.tagsArray.includes('wheeled'),
  stationary: (robot) =>
    robot.tagsArray.includes('stationary') &&
    (humanoid(robot) || robot.tagsArray.includes('dual-arm')),
  torso: (robot) => robot.tagsArray.includes('upper-body'),
  'dual-arm': (robot) => robot.tagsArray.includes('dual-arm'),
  mobile: (robot) =>
    robot.tagsArray.includes('mobile-manipulator') ||
    (robot.tagsArray.includes('mobile-manipulation') && !robot.tagsArray.includes('stationary')),
  modular: (robot) => humanoid(robot) && robot.tagsArray.includes('modular'),
  bipedal: (robot) =>
    humanoid(robot) && (robot.tagsArray.includes('bipedal') || robot.tagsArray.includes('biped')),
};
