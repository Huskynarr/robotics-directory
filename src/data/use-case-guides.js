export const USE_CASE_GUIDES = [
  {
    id: 'home',
    title: 'Robots for Home and Garden',
    intro:
      'Compare robots for everyday household tasks, from vacuuming and window cleaning to mowing lawns and cleaning pools.',
    types: [
      'cleaning-vacuummop',
      'cleaning-window',
      'outdoor-lawn',
      'outdoor-pool',
      'smarthome-kitchen',
    ],
    checks: [
      'For indoor cleaning, check floor compatibility, threshold clearance and the space required around the dock.',
      'For robotic mowers, compare supported lawn size and slopes, and check whether setup requires a boundary wire or a positioning antenna.',
      'For pool cleaners, check compatible surfaces and whether the robot covers the floor, walls and waterline.',
    ],
  },
  {
    id: 'education',
    title: 'Robots for Schools and Coding',
    intro:
      'Explore classroom robots by age group and coding experience, from screen-free activities to programming and robotics projects.',
    types: [
      'educational-young',
      'educational-intermediate',
      'educational-advanced',
      'educational-coding',
      'educational-drones',
    ],
    checks: [
      'Match the programming interface to the lesson. Check support for screen-free commands, block coding or text-based languages.',
      'Check classroom device compatibility and whether students need an account or an internet connection to run activities.',
      'Plan for charging, shared kits and replacement parts across a full class.',
    ],
  },
  {
    id: 'industry',
    title: 'Robots for Industrial Automation',
    intro:
      'Explore robots for material handling, production, facility inspection and commercial cleaning.',
    types: [
      'commercial-logistics',
      'arm-industrial',
      'commercial-manufacturing',
      'quadruped-industrial',
      'cleaning-commercial',
    ],
    checks: [
      'For material handling, compare payload, lift height and required aisle width against your loads and facility layout.',
      'For robot arms, check reach and repeatability with the planned tool and workpiece.',
      'Ask suppliers which controllers, fleet management tools and interfaces are included, and which require a separate integration.',
    ],
  },
];
