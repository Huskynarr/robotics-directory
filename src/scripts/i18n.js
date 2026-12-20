import { en } from '../data/translations-en.js';
import { SUPPORTED_LANGUAGES } from '../data/languages.js';
import { formatPrice, formatSpec, formatDeployTimestamp } from '../utils/format.js';
import { SITE_TAGLINE } from '../config/site.js';

let currentLang = 'en';

// English ships with the bundle; other languages are fetched once when chosen.
// Consumers read window.__I18N__.translations[lang], which fills in as tables arrive.
const translations = { en };
const descriptionsByLang = {};
const pending = {};

function isSupported(lang) {
  return Boolean(lang) && SUPPORTED_LANGUAGES.includes(lang);
}

function tFn(key, lang, fallback) {
  return (translations[lang] || en)[key] || en[key] || fallback || key;
}

function getInitialLanguage() {
  const urlLang = new URLSearchParams(window.location.search).get('lang');
  if (isSupported(urlLang)) return urlLang;

  const stored = localStorage.getItem('lang');
  if (isSupported(stored)) return stored;

  const langCode = (navigator.language || 'en').toLowerCase().split('-')[0];
  if (isSupported(langCode)) return langCode;
  return 'en';
}

/** Load a language's strings (and robot description translations, where a page has any). */
function ensureLanguage(lang) {
  const needsStrings = !translations[lang];
  const needsDescriptions =
    !descriptionsByLang[lang] && document.querySelector('[data-i18n-desc]') !== null;
  if (!needsStrings && !needsDescriptions) return Promise.resolve(true);
  pending[lang] ||= fetch(`/i18n/${lang}.json`)
    .then((response) => {
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return response.json();
    })
    .then((data) => {
      translations[lang] ||= data.strings;
      descriptionsByLang[lang] = data.descriptions || {};
      return true;
    })
    .catch(() => {
      delete pending[lang];
      return false;
    });
  return pending[lang];
}

function applyTranslations(lang) {
  const table = translations[lang] || en;
  const resolve = (key) => table[key] || en[key];

  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const value = resolve(el.getAttribute('data-i18n'));
    if (value) el.textContent = value;
  });

  document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
    const value = resolve(el.getAttribute('data-i18n-placeholder'));
    if (value) el.setAttribute('placeholder', value);
  });

  document.querySelectorAll('[data-i18n-aria]').forEach((el) => {
    const value = resolve(el.getAttribute('data-i18n-aria'));
    if (value) el.setAttribute('aria-label', value);
  });

  // Per-robot description translations (opt-in via src/data/descriptions.js); the
  // language file already falls back to English, and without one the server-rendered text stays.
  const descriptions = descriptionsByLang[lang] || {};
  document.querySelectorAll('[data-i18n-desc]').forEach((el) => {
    const text = descriptions[el.getAttribute('data-i18n-desc')];
    if (text) el.textContent = text;
  });

  // Keep long notes out of the language bundle. Only load the
  // translation for the model or parts estimate rendered on this page.
  document.querySelectorAll('[data-project-de]').forEach((el) => {
    el.dataset.projectEn ??= el.textContent;
    el.lang = lang === 'de' ? 'de' : 'en';
    el.textContent = lang === 'de' ? el.dataset.projectDe : el.dataset.projectEn;
  });

  // Keep the language of shared links through the project pages without
  // changing a visitor's saved language preference.
  document.querySelectorAll('a[data-keep-language]').forEach((link) => {
    const url = new URL(link.href);
    if (lang === 'en') url.searchParams.delete('lang');
    else url.searchParams.set('lang', lang);
    link.setAttribute('href', url.pathname + url.search + url.hash);
  });

  document.documentElement.lang = lang;

  // Update page title (catalog page only - detected by data-catalog-page on body)
  if (table['app.title'] && document.body.hasAttribute('data-catalog-page')) {
    document.title = table['app.title'] + ' - ' + SITE_TAGLINE;
  }

  // Update prices with correct locale
  document.querySelectorAll('[data-raw-price]').forEach((el) => {
    const raw = el.getAttribute('data-raw-price');
    if (raw) {
      el.textContent = formatPrice(raw, lang, (k, fb) => tFn(k, lang, fb));
    }
  });

  // Update spec values
  document.querySelectorAll('[data-raw-value]').forEach((el) => {
    const raw = el.getAttribute('data-raw-value');
    const specKey = el.getAttribute('data-spec-key');
    if (raw) {
      el.textContent =
        specKey === 'price'
          ? formatPrice(raw, lang, (k, fb) => tFn(k, lang, fb))
          : formatSpec(raw, lang);
    }
  });

  // Localize the static build/deploy timestamp shown in the footer
  document.querySelectorAll('[data-build-timestamp]').forEach((el) => {
    const iso = el.getAttribute('data-build-timestamp');
    if (iso) el.textContent = formatDeployTimestamp(iso, lang);
  });
}

async function setLanguage(lang) {
  const requested = isSupported(lang) ? lang : 'en';
  const loaded = await ensureLanguage(requested);
  const safeLang = loaded || requested === 'en' ? requested : 'en';
  currentLang = safeLang;
  localStorage.setItem('lang', safeLang);
  applyTranslations(safeLang);

  const url = new URL(window.location.href);
  if (safeLang === 'en') {
    url.searchParams.delete('lang');
  } else {
    url.searchParams.set('lang', safeLang);
  }
  window.history.replaceState({}, '', url.toString());

  document.dispatchEvent(new CustomEvent('languageChanged', { detail: { lang: safeLang } }));
}

function revealPage() {
  // Let every languageChanged listener finish before translated content becomes visible.
  // This prevents catalog components from exposing an intermediate language for one frame.
  requestAnimationFrame(() => {
    document.documentElement.removeAttribute('data-i18n-loading');
  });
}

async function init() {
  const initial = getInitialLanguage();
  currentLang = initial;

  window.__I18N__ = { translations, currentLang: () => currentLang };

  document.querySelectorAll('#languageSelect, #languageSelectMobile').forEach((select) => {
    select.value = initial;
    select.addEventListener('change', () => {
      document.querySelectorAll('#languageSelect, #languageSelectMobile').forEach((s) => {
        s.value = select.value;
      });
      setLanguage(select.value);
    });
  });

  if (initial === 'en') {
    applyTranslations('en');
    revealPage();
    // Pages with curated description translations may differ from the CSV text.
    if (document.querySelector('[data-i18n-desc]') && (await ensureLanguage('en'))) {
      if (currentLang === 'en') applyTranslations('en');
    }
    return;
  }

  const loaded = await ensureLanguage(initial);
  if (!loaded) currentLang = 'en';
  applyTranslations(currentLang);
  if (currentLang !== 'en') {
    document.dispatchEvent(new CustomEvent('languageChanged', { detail: { lang: currentLang } }));
  }
  revealPage();
}

document.addEventListener('DOMContentLoaded', init);
