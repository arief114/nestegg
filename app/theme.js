// NestEgg v3 — dark mode. The theme is remembered in this browser only.
// An inline script in index.html applies the saved theme before first
// paint so the page never flashes the wrong one.

const KEY = 'nestegg-v3-theme';

export function currentTheme() {
  try {
    return localStorage.getItem(KEY) === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

export function applyTheme(theme) {
  if (theme === 'dark') document.documentElement.dataset.theme = 'dark';
  else delete document.documentElement.dataset.theme;
  const btn = document.getElementById('theme-toggle');
  if (btn) btn.textContent = theme === 'dark' ? '☀ Light' : '☾ Dark';
}

export function initTheme() {
  const theme = currentTheme();
  applyTheme(theme);
  const btn = document.getElementById('theme-toggle');
  if (btn) {
    btn.addEventListener('click', () => {
      const next = currentTheme() === 'dark' ? 'light' : 'dark';
      try { localStorage.setItem(KEY, next); } catch { /* theme not saved */ }
      applyTheme(next);
    });
  }
}
