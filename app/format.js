// NestEgg v3 — money and date formatting. Amounts are stored in cents
// (integer) everywhere in the app; these helpers are the only place that
// turns them into text.

export function fmtMoney(cents) {
  const sign = cents < 0 ? '-' : '';
  const abs = Math.abs(Math.round(cents));
  const dollars = Math.floor(abs / 100);
  const rest = String(abs % 100).padStart(2, '0');
  return sign + '$' + dollars.toLocaleString('en-US') + '.' + rest;
}

export function fmtMoney0(cents) {
  const sign = cents < 0 ? '-' : '';
  const abs = Math.abs(Math.round(cents));
  return sign + '$' + Math.round(abs / 100).toLocaleString('en-US');
}

// Short form for chart labels: $1.2k, $48, $3.6k.
export function fmtMoneyShort(cents) {
  const abs = Math.abs(cents);
  if (abs >= 100000) return '$' + (cents / 100000).toFixed(1).replace(/\.0$/, '') + 'k';
  if (abs >= 10000) return '$' + Math.round(cents / 100);
  return '$' + Math.round(cents / 100);
}

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];
const MONTH_SHORT = MONTH_NAMES.map((m) => m.slice(0, 3));

export function monthLabel(ym) {
  const [y, m] = ym.split('-').map(Number);
  return MONTH_NAMES[m - 1] + ' ' + y;
}

export function monthShort(ym) {
  const [y, m] = ym.split('-').map(Number);
  return MONTH_SHORT[m - 1] + ' ' + String(y).slice(2);
}

export function fmtDate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return MONTH_SHORT[m - 1] + ' ' + d;
}

export function fmtDateLong(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return MONTH_NAMES[m - 1] + ' ' + d + ', ' + y;
}

// '2026-11' shifted by n months, e.g. addMonths('2026-11', 3) === '2027-02'.
export function addMonths(ym, n) {
  const [y, m] = ym.split('-').map(Number);
  const total = (y * 12 + (m - 1)) + n;
  const year = Math.floor(total / 12);
  const month = (total % 12) + 1;
  return year + '-' + String(month).padStart(2, '0');
}

export function daysInMonth(ym) {
  const [y, m] = ym.split('-').map(Number);
  return new Date(y, m, 0).getDate();
}

export function todayIso() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return y + '-' + m + '-' + d;
}

// Whole months between two 'YYYY-MM' values (b minus a).
export function monthsBetween(a, b) {
  const [ya, ma] = a.split('-').map(Number);
  const [yb, mb] = b.split('-').map(Number);
  return (yb - ya) * 12 + (mb - ma);
}
