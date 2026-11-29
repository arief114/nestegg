// NestEgg v3 — Budgets: a monthly budget per category, editable in place,
// with progress bars, over-budget warnings, and last month's spending
// beside each card so the household can see what moved.

import { categoryById } from './data.js';
import { fmtMoney } from './format.js';
import {
  budgetSummary, categoryTotals, prevMonth, setBudget, spendingChange,
} from './store.js';
import { bindMonthPicker, budgetRow, monthPicker, pageHead } from './views.js';

export function renderBudgets(state, render) {
  const month = state.month;
  const summary = budgetSummary(state, month);
  const change = spendingChange(state, month);
  const before = new Map(
    (change.byCategory || []).map((c) => [c.id, { before: c.before, delta: c.delta }]),
  );

  const view = document.getElementById('view');
  view.innerHTML = `
  ${pageHead('Budgets', 'Give every dollar a job before the month begins — then watch each envelope fill up.', monthPicker(state, render))}
  <section class="stat-grid">
    <div class="stat-card"><div class="stat-label">Total budgeted</div><div class="stat-value">${fmtMoney(summary.budgeted)}</div><div class="stat-sub">across ${summary.categories.length} categories</div></div>
    <div class="stat-card"><div class="stat-label">Spent so far</div><div class="stat-value">${fmtMoney(summary.spent)}</div><div class="stat-sub">${Math.round((summary.spent / Math.max(1, summary.budgeted)) * 100)}% of the budget</div></div>
    <div class="stat-card${summary.over ? ' tone-bad' : ' tone-good'}"><div class="stat-label">Over budget</div><div class="stat-value">${summary.over}</div><div class="stat-sub">${summary.over === 0 ? 'Nothing over budget — nice' : 'categor' + (summary.over === 1 ? 'y' : 'ies') + ' over'}</div></div>
    <div class="stat-card"><div class="stat-label">vs last month</div><div class="stat-value">${change.total === null ? '—' : (change.total > 0 ? '+' : '') + fmtMoney(change.total || 0)}</div><div class="stat-sub">${change.total === null ? 'No earlier month to compare' : change.total > 0 ? 'more spending than last month' : 'less spending than last month'}</div></div>
  </section>

  <section class="card">
    <h2>Category budgets</h2>
    <p class="muted">Click a budget amount to change it. The bars and totals update at once.</p>
    ${summary.categories.map((c) => {
      const cat = categoryById(c.id);
      const prev = before.get(c.id);
      const prevText = prev
        ? `<span class="muted">last month ${fmtMoney(prev.before)} · ${prev.delta > 0 ? '+' : ''}${fmtMoney(prev.delta)}</span>`
        : '';
      return `<div class="budget-edit-row">
        ${budgetRow(cat, c.spent, c.budget)}
        <div class="budget-edit">
          <label>Budget <input type="number" min="0" step="1" value="${Math.round(c.budget / 100)}" data-budget="${c.id}" aria-label="Budget for ${cat.name} in dollars"> $</label>
          ${prevText}
        </div>
      </div>`;
    }).join('')}
  </section>

  <section class="card">
    <h2>How to set a budget that sticks</h2>
    <ul class="tips">
      <li><strong>Start with last month.</strong> A budget close to what you really spent is one you can keep.</li>
      <li><strong>Fund needs first.</strong> Housing, groceries, transport, utilities and health come before wants.</li>
      <li><strong>Leave a gap.</strong> Budget less than you earn — the gap is what pays down debt and builds the emergency fund.</li>
      <li><strong>Move money, don't break the budget.</strong> Overspent on dining? Move money from entertainment on the Envelopes page instead of giving up.</li>
    </ul>
  </section>`;

  view.querySelectorAll('[data-budget]').forEach((input) => {
    input.addEventListener('change', () => {
      const dollars = Math.max(0, Number(input.value) || 0);
      setBudget(state, input.dataset.budget, Math.round(dollars * 100));
      render();
    });
  });

  bindMonthPicker(state, render);
}
