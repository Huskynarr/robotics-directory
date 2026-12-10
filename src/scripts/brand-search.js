// Brand search for /brands/ (whole directory, from a lazily fetched index) and for the
// letter pages (filters the cards already on the page).

const MAX_RESULTS = 120;

// Keep identical to normalizeBrandSearch in src/data/brands.js.
function tokenize(value) {
  return value
    .toLowerCase()
    .normalize('NFKD')
    .replace(/\p{M}/gu, '')
    .replace(/ß/g, 'ss')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
}

function plural(n) {
  return `${n} ${n === 1 ? 'brand profile' : 'brand profiles'}`;
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

/** Same markup as src/components/BrandCard.astro. */
function renderCard([id, name, modelCount, aliases, categories, catalogLabels]) {
  const href = `/brands/${encodeURIComponent(id)}/`;
  const li = el('li', 'bg-surface border border-border rounded-2xl p-5');
  li.dataset.brandEntry = '';
  const h2 = el('h2', 'font-heading text-xl font-semibold break-words');
  const title = el('a', 'text-primary hover:underline', name);
  title.href = href;
  h2.append(title);
  li.append(
    h2,
    el(
      'p',
      'text-sm text-text-secondary mt-2',
      `${modelCount} ${modelCount === 1 ? 'model' : 'models'} in this catalog`,
    ),
  );
  if (modelCount === 0) li.append(el('p', 'text-sm text-text-muted mt-1', 'Company entry only'));
  if (aliases.length) {
    li.append(
      el('p', 'text-sm text-text-muted mt-3 break-words', `Also listed as: ${aliases.join(', ')}`),
    );
  }
  for (const [label, values, cls] of [
    ['Source categories:', categories, 'text-sm text-text-secondary mt-3 break-words'],
    ['Catalog categories:', catalogLabels, 'text-sm text-text-secondary mt-3'],
  ]) {
    if (!values.length) continue;
    const p = el('p', cls);
    p.append(el('span', 'font-medium', label), ` ${values.join(', ')}`);
    li.append(p);
  }
  const more = el(
    'a',
    'inline-flex min-h-6 items-center gap-1 mt-5 text-sm font-semibold text-primary hover:underline',
    'View brand profile ',
  );
  more.href = href;
  more.setAttribute('aria-label', `View ${name} brand profile`);
  const arrow = el('span', '', '→');
  arrow.setAttribute('aria-hidden', 'true');
  more.append(arrow);
  li.append(more);
  return li;
}

function setup() {
  const input = document.querySelector('#brand-search');
  const list = document.getElementById('brand-list');
  const count = document.getElementById('brand-count');
  const empty = document.getElementById('brand-empty');
  if (!input || !list || !count || !empty) return;

  const indexUrl = list.dataset.searchIndex;
  const initialQuery = new URLSearchParams(window.location.search).get('q') || '';
  input.value = initialQuery;

  const syncUrl = () => {
    const url = new URL(window.location.href);
    if (input.value.trim()) url.searchParams.set('q', input.value.trim());
    else url.searchParams.delete('q');
    window.history.replaceState(null, '', url);
  };

  if (!indexUrl) {
    // Letter page: every card is already in the DOM.
    const entries = [...list.querySelectorAll('[data-brand-entry]')];
    const filter = () => {
      const tokens = tokenize(input.value);
      let visible = 0;
      for (const entry of entries) {
        const matches = tokens.every((token) => (entry.dataset.search || '').includes(token));
        entry.hidden = !matches;
        if (matches) visible++;
      }
      count.textContent = plural(visible);
      empty.hidden = visible > 0;
    };
    input.addEventListener('input', () => {
      filter();
      syncUrl();
    });
    filter();
    return;
  }

  // Directory-wide search: the index is only fetched once someone searches.
  const featured = [...list.children];
  const featuredCount = count.textContent;
  const featuredHeading = document.getElementById('brand-list-heading');
  let index;
  const loadIndex = () =>
    (index ||= fetch(indexUrl)
      .then((response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return response.json();
      })
      .catch((error) => {
        index = undefined;
        throw error;
      }));

  let version = 0;
  const search = async () => {
    const current = ++version;
    const tokens = tokenize(input.value);
    if (!tokens.length) {
      list.replaceChildren(...featured);
      count.textContent = featuredCount;
      empty.hidden = true;
      if (featuredHeading) featuredHeading.hidden = false;
      return;
    }
    list.setAttribute('aria-busy', 'true');
    let rows;
    try {
      rows = await loadIndex();
    } catch {
      if (current !== version) return;
      list.removeAttribute('aria-busy');
      count.textContent = 'Search is unavailable right now. Browse brands by letter instead.';
      return;
    }
    if (current !== version) return;
    const matches = rows.filter((row) => tokens.every((token) => row[6].includes(token)));
    list.replaceChildren(...matches.slice(0, MAX_RESULTS).map(renderCard));
    list.removeAttribute('aria-busy');
    if (featuredHeading) featuredHeading.hidden = true;
    count.textContent =
      matches.length > MAX_RESULTS
        ? `${plural(matches.length)} · showing the first ${MAX_RESULTS}, refine your search to see more`
        : plural(matches.length);
    empty.hidden = matches.length > 0;
  };

  input.addEventListener('focus', () => loadIndex().catch(() => {}), { once: true });
  input.addEventListener('input', () => {
    search();
    syncUrl();
  });
  if (initialQuery) search();
}

setup();
