import { extractYouTubeId } from '../utils/format.js';
import { CATEGORIES } from './categories.js';
import { getAllRobots } from './robots.js';

// A shared video can cover several models. Keep every detail link, but only
// render one player. The first model sets the section for a mixed demo.
export function getVideoGallery(robots = getAllRobots().allRobots) {
  const byVideo = new Map();
  let modelCount = 0;
  for (const robot of robots) {
    const id = extractYouTubeId(robot.video);
    if (!id) continue;
    if (!byVideo.has(id)) byVideo.set(id, { id, category: robot.category, robots: [] });
    byVideo.get(id).robots.push(robot);
    modelCount++;
  }
  const videos = Array.from(byVideo.values());
  const sections = CATEGORIES.map(({ id }) => ({
    id,
    videos: videos.filter((v) => v.category === id),
  })).filter((section) => section.videos.length);
  return { sections, modelCount, videoCount: videos.length };
}
