import { locationMatches } from '../data/countries.js';
const controls = document.getElementById('atlas-controls');
const query = document.getElementById('atlas-query');
const reset = document.getElementById('atlas-reset');
const buttons = [...controls.querySelectorAll('[data-region]')];
const map = document.querySelector('svg.map');
const normalize = (text) =>
  text
    .normalize('NFKD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/ß/g, 'ss')
    .replace(/[-‐‑–—]/g, ' ');
const cards = [...document.querySelectorAll('[data-country]')].map((card) => ({
  card,
  code: card.dataset.country,
  rows: [...card.querySelectorAll('[data-member]')].map((row) => ({
    row,
    terms: normalize(row.dataset.terms),
    point: map.querySelector('[data-point="' + row.dataset.member + '"]'),
  })),
}));
const views = {
  world: '90 60 900 315',
  europe: '440 125 240 84',
  DACH: '540 148 72 25.2',
  america: '105 147 290 101.5',
  asia: '785 204 215 75.25',
};
let region = 'world';
function filter() {
  const tokens = normalize(query.value).split(/\s+/).filter(Boolean);
  const totals = { countries: 0, brands: 0, models: 0 };
  for (const { card, code, rows } of cards) {
    const include = region === 'world' || locationMatches(code, region);
    let count = 0;
    for (const { row, terms, point } of rows) {
      const match = include && tokens.every((token) => terms.includes(token));
      row.hidden = !match;
      point.style.display = match ? '' : 'none';
      if (match) {
        count++;
        totals.models += Number(row.dataset.count);
      }
    }
    totals.brands += count;
    card.hidden = !count;
    if (count) totals.countries++;
  }
  map.setAttribute('viewBox', views[region]);
  const scale = Number(views[region].split(' ')[2]) / 900;
  for (const point of map.querySelectorAll('circle')) {
    point.setAttribute('r', String(5 * scale));
    point.setAttribute('stroke-width', String(1.5 * scale));
  }
  buttons.forEach((b) => b.setAttribute('aria-pressed', String(region === b.dataset.region)));
  const summary = Object.entries(totals).map(([key, n]) => {
    const count = document.querySelector('[data-total="' + key + '"]');
    count.textContent = n;
    return count.previousElementSibling.textContent + ' ' + n;
  });
  document.getElementById('atlas-status').textContent = summary.join(' · ');
  document.getElementById('atlas-empty').hidden = totals.brands > 0;
  reset.hidden = region === 'world' && !tokens.length;
}
function save(push) {
  const url = new URL(location.href);
  if (region === 'world') url.searchParams.delete('region');
  else url.searchParams.set('region', region);
  if (query.value.trim()) url.searchParams.set('q', query.value.trim());
  else url.searchParams.delete('q');
  history[push ? 'pushState' : 'replaceState'](null, '', url);
  filter();
}
function restore() {
  const params = new URLSearchParams(location.search);
  region =
    buttons.find((b) => b.dataset.region === params.get('region'))?.dataset.region || 'world';
  query.value = params.get('q') || '';
  filter();
}
buttons.forEach((button) =>
  button.addEventListener('click', () => {
    if (region === button.dataset.region) return;
    region = button.dataset.region;
    save(true);
  }),
);
query.addEventListener('input', () => save(false));
reset.addEventListener('click', () => {
  region = 'world';
  query.value = '';
  save(true);
  query.focus();
});
window.addEventListener('popstate', restore);
document.addEventListener('languageChanged', filter);
restore();
controls.hidden = false;
