// NestEgg v3 — Runway: how long the household's cash lasts. The burn
// rate comes from the last three months of real spending; the forecast
// shows cash over the next year at the current pace and at a trimmed
// pace, so the household can see what cutting back buys.

import { fmtMoney, monthLabel, addMonths } from './format.js';
import { runwayFigures, runwayProjection, setCash } from './store.js';
import { runwayBars } from './charts.js';
import { pageHead, progressBar } from './views.js';

export function renderRunway(state, render) {
  const base = runwayFigures(state);
  const trim = state.runwayTrim ?? 0;
  const proj = runwayProjection(state, trim);
  const monthsAtTrim = proj.burn > 0 ? base.cash / proj.burn : Infinity;
  const essentialMonths = base.essentialMonths;

  const view = document.getElementById('view');
  view.innerHTML = `
  ${pageHead('Runway', 'If the income stopped tomorrow, how long could the household keep going? The answer comes from its own last three months.')}
  <section class="stat-grid">
    <div class="stat-card"><div class="stat-label">Cash on hand</div><div class="stat-value">${fmtMoney(base.cash)}</div><div class="stat-sub">savings outside the envelopes</div></div>
    <div class="stat-card"><div class="stat-label">Burn rate</div><div class="stat-value">${fmtMoney(Math.round(base.burn))}/mo</div><div class="stat-sub">average spending, last 3 months</div></div>
    <div class="stat-card tone-good"><div class="stat-label">Runway at this pace</div><div class="stat-value">${base.months.toFixed(1)} mo</div><div class="stat-sub">until ${monthLabel(addMonths(state.month, Math.floor(base.months)))}</div></div>
    <div class="stat-card"><div class="stat-label">Needs only</div><div class="stat-value">${essentialMonths.toFixed(1)} mo</div><div class="stat-sub">at ${fmtMoney(Math.round(base.essentialBurn))} a month for needs</div></div>
  </section>

  <section class="card">
    <h2>Cash over the next 12 months</h2>
    <p class="muted">Income keeps coming in at the recent average of ${fmtMoney(Math.round(base.avgIncome))} a month; spending leaves at the burn rate. Cash never goes below zero in this forecast.</p>
    ${runwayBars(proj.months)}
    <form id="runway-sim" class="form-grid">
      <label>Trim wants by <input type="range" id="runway-trim" min="0" max="50" step="5" value="${trim}"> <strong id="runway-trim-val">${trim}%</strong></label>
      <label>Cash on hand ($) <input type="number" id="runway-cash" min="0" step="10" value="${Math.round(base.cash / 100)}"></label>
      <button class="btn btn-primary" type="submit">Update forecast</button>
    </form>
    <p class="card-note">Trimming wants by ${trim}% cuts the burn to ${fmtMoney(Math.round(proj.burn))} a month — and stretches the runway to <strong>${monthsAtTrim.toFixed(1)} months</strong>. Every 10% trimmed buys roughly ${((base.cash / (base.essentialBurn + (base.burn - base.essentialBurn) * 0.9)) - base.months).toFixed(1)} extra months.</p>
  </section>

  <section class="card">
    <h2>What the runway is made of</h2>
    <ul class="tips">
      <li><strong>Burn ${fmtMoney(Math.round(base.burn))}/mo</strong> — average spending over September, October and November, from the household's own transactions.</li>
      <li><strong>Needs ${fmtMoney(Math.round(base.essentialBurn))}/mo</strong> — housing, groceries, transport, utilities, health and kids. Cutting every want still costs this much.</li>
      <li><strong>Wants ${fmtMoney(Math.round(base.burn - base.essentialBurn))}/mo</strong> — dining out, entertainment, clothing, subscriptions, pets and other. This is the part the household can trim.</li>
      <li><strong>Rule of thumb:</strong> three months of needs is the emergency fund (${fmtMoney(Math.round(base.essentialBurn * 3))}); six months is comfortable. See the Goals page for the fund's progress.</li>
    </ul>
  </section>`;

  const trimInput = document.getElementById('runway-trim');
  const trimVal = document.getElementById('runway-trim-val');
  trimInput.addEventListener('input', () => {
    trimVal.textContent = trimInput.value + '%';
  });
  document.getElementById('runway-sim').addEventListener('submit', (e) => {
    e.preventDefault();
    state.runwayTrim = Number(trimInput.value);
    setCash(state, Math.round(Number(document.getElementById('runway-cash').value) * 100));
    render();
  });
}
