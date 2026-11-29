// NestEgg v3 — Debt snowball: every debt in one place, a payoff order,
// and a simulator. Pay the minimum on everything, throw the extra payment
// at one target debt, and watch the debt-free date move. Snowball attacks
// the smallest balance first (quick wins); avalanche attacks the highest
// rate first (least interest).

import { fmtMoney, monthLabel, addMonths } from './format.js';
import {
  addDebt, deleteDebt, debtOrder, setDebtStrategy, setExtraPayment,
  simulatePayoff,
} from './store.js';
import { pageHead, progressBar } from './views.js';

function esc(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function renderDebt(state, render) {
  const month = state.month;
  const strategy = state.debtStrategy || 'snowball';
  const extra = state.extraPayment || 0;
  const plan = simulatePayoff(state.debts, extra, strategy);
  const other = simulatePayoff(state.debts, extra, strategy === 'snowball' ? 'avalanche' : 'snowball');
  const totalDebt = plan.totalDebt;
  const totalMin = plan.minTotal;

  const view = document.getElementById('view');
  view.innerHTML = `
  ${pageHead('Debt snowball', 'Three debts, one plan. Minimums on everything, the extra payment on one target — and a date when the household is debt-free.')}
  <section class="stat-grid">
    <div class="stat-card"><div class="stat-label">Total debt</div><div class="stat-value">${fmtMoney(totalDebt)}</div><div class="stat-sub">across ${state.debts.length} debts</div></div>
    <div class="stat-card"><div class="stat-label">Minimums a month</div><div class="stat-value">${fmtMoney(totalMin)}</div><div class="stat-sub">plus ${fmtMoney(extra)} extra</div></div>
    <div class="stat-card tone-good"><div class="stat-label">Debt-free in</div><div class="stat-value">${plan.paidOff ? plan.months + ' mo' : '—'}</div><div class="stat-sub">${plan.paidOff ? monthLabel(addMonths(month, plan.months)) : 'not reachable at this pace'}</div></div>
    <div class="stat-card"><div class="stat-label">Interest along the way</div><div class="stat-value">${fmtMoney(plan.totalInterest)}</div><div class="stat-sub">${strategy === 'snowball' ? 'Snowball' : 'Avalanche'} order · the other order would cost ${fmtMoney(other.totalInterest)}</div></div>
  </section>

  <section class="card">
    <h2>Payoff order — ${strategy === 'snowball' ? 'snowball (smallest first)' : 'avalanche (highest rate first)'}</h2>
    <p class="muted">The extra ${fmtMoney(extra)} a month goes to the first debt still standing. When it is gone, the whole payment rolls to the next one.</p>
    <ol class="debt-order">
      ${plan.order.map((d, i) => {
        const payoffMonth = plan.paidOffMonth.get(d.id);
        return `<li>
          <span class="debt-rank">${i + 1}</span>
          <span class="debt-name"><strong>${esc(d.name)}</strong><br><span class="muted">${d.note || ''}</span></span>
          <span class="debt-figures"><strong>${fmtMoney(d.balance)}</strong><br><span class="muted">${d.apr}% APR · min ${fmtMoney(d.minPayment)}/mo</span></span>
          <span class="debt-done">${payoffMonth ? 'cleared in month ' + payoffMonth + ' (' + monthLabel(addMonths(month, payoffMonth)) + ')' : '—'}</span>
          <button class="link-btn danger" type="button" data-del-debt="${d.id}">Remove</button>
        </li>`;
      }).join('')}
    </ol>
    <form id="debt-sim" class="form-grid">
      <label>Extra payment each month ($) <input type="number" id="debt-extra" min="0" step="10" value="${Math.round(extra / 100)}"></label>
      <label>Strategy <select id="debt-strategy">
        <option value="snowball"${strategy === 'snowball' ? ' selected' : ''}>Snowball — smallest balance first</option>
        <option value="avalanche"${strategy === 'avalanche' ? ' selected' : ''}>Avalanche — highest rate first</option>
      </select></label>
      <button class="btn btn-primary" type="submit">Run the plan</button>
    </form>
    <p class="card-note">At the current pace the household pays ${fmtMoney(plan.monthlyBudget)} a month toward debt and is debt-free in ${plan.months} months, paying ${fmtMoney(plan.totalInterest)} in interest. ${strategy === 'snowball' ? 'The avalanche would save ' + fmtMoney(Math.max(0, plan.totalInterest - other.totalInterest)) + ' in interest — but the snowball’s quick wins keep people going.' : 'The snowball would cost ' + fmtMoney(Math.max(0, other.totalInterest - plan.totalInterest)) + ' more in interest — but its quick wins keep people going.'}</p>
  </section>

  <section class="card">
    <h2>Add a debt</h2>
    <form id="debt-add" class="form-grid">
      <label>Name <input type="text" id="debt-name" required placeholder="e.g. Store card" maxlength="60"></label>
      <label>Balance ($) <input type="number" id="debt-balance" min="1" step="0.01" required placeholder="1200"></label>
      <label>APR (%) <input type="number" id="debt-apr" min="0" step="0.1" required placeholder="19.9"></label>
      <label>Minimum a month ($) <input type="number" id="debt-min" min="0" step="0.01" required placeholder="35"></label>
      <button class="btn btn-primary" type="submit">Add debt</button>
    </form>
  </section>`;

  document.getElementById('debt-sim').addEventListener('submit', (e) => {
    e.preventDefault();
    setExtraPayment(state, Math.round(Number(document.getElementById('debt-extra').value) * 100));
    setDebtStrategy(state, document.getElementById('debt-strategy').value);
    render();
  });

  document.getElementById('debt-add').addEventListener('submit', (e) => {
    e.preventDefault();
    addDebt(
      state,
      document.getElementById('debt-name').value,
      Math.round(Number(document.getElementById('debt-balance').value) * 100),
      Number(document.getElementById('debt-apr').value),
      Math.round(Number(document.getElementById('debt-min').value) * 100),
    );
    render();
  });

  view.querySelectorAll('[data-del-debt]').forEach((btn) => {
    btn.addEventListener('click', () => {
      deleteDebt(state, btn.dataset.delDebt);
      render();
    });
  });
}
