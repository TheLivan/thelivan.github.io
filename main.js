const root = document.documentElement;
const toggle = document.getElementById('toggle-theme');
const darkQuery = window.matchMedia('(prefers-color-scheme: dark)');
const translations = window.TRANSLATIONS || {};
const supportedLangs = Object.keys(translations);
const langButtons = document.querySelectorAll('.lang-btn[data-lang]');
const metaDesc = document.querySelector('meta[name="description"]');
const fallbackTheme = {
  themeDark: 'Dark',
  themeLight: 'Light',
  themeToDark: 'Switch to dark theme',
  themeToLight: 'Switch to light theme',
};

const isSupportedLang = (lang) => typeof lang === 'string' && supportedLangs.includes(lang);
const currentTheme = () => root.dataset.theme || (darkQuery.matches ? 'dark' : 'light');

function detectInitialLang() {
  const param = new URLSearchParams(window.location.search).get('lang');
  if (isSupportedLang(param)) return param;
  try {
    const saved = localStorage.getItem('lang');
    if (isSupportedLang(saved)) return saved;
  } catch {}
  return 'en';
}

let currentLang = detectInitialLang();

function syncToggle() {
  const dict = (isSupportedLang(currentLang) && translations[currentLang]) || translations.en || fallbackTheme;
  const dark = currentTheme() === 'dark';
  toggle.textContent = dark ? dict.themeLight : dict.themeDark;
  toggle.setAttribute('aria-label', dark ? dict.themeToLight : dict.themeToDark);
}

function syncLangParam(lang) {
  try {
    const url = new URL(window.location.href);
    if (url.searchParams.has('lang')) {
      url.searchParams.set('lang', lang);
      history.replaceState(null, '', url);
    }
  } catch {}
}

function applyLang(lang, persist = true) {
  if (!isSupportedLang(lang)) {
    syncToggle();
    return;
  }
  currentLang = lang;
  const dict = translations[lang];
  root.lang = lang;
  document.title = dict.docTitle;
  if (metaDesc) metaDesc.setAttribute('content', dict.metaDesc);

  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const val = dict[el.dataset.i18n];
    if (typeof val === 'string') el.textContent = val;
  });

  document.querySelectorAll('[data-i18n-html]').forEach((el) => {
    const val = dict[el.dataset.i18nHtml];
    if (typeof val === 'string') el.innerHTML = val;
  });

  document.querySelectorAll('[data-i18n-aria]').forEach((el) => {
    const val = dict[el.dataset.i18nAria];
    if (typeof val === 'string') el.setAttribute('aria-label', val);
  });

  document.querySelectorAll('[data-i18n-alt]').forEach((el) => {
    const val = dict[el.dataset.i18nAlt];
    if (typeof val === 'string') el.setAttribute('alt', val);
  });

  document.querySelectorAll('[data-i18n-link]').forEach((el) => {
    const val = dict[el.dataset.i18nLink];
    if (val && typeof val === 'object') {
      el.textContent = val.text;
      el.setAttribute('href', val.href);
    }
  });

  langButtons.forEach((btn) => {
    btn.setAttribute('aria-pressed', String(btn.dataset.lang === lang));
  });

  if (persist) {
    try { localStorage.setItem('lang', lang); } catch {}
    syncLangParam(lang);
  }
  syncToggle();
}

toggle.addEventListener('click', () => {
  const next = currentTheme() === 'dark' ? 'light' : 'dark';
  root.dataset.theme = next;
  try { localStorage.setItem('theme', next); } catch {}
  syncToggle();
});

langButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    const next = btn.dataset.lang;
    if (isSupportedLang(next)) applyLang(next, true);
  });
});

darkQuery.addEventListener?.('change', () => {
  if (!root.dataset.theme) syncToggle();
});

applyLang(currentLang, false);
