// Shared view helpers for NestEgg v2: the bits every page reuses — safe HTML,
// the month picker, stat cards and budget bars.

import { MONTHS } from './data.js';
import { monthLabel } from './format.js';
import { setMonth } from './store.js';

export function escapeHtml(text) {
  return String(text)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

export function monthPicker(state) {
  return `<label class="month-picker">Month
    <select id="month-select">${MONTHS.map((m) => `<option value="${m}"${m === state.month ? ' selected' : ''}>${monthLabel(m)}</option>`).join('')}</select>
  </label>`;
}

export function bindMonthPicker(state, rerender) {
  const select = document.getElementById('month-select');
  if (select) select.addEventListener('change', () => { setMonth(state, select.value); rerender(); });
}

export function pageHead(title, lede, state) {
  return `<section class="page-head">
    <div>
      <h1>${title}</h1>
      <p class="lede">${lede}</p>
    </div>
    ${monthPicker(state)}
  </section>`;
}

export function statCard(label, value, sub, tone) {
  return `<div class="stat-card${tone ? ' stat-' + tone : ''}">
    <div class="stat-label">${label}</div>
    <div class="stat-value">${value}</div>
    <div class="stat-sub">${sub}</div>
  </div>`;
}

export function budgetBar(spent, budget) {
  const ratio = budget > 0 ? spent / budget : 0;
  const width = Math.min(100, Math.round(ratio * 100));
  const tone = ratio > 1 ? 'over' : ratio > 0.85 ? 'warm' : 'ok';
  return `<div class="bar"><div class="bar-fill bar-${tone}" style="width:${width}%"></div></div>`;
}
