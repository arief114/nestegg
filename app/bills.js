// NestEgg v3 — Bills: the recurring payments. Usual amount, due day, and
// a mark-paid toggle per month, with overdue and due-soon warnings and a
// still-to-pay total.

import { categoryById } from './data.js';
import { fmtMoney } from './format.js';
import { billsDueTotal, billsForMonth, toggleBillPaid } from './store.js';
import { bindMonthPicker, monthPicker, pageHead } from './views.js';

export function renderBills(state, render) {
  const month = state.month;
  const bills = billsForMonth(state, month);
  const due = billsDueTotal(state, month);
  const paidCount = bills.filter((b) => b.paid).length;

  const view = document.getElementById('view');
  view.innerHTML = `
  ${pageHead('Bills', 'The payments that land every month — mark them paid as they go out, and nothing slips through.', monthPicker(state, render))}
  <section class="stat-grid">
    <div class="stat-card"><div class="stat-label">Bills this month</div><div class="stat-value">${bills.length}</div><div class="stat-sub">${paidCount} paid · ${bills.length - paidCount} still open</div></div>
    <div class="stat-card"><div class="stat-label">Still to pay</div><div class="stat-value">${fmtMoney(due)}</div><div class="stat-sub">across the unpaid bills</div></div>
    <div class="stat-card"><div class="stat-label">Overdue</div><div class="stat-value">${bills.filter((b) => b.status === 'overdue').length}</div><div class="stat-sub">${bills.filter((b) => b.status === 'overdue').length === 0 ? 'Nothing overdue' : 'pay these first'}</div></div>
    <div class="stat-card"><div class="stat-label">Due soon</div><div class="stat-value">${bills.filter((b) => b.status === 'due soon' || b.status === 'due today').length}</div><div class="stat-sub">within the next 3 days</div></div>
  </section>

  <section class="card">
    <h2>Recurring bills</h2>
    <table class="tx-table">
      <thead><tr><th>Bill</th><th>Category</th><th>Due</th><th class="num">Usual amount</th><th>Status</th><th></th></tr></thead>
      <tbody>
        ${bills.map((b) => {
          const cat = categoryById(b.category);
          const pill = b.paid
            ? '<span class="pill pill-ok">paid</span>'
            : b.status === 'overdue'
              ? '<span class="pill pill-over">overdue</span>'
              : b.status === 'due today'
                ? '<span class="pill pill-warn">due today</span>'
                : b.status === 'due soon'
                  ? '<span class="pill pill-warn">due soon</span>'
                  : '<span class="pill">upcoming</span>';
          return `<tr>
            <td><strong>${b.name}</strong><br><span class="muted">${b.note || ''}</span></td>
            <td><span class="dot" style="background:${cat.color}"></span> ${cat.name}</td>
            <td>Day ${b.dueDay}</td>
            <td class="num">${fmtMoney(b.amount)}</td>
            <td>${pill}</td>
            <td><button class="btn btn-small" type="button" data-bill="${b.id}">${b.paid ? 'Mark unpaid' : 'Mark paid'}</button></td>
          </tr>`;
        }).join('')}
      </tbody>
    </table>
    <p class="card-note">Bills are planned amounts. The matching payment shows up as a transaction on the day it goes out — see the Transactions page.</p>
  </section>`;

  view.querySelectorAll('[data-bill]').forEach((btn) => {
    btn.addEventListener('click', () => {
      toggleBillPaid(state, month, btn.dataset.bill);
      render();
    });
  });

  bindMonthPicker(state, render);
}
