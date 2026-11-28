// Dashboard for NestEgg v2: the month at a glance — headline figures, a
// spending-pace chart against the budget, where the money went, budgets,
// upcoming bills, goals and recent transactions.

import { categoryById } from './data.js';
import {
  billsDueTotal, billsForMonth, budgetSummary, categoryTotals,
  dailyCumulative, goalProgress, monthTotals, transactionsForMonth,
} from './store.js';
import { dateLabel, daysInMonth, money, monthLabel, pct, todayIso } from './format.js';
import { donut, paceLine } from './charts.js';
import { bindMonthPicker, budgetBar, escapeHtml, pageHead, statCard } from './views.js';

export function renderDashboard(state, rerender) {
  const totals = monthTotals(state, state.month);
  const summary = budgetSummary(state, state.month);
  const cats = categoryTotals(state, state.month).filter((c) => c.spent > 0);
  const topCats = cats.slice(0, 6);
  const recent = transactionsForMonth(state, state.month).slice(0, 6);
  const savingsRate = totals.income > 0 ? pct(totals.remaining, totals.income) : 0;
  const onTrack = summary.categories.filter((c) => c.budget > 0 && c.spent <= c.budget).length;
  const totalCats = summary.categories.filter((c) => c.budget > 0).length;

  // Spending pace: how far through the month are we, and is spending ahead
  // of the straight-line budget pace?
  const days = daysInMonth(state.month);
  const today = todayIso();
  const dayToday = state.month === today.slice(0, 7) ? Number(today.slice(8, 10)) : days;
  const { cumulative } = dailyCumulative(state, state.month);
  const points = cumulative.slice(0, dayToday);
  const spentSoFar = points.length ? points[points.length - 1] : 0;
  const expectedByToday = Math.round((summary.budgeted * dayToday) / days);
  const paceGap = spentSoFar - expectedByToday;
  const daysLeft = Math.max(0, days - dayToday);
  const safePerDay = daysLeft > 0 ? Math.max(0, Math.round((summary.budgeted - spentSoFar) / daysLeft)) : 0;
  const paceText = paceGap > 0
    ? `${money(paceGap)} ahead of the budget pace — ease off a little to land on plan.`
    : `${money(-paceGap)} behind the budget pace — nicely under plan so far.`;

  const legend = topCats
    .map((c) => {
      const cat = categoryById(c.id);
      return `<li><span class="dot" style="background:${cat.color}"></span>${cat.name}
        <strong>${money(c.spent)}</strong><span class="muted">${pct(c.spent, totals.spending)}%</span></li>`;
    })
    .join('');

  const budgetRows = summary.categories.slice(0, 5)
    .map((c) => {
      const cat = categoryById(c.id);
      const over = c.spent > c.budget;
      return `<li class="budget-row">
        <div class="budget-row-head"><span>${cat.name}</span>
        <span>${money(c.spent)} of ${money(c.budget)}${over ? ' · <span class="over-text">over by ' + money(c.spent - c.budget) + '</span>' : ''}</span></div>
        ${budgetBar(c.spent, c.budget)}
      </li>`;
    })
    .join('');

  const recentRows = recent
    .map((t) => `<li><span class="tx-date">${dateLabel(t.date)}</span>
      <span class="tx-desc">${escapeHtml(t.description)}</span>
      <span class="tx-amount ${t.amount < 0 ? 'neg' : 'pos'}">${t.amount < 0 ? '−' : '+'}${money(Math.abs(t.amount))}</span></li>`)
    .join('');

  const goalCards = state.goals
    .map((g) => `<li class="goal-mini"><span>${escapeHtml(g.name)}</span>
      <div class="bar"><div class="bar-fill bar-ok" style="width:${goalProgress(g)}%"></div></div>
      <span class="muted">${money(g.saved)} of ${money(g.target)} · ${goalProgress(g)}%</span></li>`)
    .join('');

  const openBills = billsForMonth(state, state.month, today).filter((b) => !b.paid);
  const billRows = openBills.slice(0, 4)
    .map((b) => `<li><span class="bill-name">${escapeHtml(b.name)}</span>
      <span class="muted">due day ${b.dueDay}</span>
      <span class="tx-amount ${b.status === 'overdue' ? 'neg' : ''}">${money(b.amount)}</span></li>`)
    .join('');
  const dueTotal = billsDueTotal(state, state.month);

  document.getElementById('view').innerHTML = `
  ${pageHead('Your month at a glance', 'Income, spending and savings for the Miller household — everything below is live from your own records.', state)}

  <section class="stats" aria-label="Month summary">
    ${statCard('Income', money(totals.income), monthLabel(state.month), 'good')}
    ${statCard('Spending', money(totals.spending), pct(totals.spending, totals.income) + '% of income', totals.spending > totals.income ? 'bad' : '')}
    ${statCard('Left to save', money(totals.remaining), 'Savings rate ' + savingsRate + '%', totals.remaining >= 0 ? 'good' : 'bad')}
    ${statCard('Budgets on track', onTrack + ' of ' + totalCats, summary.over + ' categor' + (summary.over === 1 ? 'y' : 'ies') + ' over budget', summary.over ? 'warn' : 'good')}
  </section>

  <section class="card pace-card">
    <h2>Spending pace — day ${dayToday} of ${days}</h2>
    <div class="pace-wrap">
      ${paceLine(points, summary.budgeted, days)}
      <div class="pace-notes">
        <p><strong>${money(spentSoFar)}</strong> spent so far, against a budget of <strong>${money(summary.budgeted)}</strong>.</p>
        <p>${paceText}</p>
        <p>${daysLeft > 0 ? `Safe to spend: <strong>${money(safePerDay)} a day</strong> for the remaining ${daysLeft} days to stay on budget.` : 'The month is over — see Insights for the full picture.'}</p>
      </div>
    </div>
  </section>

  <section class="grid-2">
    <article class="card">
      <h2>Where the money went</h2>
      <div class="donut-wrap">
        ${donut(cats.map((c) => ({ label: categoryById(c.id).name, value: c.spent, color: categoryById(c.id).color })))}
        <ul class="legend">${legend}</ul>
      </div>
      <p class="card-link"><a href="#/transactions">See every transaction →</a></p>
    </article>

    <article class="card">
      <h2>Budgets this month</h2>
      <ul class="budget-list">${budgetRows}</ul>
      <p class="card-link"><a href="#/budgets">Adjust budgets →</a></p>
    </article>
  </section>

  <section class="grid-2">
    <article class="card">
      <h2>Recent transactions</h2>
      <ul class="tx-list">${recentRows}</ul>
      <p class="card-link"><a href="#/transactions">All transactions →</a></p>
    </article>

    <article class="card">
      <h2>Bills still to pay</h2>
      ${openBills.length ? `<ul class="tx-list bill-mini">${billRows}</ul>
      <p class="muted">${money(dueTotal)} still due in ${monthLabel(state.month)} across ${openBills.length} bill${openBills.length === 1 ? '' : 's'}.</p>`
        : `<p class="muted">Every bill for ${monthLabel(state.month)} is marked paid. Nice work.</p>`}
      <p class="card-link"><a href="#/bills">Open bills →</a></p>
    </article>
  </section>

  <section class="grid-2">
    <article class="card">
      <h2>Savings goals</h2>
      <ul class="goal-mini-list">${goalCards}</ul>
      <p class="card-link"><a href="#/goals">Open goals →</a></p>
    </article>

    <article class="card">
      <h2>Your data stays yours</h2>
      <p class="muted">NestEgg keeps everything in this browser — no account, no tracking, no network requests. Use the month picker to look back at September and October.</p>
      <p class="fine-print"><button class="link-button" id="reset-demo">Reset demo data</button> · restores the Miller household's original three months.</p>
    </article>
  </section>`;

  bindMonthPicker(state, rerender);
  const reset = document.getElementById('reset-demo');
  if (reset) reset.addEventListener('click', () => {
    if (window.confirm('Reset NestEgg to the demo household data? Your own entries will be replaced.')) {
      localStorage.removeItem('nestegg-v2');
      location.hash = '#/';
      location.reload();
    }
  });
}
