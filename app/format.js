// Money and date formatting helpers for NestEgg. One job: turn numbers and
// ISO dates into the strings the views show.

export function money(cents) {
  const sign = cents < 0 ? '-' : '';
  const abs = Math.abs(cents);
  return sign + '$' + (abs / 100).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function moneyShort(cents) {
  const sign = cents < 0 ? '-' : '';
  const abs = Math.abs(cents);
  if (abs >= 100000) return sign + '$' + (abs / 100000).toFixed(1).replace(/\.0$/, '') + 'k';
  return money(cents);
}

export function pct(numerator, denominator) {
  if (!denominator) return 0;
  return Math.round((numerator / denominator) * 100);
}

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

export function monthLabel(ym) {
  const [y, m] = ym.split('-').map(Number);
  return MONTH_NAMES[m - 1] + ' ' + y;
}

export function monthShort(ym) {
  const [y, m] = ym.split('-').map(Number);
  return MONTH_NAMES[m - 1].slice(0, 3) + ' ' + y;
}

export function dateLabel(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return MONTH_NAMES[m - 1].slice(0, 3) + ' ' + d + ', ' + y;
}

export function todayIso() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return y + '-' + m + '-' + d;
}
