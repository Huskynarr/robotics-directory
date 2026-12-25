import { SITE_NAME, SITE_URL } from '../config/site.js';
import { getPriceValue, resolveImagePath } from './format.js';

const MAX_TITLE_LENGTH = 70;
const MAX_DESCRIPTION_LENGTH = 160;

const hasText = (value) => Boolean(value && value.trim() && value.trim() !== 'N/A');

/**
 * Product name as people search for it: "Unitree G1", but "Figure 02" rather than
 * "Figure Figure 02" when the model already carries the maker's name.
 */
export function getRobotDisplayName(robot) {
  const manufacturer = (robot.manufacturer || '').trim();
  const model = (robot.model || '').trim();
  if (!manufacturer) return model;
  if (
    model.toLowerCase() === manufacturer.toLowerCase() ||
    model.toLowerCase().startsWith(`${manufacturer.toLowerCase()} `)
  )
    return model;
  return `${manufacturer} ${model}`.trim();
}

/** Cut text to a snippet-sized length on a word boundary. */
export function truncateForSnippet(text, maxLength = MAX_DESCRIPTION_LENGTH) {
  const clean = String(text || '')
    .replace(/\s+/g, ' ')
    .trim();
  if (clean.length <= maxLength) return clean;
  const cut = clean.slice(0, maxLength - 1);
  const lastSpace = cut.lastIndexOf(' ');
  const base = lastSpace > maxLength * 0.6 ? cut.slice(0, lastSpace) : cut;
  return `${base.replace(/[\s,;:.–-]+$/, '')}…`;
}

/**
 * Search title for a robot page, matching "<model> specs" / "<model> price" queries.
 * Falls back to shorter forms so long model names stay inside the visible title width.
 */
export function buildRobotPageTitle(robot, categoryLabel) {
  const name = getRobotDisplayName(robot);
  const hasPrice = Number.isFinite(getPriceValue(robot.price));
  const specs = hasPrice ? 'Specs & Price' : 'Specs & Comparison';
  const candidates = [
    `${name}: ${categoryLabel} ${specs} | ${SITE_NAME}`,
    `${name} ${specs} | ${SITE_NAME}`,
    `${name} – ${categoryLabel} | ${SITE_NAME}`,
    `${name} | ${SITE_NAME}`,
    `${name} Specs`,
  ];
  return candidates.find((title) => title.length <= MAX_TITLE_LENGTH) || candidates.at(-1);
}

/** Meta description for a robot page, kept within the snippet length. */
export function buildRobotPageDescription(robot, categoryLabel) {
  const name = getRobotDisplayName(robot);
  if (hasText(robot.description)) {
    const snippet = truncateForSnippet(robot.description);
    if (!name || snippet.toLowerCase().includes(name.toLowerCase())) return snippet;
    return truncateForSnippet(`${name} – ${robot.description}`);
  }
  return truncateForSnippet(
    `${name} ${categoryLabel.toLowerCase()} by ${robot.manufacturer}: price, weight, battery life and full specifications. Compare it with similar robots.`,
  );
}

/** Share and sitemap metadata require an absolute URL for a real product image. */
export function getRobotImageUrl(image) {
  if (!image?.trim()) return undefined;
  try {
    const url = new URL(resolveImagePath(image), SITE_URL);
    if (!['https:', 'http:'].includes(url.protocol)) return undefined;
    if (/\/(image-not-found\.webp|placeholder\.svg)$/i.test(url.pathname)) return undefined;
    return url.href;
  } catch {
    return undefined;
  }
}

// A reference article or syndicated announcement describes the product but
// is not its official site. Use the same distinction for links and JSON-LD.
const publishers = new Map([
  ['ithome.com', 'IT Home'],
  ['m.ithome.com', 'IT Home'],
  ['cbgc.scol.com.cn', 'Sichuan Daily'],
  ['gkzhan.com', 'Intelligent Manufacturing Network'],
  ['zhineng518.com', 'Zhineng 518'],
  ['hackster.io', 'Hackster.io'],
  ['mk.co.kr', 'Maeil Business Newspaper'],
  ['iicnet.cn', 'IICNet'],
  ['bjnews.com.cn', 'The Beijing News'],
  ['thepaper.cn', 'The Paper'],
  ['autonews.gasgoo.com', 'Gasgoo'],
  ['m.cnfin.com', 'China Financial Information Network'],
  ['tools.prnewswire.com', 'PR Newswire'],
  ['robotsguide.com', 'IEEE Robots Guide'],
  ['spectrum.ieee.org', 'IEEE Spectrum'],
  ['techcrunch.com', 'TechCrunch'],
  ['prnewswire.com', 'PR Newswire'],
  ['presseportal.de', 'Presseportal'],
  ['globenewswire.com', 'GlobeNewswire'],
  ['finance.sina.com.cn', 'Sina Finance'],
  ['m.leiphone.com', 'Leiphone'],
  ['ifanr.com', 'ifanr'],
  ['163.com', 'NetEase'],
  ['tech.ifeng.com', 'iFeng'],
  ['interestingengineering.com', 'Interesting Engineering'],
  ['absolutegeeks.com', 'Absolute Geeks'],
  ['stdaily.com', 'Science and Technology Daily'],
  ['fonearena.com', 'Fone Arena'],
  ['markets.financialcontent.com', 'FinancialContent'],
  ['finance.yahoo.com', 'Yahoo Finance'],
  ['news.qq.com', 'Tencent News'],
  ['vrtuoluo.cn', 'VR Tuoluo'],
  ['hainan.ifeng.com', 'iFeng'],
  ['citnews.com.cn', 'CIT News'],
  ['sohu.com', 'Sohu'],
  ['stock.10jqka.com.cn', '10jqka'],
  ['interestingengineering.com', 'Interesting Engineering'],
  ['newatlas.com', 'New Atlas'],
  ['roboticsandautomationnews.com', 'Robotics & Automation News'],
  ['blooloop.com', 'blooloop'],
  ['techedgeai.com', 'TechEdge AI'],
  ['robotics247.com', 'Robotics 24/7'],
  ['theaiinsider.tech', 'The AI Insider'],
  ['tek.sapo.pt', 'SAPO TEK'],
  ['eurekalert.org', 'EurekAlert!'],
  ['contoterzista.edagricole.it', 'Il Contoterzista'],
  ['fortuneita.com', 'Fortune Italia'],
]);

export function getReferencePublisher(website) {
  if (!website || !URL.canParse(website)) return null;
  const host = new URL(website).hostname.replace(/^www\./, '');
  if (host === 'wikipedia.org' || host.endsWith('.wikipedia.org')) return 'Wikipedia';
  return publishers.get(host) ?? null;
}
