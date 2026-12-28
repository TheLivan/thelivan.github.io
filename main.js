const root = document.documentElement;
const toggle = document.getElementById('toggle-theme');
const darkQuery = window.matchMedia('(prefers-color-scheme: dark)');
const currentTheme = () => root.dataset.theme || (darkQuery.matches ? 'dark' : 'light');

function syncToggle() {
  const dark = currentTheme() === 'dark';
  toggle.textContent = dark ? 'Light' : 'Dark';
  toggle.setAttribute('aria-label', `Switch to ${dark ? 'light' : 'dark'} theme`);
}

toggle.addEventListener('click', () => {
  const next = currentTheme() === 'dark' ? 'light' : 'dark';
  root.dataset.theme = next;
  try { localStorage.setItem('theme', next); } catch {}
  syncToggle();
});

darkQuery.addEventListener?.('change', () => {
  if (!root.dataset.theme) syncToggle();
});
syncToggle();
