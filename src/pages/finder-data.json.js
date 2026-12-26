import { getAllRobots } from '../data/robots.js';

/** Slim catalog for the Robot Finder: only the fields its scoring and result cards need. */
export function GET() {
  const rows = getAllRobots().allRobots.map((r) => ({
    id: r.id,
    manufacturer: r.manufacturer,
    model: r.model,
    category: r.category,
    price: r.price || undefined,
    image: r.image || undefined,
    tagsArray: r.tagsArray || [],
    ageRange: r.ageRange || undefined,
    releaseDate: r.releaseDate || undefined,
  }));
  return new Response(JSON.stringify(rows), { headers: { 'Content-Type': 'application/json' } });
}
