// Source access and ways of obtaining a robot are independent. In particular,
// a non-commercial print download does not qualify as open hardware.
export const SOURCE_FILTERS = ['open', 'hardware', 'software', 'both', 'restricted', 'unconfirmed'];
export const PROJECT_FILTERS = ['build', 'kit', 'buy', 'print', 'bom', 'ros2', 'lerobot'];

const openHardware = new Set([
  'CERN-OHL-W-2.0',
  'CERN-OHL-S-2.0',
  'CC-BY-SA-4.0',
  'Apache-2.0',
  'MIT',
]);

export function hardwareUse(license) {
  if (openHardware.has(license)) return 'allowed';
  if (license?.includes('-NC')) return 'restricted';
  return 'unknown';
}

export function matchesSource(project, filter) {
  if (!project) return false;
  const hardware = hardwareUse(project.hardware) === 'allowed';
  const software = Boolean(project.software);
  switch (filter) {
    case 'open':
      return hardware || software;
    case 'hardware':
      return hardware;
    case 'software':
      return software;
    case 'both':
      return hardware && software;
    case 'restricted':
      return hardwareUse(project.hardware) === 'restricted';
    case 'unconfirmed':
      return !hardware && !software;
    default:
      return false;
  }
}

export function matchesProject(project, filter) {
  return Boolean(
    project?.modes?.includes(filter) ||
    project?.support?.includes(filter) ||
    project?.files?.includes(filter),
  );
}

export function projectBadge(project) {
  const match = ['both', 'hardware', 'software'].find((key) => matchesSource(project, key));
  return match && `filters.source.${match}`;
}
