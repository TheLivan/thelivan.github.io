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

const copyButton = document.getElementById('copy-discord');
const copiedNote = document.getElementById('copied-note');
let copiedTimer;

copyButton.addEventListener('click', async () => {
  let copied = false;
  try {
    await navigator.clipboard.writeText('thelivan');
    copied = true;
  } catch {
    const field = document.createElement('textarea');
    field.value = 'thelivan';
    field.readOnly = true;
    field.style.cssText = 'position:fixed;opacity:0';
    document.body.append(field);
    field.select();
    try {
      copied = document.execCommand('copy');
    } catch {
      copied = false;
    } finally {
      field.remove();
      copyButton.focus();
    }
  }
  if (!copied) return;
  copiedNote.hidden = false;
  clearTimeout(copiedTimer);
  copiedTimer = setTimeout(() => { copiedNote.hidden = true; }, 1400);
});
