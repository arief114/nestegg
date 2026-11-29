// NestEgg v3 — Cashflow calendar: the month as a grid. Each day shows
// what came in and what went out, bills due are marked, and clicking a
// day lists that day's transactions underneath.

import { categoryById } from './data.js';
import { fmtMoney, fmtMoneyShort, monthLabel } from './format.js';
import { calendarDays, monthTotals } from './store.js';
import { bindMonthPicker, monthPicker, pageHead } from './views.js';

function esc(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function renderCalendar(state, render) {
  const month = state.month;
  const cells = calendarDays(state, month);
  const totals = monthTotals(state, month);
  const [y, m] = month.split('-').map(Number);
  const firstWeekday = new Date(y, m - 1, 1).getDay(); // 0 = Sunday
  const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const blanks = Array.from({ length: firstWeekday }, () => '<div class="cal-cell cal-blank"></div>').join('');

  const view = document.getElementById('view');
  view.innerHTML = `
  ${pageHead('Cashflow calendar', 'The month at a glance: green days bring money in, red days spend it, and dots mark the bills due. Click a day to see what happened.', monthPicker(state, render))}
  <section class="stat-grid">
    <div class="stat-card tone-good"><div class="stat-label">Income · ${monthLabel(month)}</div><div class="stat-value">${fmtMoney(totals.income)}</div><div class="stat-sub">paydays and freelance</div></div>
    <div class="stat-card"><div class="stat-label">Spending · ${monthLabel(month)}</div><div class="stat-value">${fmtMoney(totals.spending)}</div><div class="stat-sub">across ${cells.filter((c) => c.spending > 0).length} spending days</div></div>
    <div class="stat-card"><div class="stat-label">Biggest day</div><div class="stat-value">${fmtMoney(Math.max(...cells.map((c) => c.spending)))}</div><div class="stat-sub">the heaviest single day of spending</div></div>
    <div class="stat-card"><div class="stat-label">Quiet days</div><div class="stat-value">${cells.filter((c) => c.spending === 0 && c.income === 0).length}</div><div class="stat-sub">days with no money moving at all</div></div>
  </section>

  <section class="card">
    <h2>${monthLabel(month)}</h2>
    <div class="cal-grid" role="grid">
      ${weekdays.map((d) => `<div class="cal-head">${d}</div>`).join('')}
      ${blanks}
      ${cells.map((c) => {
        const cls = c.income > 0 ? 'cal-income' : c.spending > 0 ? 'cal-spend' : '';
        return `<button type="button" class="cal-cell ${cls}" data-day="${c.day}" role="gridcell">
          <span class="cal-day">${c.day}</span>
          ${c.income > 0 ? `<span class="cal-in">+${fmtMoneyShort(c.income)}</span>` : ''}
          ${c.spending > 0 ? `<span class="cal-out">−${fmtMoneyShort(c.spending)}</span>` : ''}
          ${c.bills.length ? `<span class="cal-bills" title="${c.bills.map((b) => esc(b.name)).join(', ')}">${'●'.repeat(Math.min(3, c.bills.length))}</span>` : ''}
        </button>`;
      }).join('')}
    </div>
    <p class="muted">● marks a bill due that day. Paydays are the 1st (salaries) — and freelance days land when the work is paid.</p>
  </section>

  <section class="card" id="cal-detail">
    <h2>Pick a day</h2>
    <p class="muted">Click any day in the calendar to see its transactions and bills.</p>
  </section>`;

  const detail = document.getElementById('cal-detail');
  view.querySelectorAll('[data-day]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const cell = cells.find((c) => c.day === Number(btn.dataset.day));
      view.querySelectorAll('[data-day]').forEach((b) => b.classList.remove('cal-selected'));
      btn.classList.add('cal-selected');
      detail.innerHTML = `<h2>${monthLabel(month)} ${cell.day}</h2>
        <p class="muted">In ${fmtMoney(cell.income)} · out ${fmtMoney(cell.spending)}</p>
        ${cell.bills.length ? `<h3>Bills due</h3><ul class="bill-list">${cell.bills.map((b) => `<li><span>${esc(b.name)}</span><strong>${fmtMoney(b.amount)}</strong></li>`).join('')}</ul>` : ''}
        ${cell.txs.length ? `<h3>Transactions</h3><table class="tx-table"><thead><tr><th>Description</th><th>Category</th><th class="num">Amount</th></tr></thead><tbody>${cell.txs.map((t) => `<tr><td>${esc(t.description)}</td><td>${esc(categoryById(t.category).name)}</td><td class="num ${t.amount >= 0 ? 'income' : 'spending'}">${t.amount >= 0 ? '+' : '−'}${fmtMoney(Math.abs(t.amount))}</td></tr>`).join('')}</tbody></table>` : '<p class="muted">Nothing happened this day.</p>'}`;
    });
  });

  bindMonthPicker(state, render);
}
