// NestEgg v3 — Envelopes: zero-based envelope budgeting. At the start of
// the month every dollar of income is assigned to an envelope (or to
// savings); spending comes out of its envelope, and whatever is left
// rolls over. The Sankey diagram shows the whole flow at a glance, and
// money can be moved between envelopes when plans change.

import { categoryById } from './data.js';
import { fmtMoney } from './format.js';
import { envelopeSummary, monthTotals, moveEnvelope } from './store.js';
import { sankeyChart } from './charts.js';
import { bindMonthPicker, budgetRow, monthPicker, pageHead } from './views.js';

export function renderEnvelopes(state, render) {
  const month = state.month;
  const envs = envelopeSummary(state, month);
  const totals = monthTotals(state, month);
  const funded = envs.reduce((s, e) => s + e.funded, 0);
  const spent = envs.reduce((s, e) => s + e.spent, 0);
  const left = envs.reduce((s, e) => s + e.left, 0);
  const toSavings = Math.max(0, totals.income - funded);
  const over = envs.filter((e) => e.left < 0);

  // Sankey middle nodes: the five biggest envelopes, then the rest grouped.
  const sorted = envs.slice().sort((a, b) => b.funded - a.funded);
  const top = sorted.slice(0, 5);
  const rest = sorted.slice(5);
  const middles = [
    ...top.map((e) => ({ label: e.name, color: e.color, funded: e.funded, spent: e.spent, left: Math.max(0, e.left) })),
    {
      label: 'Other envelopes',
      color: '#8a8f98',
      funded: rest.reduce((s, e) => s + e.funded, 0),
      spent: rest.reduce((s, e) => s + e.spent, 0),
      left: Math.max(0, rest.reduce((s, e) => s + e.left, 0)),
    },
  ];

  const view = document.getElementById('view');
  view.innerHTML = `
  ${pageHead('Envelopes', 'Give every dollar a job: income is assigned to envelopes, spending comes out of its envelope, and what is left rolls over to next month.', monthPicker(state, render))}
  <section class="stat-grid">
    <div class="stat-card"><div class="stat-label">Income assigned</div><div class="stat-value">${fmtMoney(funded)}</div><div class="stat-sub">of ${fmtMoney(totals.income)} income this month</div></div>
    <div class="stat-card"><div class="stat-label">Spent from envelopes</div><div class="stat-value">${fmtMoney(spent)}</div><div class="stat-sub">${Math.round((spent / Math.max(1, funded)) * 100)}% of what was assigned</div></div>
    <div class="stat-card${left < 0 ? ' tone-bad' : ' tone-good'}"><div class="stat-label">Left in envelopes</div><div class="stat-value">${fmtMoney(left)}</div><div class="stat-sub">rolls over to next month</div></div>
    <div class="stat-card"><div class="stat-label">To savings &amp; debt</div><div class="stat-value">${fmtMoney(toSavings)}</div><div class="stat-sub">income not assigned to an envelope</div></div>
  </section>

  <section class="card">
    <h2>Where the money flows</h2>
    <p class="muted">Income on the left flows into one envelope per category — and whatever is not assigned goes to savings and debt.</p>
    ${sankeyChart({ total: totals.income, middles, savings: { label: 'Savings & debt', amount: toSavings } })}
    <h3>Spent vs left, envelope by envelope</h3>
    <p class="muted">The dark slice is what the household spent; the pale slice is what is still in the envelope. A bar that runs past its end means the envelope overspent.</p>
    ${envs.map((e) => {
      const over = e.spent > e.available;
      const spentPct = e.available > 0 ? Math.min(100, (e.spent / e.available) * 100) : (e.spent > 0 ? 100 : 0);
      return `<div class="budget-row">
        <div class="budget-head"><span class="dot" style="background:${e.color}"></span><span class="budget-name">${e.name}</span><span class="budget-figures">${fmtMoney(e.spent)} spent · ${over ? 'over by ' + fmtMoney(-e.left) : fmtMoney(e.left) + ' left'}</span></div>
        <div class="split-bar"><div style="width:${spentPct}%;background:${e.color}"></div><div style="width:${Math.max(0, 100 - spentPct)}%;background:#dce8d8"></div></div>
      </div>`;
    }).join('')}
  </section>

  ${over.length ? `<section class="card warn-card"><h2>Overstuffed envelopes</h2><p>${over.map((e) => `<strong>${e.name}</strong> is over by ${fmtMoney(-e.left)}`).join(' · ')} Move money from another envelope below instead of breaking the budget.</p></section>` : ''}

  <section class="card">
    <h2>All envelopes</h2>
    ${envs.map((e) => budgetRow(categoryById(e.id), e.spent, e.available)).join('')}
  </section>

  <section class="card">
    <h2>Move money between envelopes</h2>
    <p class="muted">Plans change — move money instead of overspending. The move takes from what is actually left in the envelope.</p>
    <form id="env-move" class="form-grid">
      <label>From <select id="env-from">${envs.map((e) => `<option value="${e.id}">${e.name} (${fmtMoney(Math.max(0, e.left))} left)</option>`).join('')}</select></label>
      <label>To <select id="env-to">${envs.map((e) => `<option value="${e.id}">${e.name}</option>`).join('')}</select></label>
      <label>Amount ($) <input type="number" id="env-amount" min="1" step="1" required placeholder="25"></label>
      <button class="btn btn-primary" type="submit">Move money</button>
      <p class="form-note" id="env-msg"></p>
    </form>
  </section>`;

  document.getElementById('env-move').addEventListener('submit', (e) => {
    e.preventDefault();
    const from = document.getElementById('env-from').value;
    const to = document.getElementById('env-to').value;
    const cents = Math.round(Number(document.getElementById('env-amount').value) * 100);
    const msg = document.getElementById('env-msg');
    if (from === to) {
      msg.textContent = 'Pick two different envelopes.';
      return;
    }
    const ok = moveEnvelope(state, from, to, cents);
    if (!ok) {
      msg.textContent = 'Not enough left in that envelope — try a smaller amount.';
      return;
    }
    render();
  });

  bindMonthPicker(state, render);
}
