import { locationMatches } from '../data/countries.js';
import { matchesSource, matchesProject, SOURCE_FILTERS, PROJECT_FILTERS } from './open-robots.js';
import { ROBOT_FORMS } from '../data/robot-forms.js';
import { getPriceValue } from './format.js';

export function matchesPriceFilter(raw, filter) {
  const price = getPriceValue(raw);
  if (!Number.isFinite(price)) return filter === 'request';
  if (filter === 'low') return price < 5000;
  if (filter === 'medium') return price >= 5000 && price <= 50000;
  if (filter === 'high') return price > 50000;
  return filter !== 'request';
}

function firstNumber(value) {
  // The catalog uses English thousands separators alongside decimal commas.
  const text = String(value || '').replace(/\b[1-9]\d{0,2}(?:,\d{3})+\b/g, (n) =>
    n.replaceAll(',', ''),
  );
  const match = text.match(/\d+(?:[.,]\d+)?/);
  return match ? Number.parseFloat(match[0].replace(',', '.')) : null;
}

export function parseWeightKg(value) {
  const amount = firstNumber(value);
  if (amount === null) return null;
  const normalized = String(value).toLowerCase();
  if (/\b(?:lb|lbs|pound|pounds)\b/.test(normalized)) return amount * 0.45359237;
  if (/\b(?:g|gram|grams)\b/.test(normalized) && !/\bkg\b/.test(normalized)) return amount / 1000;
  return amount;
}

export function parseDurationHours(value) {
  // Numbers in voltage, capacity or mains-power descriptions are not endurance.
  const match = String(value || '').match(
    /(\d+(?:[.,]\d+)?)(?:\s*[–—-]\s*\d+(?:[.,]\d+)?)?\s*\+?\s*(hours?|hrs?|h|minutes?|mins?|days?)\b/i,
  );
  if (!match) return null;
  const amount = Number.parseFloat(match[1].replace(',', '.'));
  const unit = match[2].toLowerCase();
  if (unit.startsWith('min')) return amount / 60;
  if (unit.startsWith('day')) return amount * 24;
  return amount;
}

export function applyAdvancedRobotFilters(robots, filters) {
  let result = robots;

  if (Object.hasOwn(ROBOT_FORMS, filters.form)) {
    result = result.filter(ROBOT_FORMS[filters.form]);
  }

  if (filters.country)
    result = result.filter((r) => locationMatches(r.brandCountry, filters.country));
  if (SOURCE_FILTERS.includes(filters.source))
    result = result.filter((r) => matchesSource(r.openProject, filters.source));
  if (PROJECT_FILTERS.includes(filters.project))
    result = result.filter((r) => matchesProject(r.openProject, filters.project));

  if (filters.weight) {
    result = result.filter((robot) => {
      const weight = parseWeightKg(robot.weight);
      if (weight === null) return false;
      if (filters.weight === 'light') return weight < 10;
      if (filters.weight === 'medium') return weight >= 10 && weight <= 50;
      if (filters.weight === 'heavy') return weight > 50;
      return true;
    });
  }

  if (filters.battery) {
    result = result.filter((robot) => {
      const hours = parseDurationHours(robot.batteryLife);
      if (hours === null) return false;
      if (filters.battery === 'short') return hours < 2;
      if (filters.battery === 'medium') return hours >= 2 && hours <= 5;
      if (filters.battery === 'long') return hours > 5;
      return true;
    });
  }

  if (filters.ipRating) {
    result = result.filter((robot) => {
      const rating = (robot.ipRating || '').trim().toLowerCase();
      return rating !== '' && rating !== 'n/a' && rating !== 'not disclosed';
    });
  }

  if (filters.video) {
    result = result.filter((robot) => {
      const video = (robot.video || '').trim().toLowerCase();
      return video !== '' && video !== 'n/a';
    });
  }

  return result;
}
