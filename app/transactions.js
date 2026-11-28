// Transactions for NestEgg v2: the month's entries with search and category
// filters, a working add / edit / delete form, and CSV export and import so
// the household can take its data with it.

import { CATEGORIES, INCOME_CATEGORIES } from './data.js';
import {
  addTransaction, deleteTransaction, importTransactions, monthTotals,
  transactionsForMonth, updateTransaction,
} from './store.js';
import { dateLabel, money, monthLabel, todayIso } from './format.js';
import { downloadCsv, exportCsv, parseCsv } from './csv.js';
import { bindMonthPicker, escapeHtml, pageHead } from './views.js';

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
      <td><span class="cat-chip">${cat ? cat.name : t.category}</span></td>
      <td class="num ${t.amount < 0 ? 'neg' : 'pos'}">${t.amount < 0 ? '−' : '+'}${money(Math.abs(t.amount))}</td>
      <td class="row-actions"><button class="small-btn" data-edit="${t.id}">Edit</button>
      <button class="small-btn danger" data-delete="${t.id}">Delete</button></td>
    </tr>`;
  }).join('');

  document.getElementById('view').innerHTML = `
  ${pageHead('Transactions', `${all.length} entries in ${monthLabel(state.month)} · ${money(totals.income)} in, ${money(totals.spending)} out.`, state)}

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
        <span class="tx-tools">
          <button class="small-btn" id="tx-export">Export CSV</button>
          <label class="small-btn file-btn">Import CSV
            <input type="file" id="tx-import" accept=".csv,text/csv" hidden>
          </label>
        </span>
      </div>
      <div class="table-wrap">
        <table class="tx-table">
          <thead><tr><th>Date</th><th>Description</th><th>Category</th><th class="num">Amount</th><th></th></tr></thead>
          <tbody id="tx-body">${rows || '<tr><td colspan="5" class="empty">No transactions match. Add one on the right.</td></tr>'}</tbody>
        </table>
      </div>
      <p class="fine-print" id="tx-count"></p>
      <p class="fine-print" id="tx-import-note"></p>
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
      <p class="fine-print">CSV import expects four columns: date (2026-11-05), description, category (one of the names above, e.g. groceries), amount in dollars — spending as a negative number, income as a positive one.</p>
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

  document.getElementById('tx-export').addEventListener('click', () => {
    downloadCsv('nestegg-' + state.month + '.csv', exportCsv(all));
  });

  document.getElementById('tx-import').addEventListener('change', (event) => {
    const file = event.target.files[0];
    const note = document.getElementById('tx-import-note');
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const { rows: parsed, errors } = parseCsv(String(reader.result || ''));
      const added = importTransactions(state, parsed);
      note.textContent = added + ' transaction' + (added === 1 ? '' : 's') + ' imported.'
        + (errors.length ? ' Skipped ' + errors.length + ' line' + (errors.length === 1 ? '' : 's') + ': ' + errors.slice(0, 2).join(' ') : '');
      rerender();
    };
    reader.readAsText(file);
  });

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
