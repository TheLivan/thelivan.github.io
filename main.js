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

  document.querySelectorAll('[data-i18n-title]').forEach((el) => {
    const val = dict[el.dataset.i18nTitle];
    if (typeof val === 'string') el.setAttribute('title', val);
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
  syncLightboxLang();
  syncGalleryBadges();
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

// Commercial screenshot lightbox
const COMMERCIAL_BASE = 'https://raw.githubusercontent.com/TheLivan/THELIVAN-COMMERCIAL/main/';
const gallerySlides = (title, files) => files.map((file) => ({ title, src: COMMERCIAL_BASE + file }));

const featuredGalleries = {
  metro: gallerySlides('Metrocraft 2036', [
    'screenshots/mk3.png',
    'screenshots/mk1.jpg',
    'screenshots/mk2.jpg',
    'screenshots/mk4.png',
    'screenshots/mk5.png',
    'screenshots/mk6.jpg',
    'screenshots/mk7.jpg',
    'screenshots/mk8.jpg',
    'screenshots/mk9.jpg',
    'screenshots/mk10.jpg',
    'screenshots/mk11.png',
  ]),
  rpg: gallerySlides('RPG Inventory & UI', ['screenshots/inventory.png', 'screenshots/cust.jpg']),
  ae2: gallerySlides('AE2 + Botania Addon', ['screenshots/apAddon.png']),
  space: gallerySlides('SpaceTechnologies', ['screenshots/spawner.png', 'screenshots/st.png']),
  cuba: gallerySlides('CubaCabinet & NectTrade', [
    'screenshots/lk1.png',
    'screenshots/lk2.png',
    'screenshots/trade.png',
    'screenshots/tradeN.png',
  ]),
};

const extraSlides = [
  ...gallerySlides('NectMenu', ['screenshots/menu1.jpg', 'screenshots/menu2.png', 'screenshots/menu3.png']),
  ...gallerySlides('AurMineWarp', ['screenshots/warp1.png', 'screenshots/warp2.png']),
  ...gallerySlides('SpaceUniverseCase', ['screenshots/cases1.png']),
  ...gallerySlides('AuroraShop', ['screenshots/mg.png', 'screenshots/mg1.png']),
  ...gallerySlides('TLVending', ['screenshots/tlvending.png']),
  ...gallerySlides('Wiki Aratorn RPG', ['nectwiki.jpg']),
];

const projectGalleries = {
  triage: [{
    title: 'triage-sast-warnings',
    src: 'https://raw.githubusercontent.com/TheLivan/triage-sast-warnings/main/screenshot.png',
  }],
};

const galleries = {
  ...projectGalleries,
  ...featuredGalleries,
  all: [...Object.values(featuredGalleries).flat(), ...extraSlides],
};

const lightbox = document.getElementById('lightbox');
const lightboxImg = document.getElementById('lightbox-img');
const lightboxTitle = document.getElementById('lightbox-title');
const lightboxCount = document.getElementById('lightbox-count');
const lightboxStatus = document.getElementById('lightbox-status');
const lightboxStage = document.getElementById('lightbox-stage');
const lightboxPrev = document.getElementById('lightbox-prev');
const lightboxNext = document.getElementById('lightbox-next');
const lightboxClose = document.getElementById('lightbox-close');

let lightboxSlides = [];
let lightboxIndex = 0;
let lightboxLoadToken = 0;
let lightboxFailed = false;
let lightboxTouchStart = null;

function lightboxErrorText() {
  const dict = (isSupportedLang(currentLang) && translations[currentLang]) || translations.en || {};
  return dict.lightboxError || 'Failed to load screenshot';
}

function syncLightboxLang() {
  if (lightboxFailed) lightboxStatus.textContent = lightboxErrorText();
}

function syncGalleryBadges() {
  const dict = (isSupportedLang(currentLang) && translations[currentLang]) || translations.en || {};
  const tpl = dict.galleryBadgeLabel || 'Screenshots ({n})';
  document.querySelectorAll('.gallery-badge[data-gallery]').forEach((btn) => {
    const slides = galleries[btn.dataset.gallery];
    if (!slides?.length) return;
    const label = tpl.replace('{n}', String(slides.length));
    btn.setAttribute('aria-label', label);
    btn.setAttribute('title', label);
  });
}

function renderLightboxSlide(nextIndex) {
  const total = lightboxSlides.length;
  if (!total) return;

  lightboxIndex = (nextIndex + total) % total;
  const slide = lightboxSlides[lightboxIndex];
  const multiple = total > 1;
  const token = ++lightboxLoadToken;

  lightboxTitle.textContent = slide.title;
  lightboxCount.textContent = multiple ? `${lightboxIndex + 1} / ${total}` : '';
  lightboxCount.hidden = !multiple;
  lightboxPrev.hidden = !multiple;
  lightboxNext.hidden = !multiple;

  lightboxFailed = false;
  lightboxStatus.hidden = true;
  lightboxStatus.textContent = '';
  lightboxImg.hidden = false;
  lightboxImg.alt = slide.title;
  lightboxImg.classList.add('is-loading');

  lightboxImg.onload = () => {
    if (token !== lightboxLoadToken) return;
    lightboxImg.classList.remove('is-loading');
  };
  lightboxImg.onerror = () => {
    if (token !== lightboxLoadToken) return;
    lightboxImg.classList.remove('is-loading');
    lightboxImg.hidden = true;
    lightboxFailed = true;
    lightboxStatus.textContent = lightboxErrorText();
    lightboxStatus.hidden = false;
  };
  lightboxImg.src = slide.src;

  if (multiple) {
    new Image().src = lightboxSlides[(lightboxIndex + 1) % total].src;
  }
}

function openLightbox(name) {
  const slides = galleries[name];
  if (!slides || !slides.length) return;
  lightboxSlides = slides;
  if (!lightbox.open) lightbox.showModal();
  renderLightboxSlide(0);
}

function resetLightbox() {
  lightboxLoadToken++;
  lightboxImg.onload = null;
  lightboxImg.onerror = null;
  lightboxImg.classList.remove('is-loading');
  lightboxImg.removeAttribute('src');
  lightboxImg.hidden = false;
  lightboxImg.alt = '';
  lightboxFailed = false;
  lightboxStatus.hidden = true;
  lightboxStatus.textContent = '';
  lightboxSlides = [];
  lightboxIndex = 0;
  lightboxTouchStart = null;
}

document.addEventListener('click', (e) => {
  const codeToggle = e.target.closest?.('[data-code-toggle]');
  if (codeToggle) {
    const panel = document.getElementById(codeToggle.dataset.codeToggle);
    if (!panel) return;
    panel.hidden = !panel.hidden;
    codeToggle.setAttribute('aria-expanded', String(!panel.hidden));
    return;
  }

  const trigger = e.target.closest?.('[data-gallery]');
  if (!trigger) return;
  if (trigger.tagName === 'A' && (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0)) return;
  const slides = galleries[trigger.dataset.gallery];
  if (!slides || !slides.length) return;
  e.preventDefault();
  openLightbox(trigger.dataset.gallery);
});

lightboxClose.addEventListener('click', () => lightbox.close());
lightboxPrev.addEventListener('click', () => renderLightboxSlide(lightboxIndex - 1));
lightboxNext.addEventListener('click', () => renderLightboxSlide(lightboxIndex + 1));
lightbox.addEventListener('close', resetLightbox);

lightbox.addEventListener('click', (e) => {
  if (e.target === lightbox) lightbox.close();
});

lightbox.addEventListener('keydown', (e) => {
  if (!lightbox.open || lightboxSlides.length <= 1) return;
  if (e.key === 'ArrowLeft') {
    e.preventDefault();
    renderLightboxSlide(lightboxIndex - 1);
  } else if (e.key === 'ArrowRight') {
    e.preventDefault();
    renderLightboxSlide(lightboxIndex + 1);
  }
});

lightboxStage.addEventListener('touchstart', (e) => {
  if (e.touches.length !== 1 || lightboxSlides.length <= 1) {
    lightboxTouchStart = null;
    return;
  }
  const touch = e.touches[0];
  lightboxTouchStart = { x: touch.clientX, y: touch.clientY };
}, { passive: true });

lightboxStage.addEventListener('touchend', (e) => {
  if (!lightboxTouchStart) return;
  const touch = e.changedTouches[0];
  const dx = touch.clientX - lightboxTouchStart.x;
  const dy = touch.clientY - lightboxTouchStart.y;
  lightboxTouchStart = null;
  if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
    renderLightboxSlide(dx < 0 ? lightboxIndex + 1 : lightboxIndex - 1);
  }
}, { passive: true });

lightboxStage.addEventListener('touchcancel', () => {
  lightboxTouchStart = null;
}, { passive: true });

applyLang(currentLang, false);
