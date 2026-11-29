// NestEgg v3 — Goals: savings goals with progress, a monthly amount per
// goal, and a projected finish month at that pace — plus the emergency
// fund, the one goal that comes first: three months of needs, tracked
// on its own.

import { addMonths, fmtMoney, monthLabel } from './format.js';
import {
  addGoal, addToGoal, emergencyFund, goalProgress, goalProjection,
  setEmergency, setGoalMonthly,
} from './store.js';
import { pageHead, progressBar } from './views.js';

function esc(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function renderGoals(state, render) {
  const month = state.month;
  const fund = emergencyFund(state);

  const view = document.getElementById('view');
  view.innerHTML = `
  ${pageHead('Goals & emergency fund', 'What the household is saving for — and the cushion that comes before all of it.')}
  <section class="card fund-card">
    <h2>Emergency fund — the goal that comes first</h2>
    <div class="fund-grid">
      <div>
        <p class="runway-big">${fund.pct}% <span>funded</span></p>
        <p class="muted">${fmtMoney(fund.saved)} saved of a ${fmtMoney(fund.target)} target — three months of needs. That covers <strong>${fund.monthsCovered.toFixed(1)} months</strong> if the income stopped.</p>
        ${progressBar(fund.pct, '#1e6b4a')}
      </div>
      <form id="fund-form" class="form-grid">
        <label>Saved so far ($) <input type="number" id="fund-saved" min="0" step="10" value="${Math.round(fund.saved / 100)}"></label>
        <label>Adding each month ($) <input type="number" id="fund-monthly" min="0" step="10" value="${Math.round(fund.monthly / 100)}"></label>
        <button class="btn btn-primary" type="submit">Update fund</button>
        <p class="form-note">${fund.monthsToFull === null ? 'Set a monthly amount to see the finish date.' : fund.monthsToFull === 0 ? 'The fund is full — well done.' : 'Full in about ' + fund.monthsToFull + ' months (' + monthLabel(addMonths(month, fund.monthsToFull)) + ') at this pace.'}</p>
      </form>
    </div>
  </section>

  <section class="card">
    <h2>Savings goals</h2>
    ${state.goals.map((g) => {
      const proj = goalProjection(g, month);
      return `<div class="goal-card">
        <div class="goal-head"><strong>${esc(g.name)}</strong><span class="muted">${fmtMoney(g.saved)} of ${fmtMoney(g.target)} · ${goalProgress(g)}%</span></div>
        ${progressBar(goalProgress(g))}
        <p class="muted">${esc(g.note || '')}</p>
        <p class="card-note">${proj.done ? 'Reached!' : proj.monthsLeft === null ? 'Set a monthly amount to see when this lands.' : 'At ' + fmtMoney(g.monthly) + ' a month: ' + proj.monthsLeft + ' months to go, landing ' + monthLabel(proj.finish) + '.'}</p>
        <form class="form-inline" data-goal="${g.id}">
          <label>Add ($) <input type="number" min="0" step="1" required placeholder="50"></label>
          <label>Monthly ($) <input type="number" min="0" step="1" value="${Math.round(g.monthly / 100)}" data-monthly></label>
          <button class="btn btn-small" type="submit">Save</button>
        </form>
      </div>`;
    }).join('')}
  </section>

  <section class="card">
    <h2>Start a new goal</h2>
    <form id="goal-add" class="form-grid">
      <label>Goal name <input type="text" id="goal-name" required placeholder="e.g. New sofa" maxlength="60"></label>
      <label>Target ($) <input type="number" id="goal-target" min="1" step="1" required placeholder="800"></label>
      <label>Monthly ($) <input type="number" id="goal-monthly" min="0" step="1" value="50"></label>
      <button class="btn btn-primary" type="submit">Create goal</button>
    </form>
  </section>`;

  document.getElementById('fund-form').addEventListener('submit', (e) => {
    e.preventDefault();
    setEmergency(
      state,
      Math.round(Number(document.getElementById('fund-saved').value) * 100),
      Math.round(Number(document.getElementById('fund-monthly').value) * 100),
    );
    render();
  });

  view.querySelectorAll('[data-goal]').forEach((form) => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const goalId = form.dataset.goal;
      const addInput = form.querySelector('input[type="number"]');
      const monthlyInput = form.querySelector('[data-monthly]');
      const add = Math.round(Number(addInput.value) * 100);
      if (add > 0) addToGoal(state, goalId, add);
      setGoalMonthly(state, goalId, Math.round(Number(monthlyInput.value) * 100));
      render();
    });
  });

  document.getElementById('goal-add').addEventListener('submit', (e) => {
    e.preventDefault();
    addGoal(
      state,
      document.getElementById('goal-name').value,
      Math.round(Number(document.getElementById('goal-target').value) * 100),
      Math.round(Number(document.getElementById('goal-monthly').value) * 100),
    );
    render();
  });
}
