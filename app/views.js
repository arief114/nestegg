// NestEgg v3 — the bits every page reuses: the month picker, stat cards,
// budget bars, transaction rows and empty states.

import { MONTHS, categoryById } from './data.js';
import { fmtMoney, monthLabel } from './format.js';
import { setMonth } from './store.js';

function esc(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function monthPicker(state, render) {
  const options = MONTHS.map((m) => (
    `<option value="${m}"${m === state.month ? ' selected' : ''}>${monthLabel(m)}</option>`
  )).join('');
  return `<label class="month-picker">Month <select id="month-select" aria-label="Month">${options}</select></label>`;
}

export function bindMonthPicker(state, render) {
  const select = document.getElementById('month-select');
  if (!select) return;
  select.addEventListener('change', () => {
    setMonth(state, select.value);
    render();
  });
}

export function statCard(label, value, sub, tone) {
  return `<div class="stat-card${tone ? ' tone-' + tone : ''}"><div class="stat-label">${esc(label)}</div><div class="stat-value">${esc(value)}</div><div class="stat-sub">${esc(sub)}</div></div>`;
}

export function progressBar(pct, color) {
  const clamped = Math.max(0, Math.min(100, pct));
  return `<div class="bar-track"><div class="bar-fill" style="width:${clamped}%;${color ? 'background:' + color : ''}"></div></div>`;
}

// One category budget row: name, spent vs budget, bar, and a status word.
export function budgetRow(cat, spent, budget) {
  const pct = budget > 0 ? (spent / budget) * 100 : 0;
  const status = spent > budget
    ? `<span class="pill pill-over">over by ${fmtMoney(spent - budget)}</span>`
    : pct >= 85
      ? `<span class="pill pill-warn">nearly full</span>`
      : `<span class="pill pill-ok">${fmtMoney(budget - spent)} left</span>`;
  return `<div class="budget-row">
    <div class="budget-head"><span class="dot" style="background:${cat.color}"></span><span class="budget-name">${esc(cat.name)}</span><span class="budget-figures">${fmtMoney(spent)} <span class="muted">of ${fmtMoney(budget)}</span></span>${status}</div>
    ${progressBar(pct, pct > 100 ? '#c25e3a' : cat.color)}
  </div>`;
}

export function txRow(t) {
  const cat = categoryById(t.category);
  const isIncome = t.amount >= 0;
  return `<tr>
    <td>${esc(t.date.slice(5))}</td>
    <td>${esc(t.description)}</td>
    <td><span class="dot" style="background:${cat.color}"></span> ${esc(cat.name)}</td>
    <td class="num ${isIncome ? 'income' : 'spending'}">${isIncome ? '+' : '−'}${fmtMoney(Math.abs(t.amount))}</td>
  </tr>`;
}

export function emptyState(title, text) {
  return `<div class="empty"><strong>${esc(title)}</strong><p>${esc(text)}</p></div>`;
}

export function pageHead(title, intro, pickerHtml) {
  return `<div class="page-head"><div><h1>${esc(title)}</h1><p class="lede">${esc(intro)}</p></div>${pickerHtml || ''}</div>`;
}
