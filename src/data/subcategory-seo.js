import { CATEGORIES } from './categories.js';

/**
 * Search-friendly names and URL slugs for subcategory landing pages
 * (/category/<category>/<slug>/). The short in-app labels ("Window", "Lawn Mower")
 * do not read as search queries, so each landing page gets an explicit heading.
 */
export const SUBCATEGORY_SEO = {
  'humanoid-personal': { slug: 'personal', name: 'Personal & Consumer Humanoid Robots' },
  'humanoid-research': { slug: 'research', name: 'Research Humanoid Robots' },
  'humanoid-industrial': { slug: 'industrial', name: 'Industrial Humanoid Robots' },
  'humanoid-prototype': { slug: 'prototypes', name: 'Prototype & Concept Humanoid Robots' },
  'quadruped-pet': { slug: 'pet-robot-dogs', name: 'Pet & Companion Robot Dogs' },
  'quadruped-research': { slug: 'research', name: 'Research Quadruped Robots' },
  'quadruped-industrial': { slug: 'industrial', name: 'Industrial Inspection Robot Dogs' },
  'quadruped-entertainment': { slug: 'toy-robot-dogs', name: 'Toy & Entertainment Robot Dogs' },
  'companion-assistant': { slug: 'assistant', name: 'Assistant Companion Robots' },
  'companion-therapeutic': { slug: 'therapeutic', name: 'Therapeutic Companion Robots' },
  'companion-toy': { slug: 'toy-robots', name: 'Toy Companion Robots' },
  'companion-social': { slug: 'social-robots', name: 'Social Robots' },
  'cleaning-vacuum': { slug: 'robot-vacuums', name: 'Robot Vacuums' },
  'cleaning-vacuummop': { slug: 'robot-vacuum-mop', name: 'Robot Vacuum & Mop Combos' },
  'cleaning-mop': { slug: 'robot-mops', name: 'Robot Mops' },
  'cleaning-window': { slug: 'window-cleaning-robots', name: 'Window Cleaning Robots' },
  'cleaning-commercial': { slug: 'commercial-cleaning', name: 'Commercial Cleaning Robots' },
  'cleaning-specialty': { slug: 'specialty', name: 'UV, Air & Specialty Cleaning Robots' },
  'outdoor-lawn': { slug: 'robotic-lawn-mowers', name: 'Robotic Lawn Mowers' },
  'outdoor-pool': { slug: 'robotic-pool-cleaners', name: 'Robotic Pool Cleaners' },
  'outdoor-exoskeleton': { slug: 'exoskeletons', name: 'Outdoor Exoskeletons' },
  'outdoor-garden': { slug: 'garden-snow', name: 'Garden & Snow Removal Robots' },
  'educational-coding': { slug: 'coding-robots', name: 'Coding Robots for Education' },
  'educational-drones': { slug: 'drones', name: 'Educational Drones' },
  'educational-young': { slug: 'ages-4-8', name: 'Educational Robots for Kids Aged 4–8' },
  'educational-intermediate': { slug: 'ages-8-14', name: 'Educational Robots for Ages 8–14' },
  'educational-advanced': { slug: 'ages-12-plus', name: 'Advanced Educational Robots (12+)' },
  'smarthome-kitchen': { slug: 'kitchen-robots', name: 'Kitchen & Cooking Robots' },
  'smarthome-security': { slug: 'security-robots', name: 'Home Security Robots' },
  'smarthome-assistant': { slug: 'home-assistants', name: 'Home Assistant Robots' },
  'smarthome-utility': { slug: 'utility', name: 'Home Utility & Delivery Robots' },
  'arm-dev': { slug: 'desktop', name: 'Desktop Robot Arms for Makers & Education' },
  'arm-industrial': { slug: 'industrial-cobots', name: 'Industrial Robot Arms & Cobots' },
  'arm-service': { slug: 'service', name: 'Service Robot Arms: Barista, Chef & Kiosk' },
  'commercial-manufacturing': {
    slug: 'manufacturing-welding',
    name: 'Manufacturing & Welding Robots',
  },
  'commercial-mobility': {
    slug: 'passenger-mobility',
    name: 'Autonomous Passenger Mobility Robots',
  },
  'commercial-ev-charging': { slug: 'ev-charging', name: 'EV Charging Robots' },
  'commercial-logistics': { slug: 'logistics-delivery', name: 'Logistics & Delivery Robots' },
  'commercial-retail': { slug: 'retail-inventory', name: 'Retail & Inventory Robots' },
  'commercial-food-service': { slug: 'food-service', name: 'Food Service & Cooking Robots' },
  'commercial-construction': { slug: 'construction', name: 'Construction Robots' },
  'commercial-marine': { slug: 'marine-underwater', name: 'Underwater & Marine Robots' },
  'commercial-inspection': { slug: 'inspection-security', name: 'Inspection & Security Robots' },
  'commercial-maintenance': { slug: 'municipal', name: 'Municipal Maintenance Robots' },
  'commercial-healthcare': {
    slug: 'medical-rehabilitation',
    name: 'Medical & Rehabilitation Robots',
  },
  'commercial-workplace': { slug: 'workplace-assistance', name: 'Workplace Assistance Robots' },
  'commercial-agriculture': { slug: 'agriculture', name: 'Agricultural Robots' },
  'commercial-telepresence': { slug: 'telepresence', name: 'Telepresence Robots' },
  'commercial-reception': { slug: 'reception-guide', name: 'Reception & Guide Robots' },
  'commercial-research': {
    slug: 'research-platforms',
    name: 'Mobile Manipulation Research Platforms',
  },
  'commercial-aerial': { slug: 'drones-aerial', name: 'Commercial Drones & Aerial Robots' },
};

/** Landing pages need at least this many models to be worth indexing. */
export const MIN_INDEXABLE_SUBCATEGORY_SIZE = 3;

/** URL path of a subcategory landing page, or null when the subcategory has none. */
export function getSubcategoryPath(categoryId, subcategoryId) {
  const seo = SUBCATEGORY_SEO[subcategoryId];
  return seo ? `/category/${categoryId}/${seo.slug}/` : null;
}

/** Every subcategory that has a landing page, with its category. */
export function getSubcategoryLandingPages() {
  return CATEGORIES.flatMap((cat) =>
    (cat.subcategories || [])
      .filter((sub) => SUBCATEGORY_SEO[sub.id])
      .map((sub) => ({ cat, sub, ...SUBCATEGORY_SEO[sub.id] })),
  );
}
