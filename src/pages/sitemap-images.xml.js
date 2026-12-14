import { getAllRobots } from '../data/robots.js';
import { SITE_URL } from '../config/site.js';
import { getRobotImageUrl } from '../utils/seo.js';

function xmlEscape(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function GET() {
  const { allRobots } = getAllRobots();
  const entries = allRobots
    .flatMap((robot) => {
      const imgLoc = getRobotImageUrl(robot.image);
      if (!imgLoc) return [];
      const loc = `${SITE_URL}/robot/${robot.id}/`;
      return [
        `  <url>
    <loc>${xmlEscape(loc)}</loc>
    <image:image>
      <image:loc>${xmlEscape(imgLoc)}</image:loc>
    </image:image>
  </url>`,
      ];
    })
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${entries}
</urlset>`;

  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
}
