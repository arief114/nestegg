// NestEgg v3 — Dashboard: the month at a glance. Income, spending, money
// left to save, the savings rate, a spending-pace chart against the budget,
// a donut of spending by category, the envelopes, the runway, the bills
// still to pay, the goals, and the latest transactions.

import { CATEGORIES, categoryById } from './data.js';
import { fmtMoney, monthLabel, todayIso } from './format.js';
import {
  billsForMonth, billsDueTotal, budgetSummary, dailyCumulative,
  envelopeSummary, goalProgress, monthTotals, resetDemo,
  runwayFigures, transactionsForMonth,
} from './store.js';
import { donutChart, paceChart } from './charts.js';
import {
  bindMonthPicker, budgetRow, monthPicker, pageHead,
  progressBar, statCard, txRow,
} from './views.js';

export function renderDashboard(state, render) {
  const month = state.month;
  const totals = monthTotals(state, month);
  const summary = budgetSummary(state, month);
  const pace = dailyCumulative(state, month);
  const today = todayIso();
  const dayOfMonth = today.slice(0, 7) === month ? Number(today.slice(8, 10)) : pace.days;
  const paceRows = pace.cumulative.slice(0, dayOfMonth);
  const savingsRate = totals.income > 0
    ? Math.round(((totals.income - totals.spending) / totals.income) * 100)
    : 0;
  const envelopes = envelopeSummary(state, month)
    .slice()
    .sort((a, b) => b.spent - a.spent)
    .slice(0, 4);
  const runway = runwayFigures(state);
  const bills = billsForMonth(state, month, today).filter((b) => !b.paid);
  const unpaidTotal = billsDueTotal(state, month);
  const donutParts = (() => {
    const top = summary.categories.filter((c) => c.spent > 0).slice(0, 6);
    const rest = summary.categories.filter((c) => c.spent > 0).slice(6);
    const parts = top.map((c) => ({ label: categoryById(c.id).name, value: c.spent, color: categoryById(c.id).color }));
    if (rest.length) {
      parts.push({ label: 'Other', value: rest.reduce((s, c) => s + c.spent, 0), color: '#8a8f98' });
    }
    return parts;
  })();
  const recent = transactionsForMonth(state, month).slice(0, 8);

  const view = document.getElementById('view');
  view.innerHTML = `
  ${pageHead('Dashboard', 'The month at a glance for the Miller household — Ana, Ben, Leo and Mia.', monthPicker(state, render))}
  <section class="stat-grid">
    ${statCard('Income · ' + monthLabel(month), fmtMoney(totals.income), 'Salary + freelance', 'good')}
    ${statCard('Spending', fmtMoney(totals.spending), 'of ' + fmtMoney(summary.budgeted) + ' budgeted', totals.spending > summary.budgeted ? 'bad' : '')}
    ${statCard('Left to save', fmtMoney(totals.remaining), totals.remaining >= 0 ? 'Not spent yet' : 'Over income this month', totals.remaining >= 0 ? 'good' : 'bad')}
    ${statCard('Savings rate', savingsRate + '%', 'Income minus spending', savingsRate >= 20 ? 'good' : '')}
  </section>

  <section class="grid-2">
    <div class="card">
      <h2>Spending pace</h2>
      <p class="muted">Cumulative spending against a straight-line budget. Day ${dayOfMonth} of ${pace.days}.</p>
      ${paceChart(paceRows, summary.budgeted, pace.days)}
      <p class="card-note">Safe to spend per day from here: <strong>${fmtMoney(Math.max(0, (summary.budgeted - (paceRows[paceRows.length - 1] || 0)) / Math.max(1, pace.days - dayOfMonth)))}</strong></p>
    </div>
    <div class="card">
      <h2>Where the money went</h2>
      <div class="donut-wrap">${donutChart(donutParts)}
        <ul class="legend">${donutParts.map((p) => `<li><span class="dot" style="background:${p.color}"></span>${p.label} <strong>${fmtMoney(p.value)}</strong></li>`).join('')}</ul>
      </div>
    </div>
  </section>

  <section class="grid-2">
    <div class="card">
      <h2>Envelopes this month</h2>
      <p class="muted">Every dollar has a job. Money left in an envelope rolls over.</p>
      ${envelopes.map((e) => budgetRow(categoryById(e.id), e.spent, e.available)).join('')}
      <p class="card-link"><a href="#/envelopes">Open the envelope budget →</a></p>
    </div>
    <div class="card">
      <h2>Runway</h2>
      <p class="runway-big">${runway.months.toFixed(1)} <span>months</span></p>
      <p class="muted">Cash on hand ${fmtMoney(runway.cash)} lasts ${runway.months.toFixed(1)} months at the recent burn of ${fmtMoney(Math.round(runway.burn))} a month — ${runway.essentialMonths.toFixed(1)} months on needs only.</p>
      ${progressBar(Math.min(100, (runway.months / 6) * 100), '#1e6b4a')}
      <p class="card-link"><a href="#/runway">See the full runway forecast →</a></p>
    </div>
  </section>

  <section class="grid-2">
    <div class="card">
      <h2>Bills still to pay</h2>
      ${bills.length === 0
        ? '<p class="muted">Every bill this month is paid. Nice work.</p>'
        : `<ul class="bill-list">${bills.map((b) => `<li><span class="dot" style="background:${categoryById(b.category).color}"></span><span>${b.name}</span><span class="muted">due ${b.dueDay}${b.status === 'overdue' ? ' · overdue' : b.status === 'due soon' ? ' · due soon' : ''}</span><strong>${fmtMoney(b.amount)}</strong></li>`).join('')}</ul><p class="card-note">Still to pay this month: <strong>${fmtMoney(unpaidTotal)}</strong></p>`}
      <p class="card-link"><a href="#/bills">Open bills →</a></p>
    </div>
    <div class="card">
      <h2>Savings goals</h2>
      ${state.goals.map((g) => `<div class="goal-mini"><span>${g.name}</span>${progressBar(goalProgress(g))}<span class="muted">${fmtMoney(g.saved)} of ${fmtMoney(g.target)}</span></div>`).join('')}
      <p class="card-link"><a href="#/goals">Open goals &amp; emergency fund →</a></p>
    </div>
  </section>

  <section class="card">
    <h2>Recent transactions</h2>
    <table class="tx-table">
      <thead><tr><th>Date</th><th>Description</th><th>Category</th><th class="num">Amount</th></tr></thead>
      <tbody>${recent.map(txRow).join('')}</tbody>
    </table>
    <p class="card-link"><a href="#/transactions">All transactions →</a></p>
  </section>

  <section class="card muted-card">
    <h2>Demo data</h2>
    <p>This site ships with six months of demo data for the Miller household (June–November 2026). Everything you change is saved in this browser only.</p>
    <button class="btn" id="reset-demo" type="button">Reset demo data</button>
  </section>`;

  bindMonthPicker(state, render);
  const reset = document.getElementById('reset-demo');
  if (reset) {
    reset.addEventListener('click', () => {
      resetDemo();
      render();
    });
  }
}
