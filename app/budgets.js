// Budgets for NestEgg v2: a monthly budget per category, editable in place,
// with progress bars, over-budget warnings, and a comparison with last
// month's spending so the household can set honest numbers.

import { categoryById } from './data.js';
import { budgetSummary, monthTotals, prevMonth, setBudget, spendingChange } from './store.js';
import { money, monthLabel, monthShort, pct } from './format.js';
import { bindMonthPicker, budgetBar, pageHead, statCard } from './views.js';

export function renderBudgets(state, rerender) {
  const summary = budgetSummary(state, state.month);
  const totals = monthTotals(state, state.month);
  const change = spendingChange(state, state.month);
  const beforeMap = new Map(change.byCategory.map((c) => [c.id, c.before]));

  const rows = summary.categories.map((c) => {
    const cat = categoryById(c.id);
    const left = c.budget - c.spent;
    const lastMonth = beforeMap.get(c.id) || 0;
    const status = c.spent > c.budget
      ? `<span class="over-text">Over by ${money(c.spent - c.budget)}</span>`
      : `<span class="ok-text">${money(left)} left</span>`;
    return `<li class="budget-card">
      <div class="budget-card-head">
        <span class="dot" style="background:${cat.color}"></span>
        <strong>${cat.name}</strong>
        <span class="budget-nums">${money(c.spent)} <span class="muted">of ${money(c.budget)}</span></span>
      </div>
      ${budgetBar(c.spent, c.budget)}
      <div class="budget-card-foot"><span>${pct(c.spent, c.budget)}% used</span>${status}</div>
      <div class="budget-card-foot"><span class="muted">Last month: ${money(lastMonth)}</span>
      <span class="muted">${lastMonth > 0 ? (c.spent > lastMonth ? '↑ ' + money(c.spent - lastMonth) + ' more' : '↓ ' + money(lastMonth - c.spent) + ' less') : 'no spending'}</span></div>
      <label class="budget-edit">Monthly budget $
        <input type="number" min="0" step="1" value="${(c.budget / 100).toFixed(0)}" data-budget="${c.id}" aria-label="Monthly budget for ${cat.name}">
      </label>
    </li>`;
  }).join('');

  document.getElementById('view').innerHTML = `
  ${pageHead(`Budgets for ${monthLabel(state.month)}`, 'Give every dollar a job before the month begins. Type a new monthly budget and it saves straight away — the "last month" line keeps the numbers honest.', state)}

  <section class="stats" aria-label="Budget summary">
    ${statCard('Total budgeted', money(summary.budgeted), 'Across ' + summary.categories.filter((c) => c.budget > 0).length + ' categories', '')}
    ${statCard('Spent so far', money(summary.spent), pct(summary.spent, summary.budgeted) + '% of the plan', summary.spent > summary.budgeted ? 'bad' : '')}
    ${statCard('Budget remaining', money(Math.max(0, summary.budgeted - summary.spent)), summary.over + ' categor' + (summary.over === 1 ? 'y' : 'ies') + ' over budget', summary.over ? 'warn' : 'good')}
    ${statCard('Income this month', money(totals.income), 'Unbudgeted income: ' + money(Math.max(0, totals.income - summary.budgeted)), '')}
  </section>

  <section class="card">
    <h2>Category budgets</h2>
    <ul class="budget-grid">${rows}</ul>
    <p class="fine-print">Budgets are monthly. Changing a number here updates the Dashboard bars immediately, and the change is saved in this browser. Last month's spending is ${change.total === null ? 'not available for September' : 'shown beside each card'}.</p>
  </section>

  <section class="card tip-card">
    <h2>How to set a budget that sticks</h2>
    <ol class="tips">
      <li><strong>Start with last month.</strong> Your ${change.total === null ? 'earlier' : monthShort(prevMonth(state.month))} spending is already beside each budget — copy the categories that felt right and trim the ones that did not.</li>
      <li><strong>Budget the fun too.</strong> Dining and entertainment with $0 beside them get spent anyway. A small, honest number beats a perfect zero.</li>
      <li><strong>Pay yourself first.</strong> Move the "left to save" amount to a goal the day income lands, before the month spends it for you.</li>
    </ol>
  </section>`;

  bindMonthPicker(state, rerender);
  document.querySelectorAll('[data-budget]').forEach((input) => {
    input.addEventListener('change', () => {
      const cents = Math.round(Number(input.value || 0) * 100);
      setBudget(state, input.dataset.budget, cents);
      rerender();
    });
  });
}
