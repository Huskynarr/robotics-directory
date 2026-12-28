export function escapeHTML(str) {
  if (str == null) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

export function fetchAllRobots() {
  return window.__ROBOTS_DATA__ || [];
}

let robotsDataRequest;

/**
 * Load the full catalog when search, filters, pagination, comparison or favorites need it.
 */
export function loadAllRobots() {
  if (window.__ROBOTS_DATA__) return Promise.resolve(window.__ROBOTS_DATA__);
  const url = window.__CATALOG_DATA_URL__;
  if (!url) return Promise.resolve([]);
  robotsDataRequest ||= new Promise((resolve) => {
    const script = document.createElement('script');
    script.src = url;
    const finish = () => {
      if (!window.__ROBOTS_DATA__?.length) robotsDataRequest = undefined;
      script.remove();
      resolve(window.__ROBOTS_DATA__ || []);
    };
    script.onload = finish;
    script.onerror = finish;
    document.head.append(script);
  });
  return robotsDataRequest;
}

/**
 * Slugify a string into a URL-friendly token.
 */
export function slugify(str) {
  return String(str)
    .toLowerCase()
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/ß/g, 'ss')
    .replace(/\+/g, ' plus ')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/**
 * Create a URL-friendly ID from a robot's manufacturer and model.
 */
export function createRobotId(robot) {
  if (!robot || !robot.manufacturer || !robot.model) return 'unknown-robot';
  return slugify(`${robot.manufacturer} ${robot.model}`);
}

/**
 * Resolve an image path to an absolute URL.
 */
export function resolveImagePath(imageValue) {
  if (!imageValue || imageValue.trim() === '') return '/images/placeholder.svg';
  const trimmed = imageValue.trim();
  if (/^(https?:)?\/\//.test(trimmed) || trimmed.startsWith('data:')) return trimmed;
  if (trimmed.startsWith('/')) return trimmed;
  if (trimmed.startsWith('images/')) return '/' + trimmed;
  return `/images/${trimmed}`;
}

/**
 * Format a price string with locale-aware number formatting.
 * @param {string} raw - Raw price string from CSV
 * @param {string} lang - Language code (en, de, fr, es, zh)
 * @param {function} t - Translation function
 */
export function formatPrice(raw, lang = 'en', t = (k, fb) => fb || k) {
  if (!raw || typeof raw !== 'string') return '\u2013';
  const s = raw.trim();
  const lower = s.toLowerCase();

  if (lower === 'on request' || lower === 'auf anfrage' || lower === 'sur demande')
    return t('price.onRequest', 'On request');
  if (lower.includes('not disclosed')) return t('price.notDisclosed', 'Not disclosed');
  if (lower.includes('prototype')) return t('price.prototype', 'Prototype');
  if (lower.includes('discontinued')) return t('price.discontinued', 'Discontinued');

  const match = s.match(/^(~?)\s*([$€])?\s*([\d,.\s]+)\s*(USD|EUR)?\s*(\(.*\))?$/i);
  if (!match) return s;

  const isApprox = match[1] === '~';
  const num = parseFloat(match[3].replace(/[,\s]/g, ''));
  if (isNaN(num)) return s;

  const symbolCurrency = match[2] === '€' ? 'EUR' : match[2] === '$' ? 'USD' : null;
  const currency = (match[4] || symbolCurrency || 'USD').toUpperCase();
  const suffix = match[5] || '';
  const locale = lang || 'en';

  let formatted;
  try {
    formatted = new Intl.NumberFormat(locale, {
      style: 'currency',
      currency,
      currencyDisplay: 'code',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(num);
  } catch {
    formatted = new Intl.NumberFormat(locale).format(num) + ' ' + currency;
  }

  let result = '';
  if (isApprox) result += t('price.approx', '~') + ' ';
  result += formatted;

  if (suffix) {
    if (suffix.toLowerCase().includes('estimated')) {
      result += ' (' + t('price.estimated', 'estimated') + ')';
    } else {
      result += ' ' + suffix;
    }
  }
  return result;
}

/**
 * Format a spec value with locale-aware decimal handling.
 */
export function formatSpec(raw, lang = 'en') {
  if (!raw || typeof raw !== 'string') return raw || '\u2013';
  let sep;
  try {
    const parts = new Intl.NumberFormat(lang).formatToParts(1.1);
    sep = parts.find((p) => p.type === 'decimal')?.value || '.';
  } catch {
    return raw;
  }
  if (sep === '.') return raw;
  return raw.replace(/(\d)\.(\d)/g, `$1${sep}$2`);
}

/**
 * Extract a numeric price value for sorting/filtering.
 */
export function getPriceValue(price) {
  if (!price || typeof price !== 'string') return Infinity;
  if (/not disclosed|on request|prototype|discontinued/i.test(price)) return Infinity;
  const amount = price.match(
    /(?:[$€]|\b(?:USD|EUR)\b)\s*(\d+(?:,\d{3})*(?:\.\d+)?)|(\d+(?:,\d{3})*(?:\.\d+)?)\s*(?:USD|EUR)\b/i,
  );
  const leading = price.match(/^~?\s*(\d+(?:,\d{3})*(?:\.\d+)?)/);
  const range = /^~?\s*\d+(?:,\d{3})*(?:\.\d+)?\s*(?:[-–—]|to)\s*\d/i.test(price);
  const value = range ? leading?.[1] : amount?.[1] || amount?.[2] || leading?.[1];
  if (!value) return Infinity;
  const numeric = Number(value.replace(/,/g, ''));
  return isNaN(numeric) ? Infinity : numeric;
}

/** Only an unqualified amount can become an exact structured product offer. */
export function getStructuredOffer(raw) {
  if (!raw || typeof raw !== 'string') return null;
  const match = raw.trim().match(/^(?:([$€])\s*)?(\d+(?:,\d{3})*(?:\.\d+)?)\s*(USD|EUR)?$/i);
  if (!match) return null;
  const symbolCurrency = match[1] === '€' ? 'EUR' : match[1] === '$' ? 'USD' : null;
  const currency = match[3]?.toUpperCase() || symbolCurrency || 'USD';
  if (symbolCurrency && currency !== symbolCurrency) return null;
  const price = Number(match[2].replace(/,/g, ''));
  if (!Number.isFinite(price) || price <= 0) return null;
  return { '@type': 'Offer', priceCurrency: currency, price };
}

/**
 * Parse a gallery string into an array of { src, label } objects.
 * Format: "path1|label1;path2|label2" or just "path1;path2"
 */
export function parseGallery(raw) {
  if (!raw || typeof raw !== 'string' || !raw.trim()) return [];
  return raw
    .split(';')
    .map((entry) => {
      const parts = entry.trim().split('|');
      const src = parts[0]?.trim();
      const label = parts[1]?.trim() || '';
      if (!src) return null;
      return { src: resolveImagePath(src), label };
    })
    .filter(Boolean);
}

/**
 * Format an ISO build/deploy timestamp for the footer.
 * @param {string} iso - ISO 8601 timestamp captured at static build time
 * @param {string} lang - Language code (en, de, fr, ...)
 */
export function formatDeployTimestamp(iso, lang = 'en') {
  if (!iso || typeof iso !== 'string') return '';
  const date = new Date(iso);
  if (isNaN(date.getTime())) return iso;
  const locale = lang || 'en';
  try {
    return new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeStyle: 'short' }).format(
      date,
    );
  } catch {
    return new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeStyle: 'short' }).format(date);
  }
}

/**
 * Extract a YouTube video ID from various URL formats.
 */
export function extractYouTubeId(url) {
  if (!url) return null;
  const ID_LENGTH = 11;
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/shorts\/)([^&?/]+)/,
    new RegExp(`^([a-zA-Z0-9_-]{${ID_LENGTH}})$`),
  ];
  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match && match[1] && match[1].length === ID_LENGTH && /^[a-zA-Z0-9_-]+$/.test(match[1])) {
      return match[1];
    }
  }
  return null;
}

/** Shared photos of a model series live in a `series` folder and need a hint next to them. */
export function isSeriesImage(imagePath) {
  return /(?:^|\/)images\/[a-z-]+\/series\//.test(imagePath || '');
}
