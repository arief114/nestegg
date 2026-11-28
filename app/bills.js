// Bills for NestEgg v2: the recurring payments that land every month. Each
// bill shows its usual amount, the day it is due, and whether the household
// marked it paid for the month shown. Tapping "Mark paid" saves straight away.

import { categoryById } from './data.js';
import { billsDueTotal, billsForMonth, toggleBillPaid } from './store.js';
import { money, monthLabel, todayIso } from './format.js';
import { bindMonthPicker, escapeHtml, pageHead, statCard } from './views.js';

const STATUS_LABEL = {
  paid: 'Paid',
  'due today': 'Due today',
  overdue: 'Overdue',
  'due soon': 'Due soon',
  upcoming: 'Upcoming',
};

export function renderBills(state, rerender) {
  const today = todayIso();
  const bills = billsForMonth(state, state.month, today);
  const paidCount = bills.filter((b) => b.paid).length;
  const dueTotal = billsDueTotal(state, state.month);
  const totalPlanned = bills.reduce((sum, b) => sum + b.amount, 0);
  const overdue = bills.filter((b) => b.status === 'overdue');
  const dueSoon = bills.filter((b) => b.status === 'due soon' || b.status === 'due today');

  const rows = bills.map((b) => {
    const cat = categoryById(b.category);
    const statusTone = b.status === 'paid' ? 'ok-text' : b.status === 'overdue' ? 'over-text' : b.status === 'due soon' || b.status === 'due today' ? 'warn-text' : 'muted';
    const when = b.paid
      ? 'Marked paid'
      : b.status === 'overdue'
        ? `Was due day ${b.dueDay} — ${-b.daysLeft} day${-b.daysLeft === 1 ? '' : 's'} late`
        : b.status === 'due today'
          ? `Due today (day ${b.dueDay})`
          : b.daysLeft !== null
            ? `Due in ${b.daysLeft} day${b.daysLeft === 1 ? '' : 's'} (day ${b.dueDay})`
            : `Due day ${b.dueDay} each month`;
    return `<li class="bill-row${b.paid ? ' bill-paid' : ''}">
      <span class="dot" style="background:${cat.color}"></span>
      <div class="bill-main">
        <strong>${escapeHtml(b.name)}</strong>
        <span class="muted">${cat.name}${b.note ? ' · ' + escapeHtml(b.note) : ''}</span>
        <span class="muted">${when}</span>
      </div>
      <div class="bill-side">
        <strong>${money(b.amount)}</strong>
        <span class="${statusTone}">${STATUS_LABEL[b.status]}</span>
        <button class="small-btn" data-bill="${b.id}">${b.paid ? 'Undo' : 'Mark paid'}</button>
      </div>
    </li>`;
  }).join('');

  document.getElementById('view').innerHTML = `
  ${pageHead(`Bills for ${monthLabel(state.month)}`, 'The fixed payments that land every month — rent, utilities, lessons, the lot. Mark each one paid as it goes out and nothing slips through.', state)}

  <section class="stats" aria-label="Bills summary">
    ${statCard('Planned bills', money(totalPlanned), bills.length + ' recurring payments', '')}
    ${statCard('Still to pay', money(dueTotal), (bills.length - paidCount) + ' bill' + ((bills.length - paidCount) === 1 ? '' : 's') + ' open', dueTotal > 0 ? 'warn' : 'good')}
    ${statCard('Overdue', overdue.length + ' bill' + (overdue.length === 1 ? '' : 's'), overdue.length ? overdue.map((b) => b.name).join(', ') : 'Nothing overdue — good.', overdue.length ? 'bad' : 'good')}
    ${statCard('Due in 3 days', dueSoon.length + ' bill' + (dueSoon.length === 1 ? '' : 's'), dueSoon.length ? dueSoon.map((b) => b.name).join(', ') : 'Nothing due imminently.', dueSoon.length ? 'warn' : '')}
  </section>

  <section class="card">
    <h2>All recurring bills</h2>
    <ul class="bill-list">${rows}</ul>
    <p class="fine-print">Bills repeat every month with the same usual amount. Marking one paid only affects the month shown — next month starts fresh. Amounts are the usual ones; the exact charge appears in Transactions when it lands.</p>
  </section>

  <section class="card tip-card">
    <h2>Never miss a bill</h2>
    <ol class="tips">
      <li><strong>Pay the big ones first.</strong> Rent and insurance are due early in the month — mark them paid the day the money leaves.</li>
      <li><strong>Check the "still to pay" total</strong> before planning a big spend. It is the money already spoken for.</li>
      <li><strong>Overdue is a nudge, not a fine.</strong> If a bill is late, mark it paid the moment it goes out and the warning clears.</li>
    </ol>
  </section>`;

  bindMonthPicker(state, rerender);
  document.querySelectorAll('[data-bill]').forEach((button) => {
    button.addEventListener('click', () => {
      toggleBillPaid(state, state.month, button.dataset.bill);
      rerender();
    });
  });
}
