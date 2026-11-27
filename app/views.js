// Views for NestEgg: one render function per hash route. Each view reads the
// store, builds its HTML, and wires up its own controls.

import { CATEGORIES, INCOME_CATEGORIES, MONTHS, categoryById } from './data.js';
import {
  addGoal, addToGoal, addTransaction, budgetSummary, categoryTotals,
  deleteTransaction, goalProgress, monthTotals, setBudget, setMonth,
  transactionsForMonth, totalsForAllMonths, updateTransaction,
} from './store.js';
import { dateLabel, money, moneyShort, monthLabel, monthShort, pct, todayIso } from './format.js';
import { donut, monthBars } from './charts.js';

function escapeHtml(text) {
  return String(text)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function monthPicker(state) {
  return `<label class="month-picker">Month
    <select id="month-select">${MONTHS.map((m) => `<option value="${m}"${m === state.month ? ' selected' : ''}>${monthLabel(m)}</option>`).join('')}</select>
  </label>`;
}

function bindMonthPicker(state, rerender) {
  const select = document.getElementById('month-select');
  if (select) select.addEventListener('change', () => { setMonth(state, select.value); rerender(); });
}

function statCard(label, value, sub, tone) {
  return `<div class="stat-card${tone ? ' stat-' + tone : ''}">
    <div class="stat-label">${label}</div>
    <div class="stat-value">${value}</div>
    <div class="stat-sub">${sub}</div>
  </div>`;
}

function budgetBar(spent, budget) {
  const ratio = budget > 0 ? spent / budget : 0;
  const width = Math.min(100, Math.round(ratio * 100));
  const tone = ratio > 1 ? 'over' : ratio > 0.85 ? 'warm' : 'ok';
  return `<div class="bar"><div class="bar-fill bar-${tone}" style="width:${width}%"></div></div>`;
}

// ---------------------------------------------------------------- dashboard
export function renderDashboard(state, rerender) {
  const totals = monthTotals(state, state.month);
  const summary = budgetSummary(state, state.month);
  const cats = categoryTotals(state, state.month).filter((c) => c.spent > 0);
  const topCats = cats.slice(0, 6);
  const recent = transactionsForMonth(state, state.month).slice(0, 6);
  const savingsRate = totals.income > 0 ? pct(totals.remaining, totals.income) : 0;
  const onTrack = summary.categories.filter((c) => c.budget > 0 && c.spent <= c.budget).length;
  const totalCats = summary.categories.filter((c) => c.budget > 0).length;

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

  document.getElementById('view').innerHTML = `
  <section class="page-head">
    <div>
      <h1>Your month at a glance</h1>
      <p class="lede">Income, spending and savings for the Miller household — everything below is live from your own records.</p>
    </div>
    ${monthPicker(state)}
  </section>

  <section class="stats" aria-label="Month summary">
    ${statCard('Income', money(totals.income), monthLabel(state.month), 'good')}
    ${statCard('Spending', money(totals.spending), pct(totals.spending, totals.income) + '% of income', totals.spending > totals.income ? 'bad' : '')}
    ${statCard('Left to save', money(totals.remaining), 'Savings rate ' + savingsRate + '%', totals.remaining >= 0 ? 'good' : 'bad')}
    ${statCard('Budgets on track', onTrack + ' of ' + totalCats, summary.over + ' categor' + (summary.over === 1 ? 'y' : 'ies') + ' over budget', summary.over ? 'warn' : 'good')}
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
      <h2>Savings goals</h2>
      <ul class="goal-mini-list">${goalCards}</ul>
      <p class="card-link"><a href="#/goals">Open goals →</a></p>
      <p class="fine-print">Your data lives only in this browser.
        <button class="link-button" id="reset-demo">Reset demo data</button></p>
    </article>
  </section>`;

  bindMonthPicker(state, rerender);
  const reset = document.getElementById('reset-demo');
  if (reset) reset.addEventListener('click', () => {
    if (window.confirm('Reset NestEgg to the demo household data? Your own entries will be replaced.')) {
      localStorage.removeItem('nestegg-v1');
      location.hash = '#/';
      location.reload();
    }
  });
}

// ------------------------------------------------------------ transactions
export function renderTransactions(state, rerender) {
  const all = transactionsForMonth(state, state.month);
  const totals = monthTotals(state, state.month);

  const catOptions = (selected) => [
    ...CATEGORIES.map((c) => `<option value="${c.id}"${c.id === selected ? ' selected' : ''}>${c.name}</option>`),
    ...INCOME_CATEGORIES.map((c) => `<option value="${c.id}"${c.id === selected ? ' selected' : ''}>${c.name} (income)</option>`),
  ].join('');

  const rows = all.map((t) => {
    const cat = CATEGORIES.find((c) => c.id === t.category)
      || INCOME_CATEGORIES.find((c) => c.id === t.category);
    return `<tr data-id="${t.id}">
      <td>${dateLabel(t.date)}</td>
      <td>${escapeHtml(t.description)}</td>
      <td><span class="cat-chip" style="--chip:${cat ? '#1e6b4a' : '#8a8f98'}">${cat ? cat.name : t.category}</span></td>
      <td class="num ${t.amount < 0 ? 'neg' : 'pos'}">${t.amount < 0 ? '−' : '+'}${money(Math.abs(t.amount))}</td>
      <td class="row-actions"><button class="small-btn" data-edit="${t.id}">Edit</button>
      <button class="small-btn danger" data-delete="${t.id}">Delete</button></td>
    </tr>`;
  }).join('');

  document.getElementById('view').innerHTML = `
  <section class="page-head">
    <div>
      <h1>Transactions</h1>
      <p class="lede">${all.length} entries in ${monthLabel(state.month)} · ${money(totals.income)} in, ${money(totals.spending)} out.</p>
    </div>
    ${monthPicker(state)}
  </section>

  <section class="grid-2 tx-layout">
    <article class="card">
      <h2>All transactions</h2>
      <div class="tx-filters">
        <label>Search <input type="search" id="tx-search" placeholder="e.g. GreenMart"></label>
        <label>Category
          <select id="tx-filter">
            <option value="">All categories</option>
            ${CATEGORIES.map((c) => `<option value="${c.id}">${c.name}</option>`).join('')}
            ${INCOME_CATEGORIES.map((c) => `<option value="${c.id}">${c.name} (income)</option>`).join('')}
          </select>
        </label>
      </div>
      <div class="table-wrap">
        <table class="tx-table">
          <thead><tr><th>Date</th><th>Description</th><th>Category</th><th class="num">Amount</th><th></th></tr></thead>
          <tbody id="tx-body">${rows || '<tr><td colspan="5" class="empty">No transactions match. Add one on the right.</td></tr>'}</tbody>
        </table>
      </div>
      <p class="fine-print" id="tx-count"></p>
    </article>

    <article class="card">
      <h2 id="form-title">Add a transaction</h2>
      <form id="tx-form" class="form">
        <input type="hidden" id="tx-id" value="">
        <label>Date <input type="date" id="tx-date" value="${todayIso()}" required></label>
        <label>Description <input type="text" id="tx-desc" placeholder="e.g. Weekly shop — GreenMart" required maxlength="80"></label>
        <label>Category <select id="tx-cat">${catOptions('groceries')}</select></label>
        <label>Type
          <select id="tx-type">
            <option value="expense">Spending</option>
            <option value="income">Income</option>
          </select>
        </label>
        <label>Amount ($) <input type="number" id="tx-amount" min="0.01" step="0.01" placeholder="0.00" required></label>
        <div class="form-actions">
          <button type="submit" class="btn primary" id="tx-submit">Add transaction</button>
          <button type="button" class="btn" id="tx-cancel" hidden>Cancel edit</button>
        </div>
        <p class="form-note" id="tx-note"></p>
      </form>
    </article>
  </section>`;

  bindMonthPicker(state, rerender);

  const body = document.getElementById('tx-body');
  const count = document.getElementById('tx-count');
  const search = document.getElementById('tx-search');
  const filter = document.getElementById('tx-filter');

  function applyFilters() {
    const q = search.value.trim().toLowerCase();
    const cat = filter.value;
    let shown = 0;
    for (const row of body.querySelectorAll('tr[data-id]')) {
      const tx = all.find((t) => t.id === row.dataset.id);
      const matchQ = !q || tx.description.toLowerCase().includes(q);
      const matchC = !cat || tx.category === cat;
      row.hidden = !(matchQ && matchC);
      if (matchQ && matchC) shown += 1;
    }
    count.textContent = shown + ' of ' + all.length + ' shown.';
  }
  search.addEventListener('input', applyFilters);
  filter.addEventListener('change', applyFilters);
  applyFilters();

  const form = document.getElementById('tx-form');
  const idField = document.getElementById('tx-id');
  const dateField = document.getElementById('tx-date');
  const descField = document.getElementById('tx-desc');
  const catField = document.getElementById('tx-cat');
  const typeField = document.getElementById('tx-type');
  const amountField = document.getElementById('tx-amount');
  const note = document.getElementById('tx-note');
  const submitBtn = document.getElementById('tx-submit');
  const cancelBtn = document.getElementById('tx-cancel');
  const formTitle = document.getElementById('form-title');

  body.addEventListener('click', (event) => {
    const editBtn = event.target.closest('[data-edit]');
    const delBtn = event.target.closest('[data-delete]');
    if (delBtn) {
      const tx = all.find((t) => t.id === delBtn.dataset.delete);
      if (tx && window.confirm('Delete "' + tx.description + '" (' + money(Math.abs(tx.amount)) + ')?')) {
        deleteTransaction(state, tx.id);
        rerender();
      }
      return;
    }
    if (editBtn) {
      const tx = all.find((t) => t.id === editBtn.dataset.edit);
      if (!tx) return;
      idField.value = tx.id;
      dateField.value = tx.date;
      descField.value = tx.description;
      catField.value = tx.category;
      typeField.value = tx.amount < 0 ? 'expense' : 'income';
      amountField.value = (Math.abs(tx.amount) / 100).toFixed(2);
      formTitle.textContent = 'Edit transaction';
      submitBtn.textContent = 'Save changes';
      cancelBtn.hidden = false;
      form.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  });

  cancelBtn.addEventListener('click', () => rerender());

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const cents = Math.round(Number(amountField.value) * 100);
    if (!cents || cents <= 0) {
      note.textContent = 'Enter an amount above $0.00.';
      return;
    }
    const fields = {
      date: dateField.value || todayIso(),
      description: descField.value,
      category: catField.value,
      amount: typeField.value === 'expense' ? -cents : cents,
    };
    if (idField.value) {
      updateTransaction(state, idField.value, fields);
      note.textContent = 'Transaction updated.';
    } else {
      addTransaction(state, fields);
      note.textContent = 'Transaction added to ' + monthLabel(fields.date.slice(0, 7)) + '.';
    }
    rerender();
  });
}

// ------------------------------------------------------------------ budgets
export function renderBudgets(state, rerender) {
  const summary = budgetSummary(state, state.month);
  const totals = monthTotals(state, state.month);

  const rows = summary.categories.map((c) => {
    const cat = categoryById(c.id);
    const left = c.budget - c.spent;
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
      <label class="budget-edit">Monthly budget $
        <input type="number" min="0" step="1" value="${(c.budget / 100).toFixed(0)}" data-budget="${c.id}" aria-label="Monthly budget for ${cat.name}">
      </label>
    </li>`;
  }).join('');

  document.getElementById('view').innerHTML = `
  <section class="page-head">
    <div>
      <h1>Budgets for ${monthLabel(state.month)}</h1>
      <p class="lede">Give every dollar a job before the month begins. Type a new monthly budget and it saves straight away.</p>
    </div>
    ${monthPicker(state)}
  </section>

  <section class="stats" aria-label="Budget summary">
    ${statCard('Total budgeted', money(summary.budgeted), 'Across ' + summary.categories.filter((c) => c.budget > 0).length + ' categories', '')}
    ${statCard('Spent so far', money(summary.spent), pct(summary.spent, summary.budgeted) + '% of the plan', summary.spent > summary.budgeted ? 'bad' : '')}
    ${statCard('Budget remaining', money(Math.max(0, summary.budgeted - summary.spent)), summary.over + ' categor' + (summary.over === 1 ? 'y' : 'ies') + ' over budget', summary.over ? 'warn' : 'good')}
    ${statCard('Income this month', money(totals.income), 'Unbudgeted income: ' + money(Math.max(0, totals.income - summary.budgeted)), '')}
  </section>

  <section class="card">
    <h2>Category budgets</h2>
    <ul class="budget-grid">${rows}</ul>
    <p class="fine-print">Budgets are monthly. Changing a number here updates the Dashboard bars immediately, and the change is saved in this browser.</p>
  </section>

  <section class="card tip-card">
    <h2>How to set a budget that sticks</h2>
    <ol class="tips">
      <li><strong>Start with last month.</strong> Your November spending is already here — copy the categories that felt right and trim the ones that did not.</li>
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

// -------------------------------------------------------------------- goals
export function renderGoals(state, rerender) {
  const totals = monthTotals(state, state.month);
  const totalSaved = state.goals.reduce((s, g) => s + g.saved, 0);
  const totalTarget = state.goals.reduce((s, g) => s + g.target, 0);

  const cards = state.goals.map((g) => {
    const progress = goalProgress(g);
    const remaining = g.target - g.saved;
    return `<li class="card goal-card">
      <h2>${escapeHtml(g.name)}</h2>
      ${g.note ? `<p class="muted">${escapeHtml(g.note)}</p>` : ''}
      <div class="goal-numbers"><strong>${money(g.saved)}</strong> <span class="muted">saved of ${money(g.target)}</span></div>
      <div class="bar big"><div class="bar-fill bar-ok" style="width:${progress}%"></div></div>
      <p class="goal-status">${progress}% there · ${remaining > 0 ? money(remaining) + ' to go' : 'Goal reached — well done!'}</p>
      <form class="goal-add" data-goal="${g.id}">
        <label>Add to this goal $ <input type="number" min="1" step="1" placeholder="50" required></label>
        <button type="submit" class="btn primary">Add money</button>
      </form>
    </li>`;
  }).join('');

  document.getElementById('view').innerHTML = `
  <section class="page-head">
    <div>
      <h1>Savings goals</h1>
      <p class="lede">${money(totalSaved)} saved toward ${money(totalTarget)} of goals. ${money(totals.remaining)} is left from ${monthLabel(state.month)} to put toward them.</p>
    </div>
    ${monthPicker(state)}
  </section>

  <ul class="goal-grid">${cards}</ul>

  <section class="card">
    <h2>Start a new goal</h2>
    <form id="goal-form" class="form inline-form">
      <label>Goal name <input type="text" id="goal-name" placeholder="e.g. New bikes for the kids" required maxlength="60"></label>
      <label>Target amount ($) <input type="number" id="goal-target" min="1" step="1" placeholder="500" required></label>
      <button type="submit" class="btn primary">Create goal</button>
    </form>
    <p class="fine-print">Goals are saved in this browser. Adding money to a goal records your progress — it does not move money anywhere.</p>
  </section>`;

  bindMonthPicker(state, rerender);
  document.querySelectorAll('.goal-add').forEach((form) => {
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const input = form.querySelector('input');
      const cents = Math.round(Number(input.value) * 100);
      if (!cents || cents <= 0) return;
      addToGoal(state, form.dataset.goal, cents);
      rerender();
    });
  });
  document.getElementById('goal-form').addEventListener('submit', (event) => {
    event.preventDefault();
    const name = document.getElementById('goal-name').value;
    const target = Math.round(Number(document.getElementById('goal-target').value) * 100);
    if (!name.trim() || !target || target <= 0) return;
    addGoal(state, name, target);
    rerender();
  });
}

// ----------------------------------------------------------------- insights
export function renderInsights(state, rerender) {
  const months = totalsForAllMonths(state);
  const current = monthTotals(state, state.month);
  const cats = categoryTotals(state, state.month);
  const needs = cats.filter((c) => categoryById(c.id).kind === 'need').reduce((s, c) => s + c.spent, 0);
  const wants = cats.filter((c) => categoryById(c.id).kind === 'want').reduce((s, c) => s + c.spent, 0);
  const saved = Math.max(0, current.income - current.spending);
  const base = Math.max(1, current.income);
  const needPct = pct(needs, base);
  const wantPct = pct(wants, base);
  const savePct = pct(saved, base);

  const top = cats.filter((c) => c.spent > 0).slice(0, 3);
  const over = cats.filter((c) => c.spent > c.budget && c.budget > 0);
  const prev = months.find((m) => m.month !== state.month);
  const change = prev ? current.spending - prev.spending : 0;

  const tips = [];
  if (over.length) {
    tips.push(`<strong>${over.map((c) => categoryById(c.id).name).join(', ')}</strong> ran over budget in ${monthLabel(state.month)} — ${over.length === 1 ? 'that category' : 'those categories'} took ${money(over.reduce((s, c) => s + (c.spent - c.budget), 0))} more than planned. Consider raising the budget or trimming one outing.`);
  }
  if (top.length) {
    tips.push(`<strong>${categoryById(top[0].id).name}</strong> is your biggest spend at ${money(top[0].spent)} (${pct(top[0].spent, current.spending)}% of all spending). Housing aside, the next biggest is <strong>${top[1] ? categoryById(top[1].id).name : '—'}</strong>.`);
  }
  if (change !== 0 && prev) {
    tips.push(`Spending is ${change > 0 ? 'up' : 'down'} ${money(Math.abs(change))} versus ${monthShort(prev.month)} (${pct(Math.abs(change), prev.spending)}%). ${change > 0 ? 'The rise came mostly from the categories above.' : 'Nice — the household kept more of its income this month.'}`);
  }
  tips.push(`Your 50/30/20 check: needs ${needPct}% (aim ≤ 50%), wants ${wantPct}% (aim ≤ 30%), saved ${savePct}% (aim ≥ 20%). ${savePct >= 20 ? 'You are hitting the savings target — keep it up.' : 'To reach a 20% savings rate, move ' + money(Math.round(base * 0.2) - saved) + ' more to a goal this month.'}`);

  document.getElementById('view').innerHTML = `
  <section class="page-head">
    <div>
      <h1>Insights</h1>
      <p class="lede">What ${monthLabel(state.month)} actually says about the household's money — no guesswork, just your own numbers.</p>
    </div>
    ${monthPicker(state)}
  </section>

  <section class="grid-2">
    <article class="card">
      <h2>Income vs spending</h2>
      ${monthBars(months.map((m) => ({ label: monthShort(m.month), income: m.income, spending: m.spending })))}
      <p class="muted">October: ${money(months[0].income)} in, ${money(months[0].spending)} out. November: ${money(months[1].income)} in, ${money(months[1].spending)} out.</p>
    </article>

    <article class="card">
      <h2>The 50 / 30 / 20 rule</h2>
      <p class="muted">A classic split: at most 50% of income on needs, 30% on wants, 20% saved. Here is ${monthLabel(state.month)}:</p>
      <ul class="split-list">
        <li><span>Needs</span><div class="bar"><div class="bar-fill bar-ok" style="width:${Math.min(100, needPct)}%"></div></div><strong>${needPct}% · ${money(needs)}</strong></li>
        <li><span>Wants</span><div class="bar"><div class="bar-fill bar-warm" style="width:${Math.min(100, wantPct)}%"></div></div><strong>${wantPct}% · ${money(wants)}</strong></li>
        <li><span>Saved</span><div class="bar"><div class="bar-fill bar-good" style="width:${Math.min(100, savePct)}%"></div></div><strong>${savePct}% · ${money(saved)}</strong></li>
      </ul>
      <p class="fine-print">Needs: housing, groceries, transport, utilities, health, kids &amp; school. Wants: dining, entertainment, clothing, subscriptions, pets, other.</p>
    </article>
  </section>

  <section class="card">
    <h2>What to do next</h2>
    <ol class="tips">${tips.map((t) => `<li>${t}</li>`).join('')}</ol>
    <p class="card-link"><a href="#/budgets">Adjust budgets →</a> &nbsp;·&nbsp; <a href="#/goals">Feed a goal →</a></p>
  </section>`;

  bindMonthPicker(state, rerender);
}
