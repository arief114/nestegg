// Savings goals for NestEgg v2: each goal shows its progress, the monthly
// amount the household puts toward it, and the month it should be reached at
// that pace. Adding money and setting the monthly amount both save at once.

import { addGoal, addToGoal, goalProgress, goalProjection, monthTotals, setGoalMonthly } from './store.js';
import { money, monthLabel } from './format.js';
import { bindMonthPicker, escapeHtml, pageHead } from './views.js';

export function renderGoals(state, rerender) {
  const totals = monthTotals(state, state.month);
  const totalSaved = state.goals.reduce((s, g) => s + g.saved, 0);
  const totalTarget = state.goals.reduce((s, g) => s + g.target, 0);
  const totalMonthly = state.goals.reduce((s, g) => s + (g.monthly || 0), 0);

  const cards = state.goals.map((g) => {
    const progress = goalProgress(g);
    const remaining = g.target - g.saved;
    const projection = goalProjection(g, state.month);
    const eta = projection.done
      ? 'Goal reached — well done!'
      : projection.monthsLeft === null
        ? 'Set a monthly amount to see when this goal lands.'
        : `At ${money(g.monthly || 0)} a month, done in ${projection.monthsLeft} month${projection.monthsLeft === 1 ? '' : 's'} — around ${monthLabel(projection.finish)}.`;
    return `<li class="card goal-card">
      <h2>${escapeHtml(g.name)}</h2>
      ${g.note ? `<p class="muted">${escapeHtml(g.note)}</p>` : ''}
      <div class="goal-numbers"><strong>${money(g.saved)}</strong> <span class="muted">saved of ${money(g.target)}</span></div>
      <div class="bar big"><div class="bar-fill bar-ok" style="width:${progress}%"></div></div>
      <p class="goal-status">${progress}% there · ${remaining > 0 ? money(remaining) + ' to go' : 'Goal reached — well done!'}</p>
      <p class="goal-eta">${eta}</p>
      <form class="goal-add" data-goal="${g.id}">
        <label>Add to this goal $ <input type="number" min="1" step="1" placeholder="50" required></label>
        <button type="submit" class="btn primary">Add money</button>
      </form>
      <label class="budget-edit goal-monthly">Monthly amount $
        <input type="number" min="0" step="1" value="${((g.monthly || 0) / 100).toFixed(0)}" data-monthly="${g.id}" aria-label="Monthly amount for ${escapeHtml(g.name)}">
      </label>
    </li>`;
  }).join('');

  document.getElementById('view').innerHTML = `
  ${pageHead('Savings goals', `${money(totalSaved)} saved toward ${money(totalTarget)} of goals. ${money(totals.remaining)} is left from ${monthLabel(state.month)} to put toward them — ${money(totalMonthly)} a month is already promised to goals.`, state)}

  <ul class="goal-grid">${cards}</ul>

  <section class="card">
    <h2>Start a new goal</h2>
    <form id="goal-form" class="form inline-form">
      <label>Goal name <input type="text" id="goal-name" placeholder="e.g. New bikes for the kids" required maxlength="60"></label>
      <label>Target amount ($) <input type="number" id="goal-target" min="1" step="1" placeholder="500" required></label>
      <label>Monthly amount ($) <input type="number" id="goal-monthly" min="0" step="1" placeholder="50"></label>
      <button type="submit" class="btn primary">Create goal</button>
    </form>
    <p class="fine-print">Goals are saved in this browser. Adding money to a goal records your progress — it does not move money anywhere. The monthly amount is what the projection uses; change it any time and the finish date moves with it.</p>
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
  document.querySelectorAll('[data-monthly]').forEach((input) => {
    input.addEventListener('change', () => {
      const cents = Math.round(Number(input.value || 0) * 100);
      setGoalMonthly(state, input.dataset.monthly, cents);
      rerender();
    });
  });
  document.getElementById('goal-form').addEventListener('submit', (event) => {
    event.preventDefault();
    const name = document.getElementById('goal-name').value;
    const target = Math.round(Number(document.getElementById('goal-target').value) * 100);
    const monthly = Math.round(Number(document.getElementById('goal-monthly').value || 0) * 100);
    if (!name.trim() || !target || target <= 0) return;
    addGoal(state, name, target, monthly);
    rerender();
  });
}
