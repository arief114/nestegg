// NestEgg v3 — Transactions: every transaction for the month, with search
// and category filters, a working add / edit / delete form, and CSV export
// and import. Editing a transaction re-renders the page so every total
// on the site follows at once.

import { CATEGORIES, INCOME_CATEGORIES } from './data.js';
import { fmtMoney } from './format.js';
import {
  addTransaction, deleteTransaction, importTransactions,
  monthTotals, saveState, transactionsForMonth, updateTransaction,
} from './store.js';
import { downloadCsv, exportCsv, parseCsv } from './csv.js';
import { bindMonthPicker, monthPicker, pageHead } from './views.js';

function esc(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function renderTransactions(state, render) {
  const month = state.month;
  const rows = transactionsForMonth(state, month);
  const totals = monthTotals(state, month);
  const cats = [...CATEGORIES, ...INCOME_CATEGORIES];

  const view = document.getElementById('view');
  view.innerHTML = `
  ${pageHead('Transactions', 'Every dollar in and out — search it, fix it, add a new one, or bring in a CSV file.', monthPicker(state, render))}
  <section class="card">
    <div class="tx-toolbar">
      <label>Search <input type="search" id="tx-search" placeholder="e.g. GreenMart" aria-label="Search transactions"></label>
      <label>Category <select id="tx-category"><option value="">All categories</option>${cats.map((c) => `<option value="${c.id}">${esc(c.name)}</option>`).join('')}</select></label>
      <button class="btn" id="tx-export" type="button">Export CSV</button>
      <label class="btn btn-file">Import CSV <input type="file" id="tx-import" accept=".csv,text/csv" hidden></label>
    </div>
    <p class="muted" id="tx-count">${rows.length} transactions · income ${fmtMoney(totals.income)} · spending ${fmtMoney(totals.spending)}</p>
    <p class="muted" id="tx-import-msg" hidden></p>
    <table class="tx-table">
      <thead><tr><th>Date</th><th>Description</th><th>Category</th><th class="num">Amount</th><th></th></tr></thead>
      <tbody id="tx-body"></tbody>
    </table>
  </section>

  <section class="card">
    <h2>Add a transaction</h2>
    <form id="tx-form" class="form-grid">
      <label>Date <input type="date" id="tx-date" required value="${month}-28"></label>
      <label>Description <input type="text" id="tx-desc" required placeholder="e.g. Weekly shop — GreenMart" maxlength="80"></label>
      <label>Category <select id="tx-cat">${cats.map((c) => `<option value="${c.id}">${esc(c.name)}</option>`).join('')}</select></label>
      <label>Amount ($) <input type="number" id="tx-amount" required step="0.01" placeholder="-42.50 for spending"></label>
      <p class="form-note">Use a negative amount for spending, a positive one for income.</p>
      <button class="btn btn-primary" type="submit">Add transaction</button>
    </form>
  </section>`;

  const body = document.getElementById('tx-body');
  const count = document.getElementById('tx-count');
  const search = document.getElementById('tx-search');
  const catSelect = document.getElementById('tx-category');

  function draw() {
    const q = search.value.trim().toLowerCase();
    const cat = catSelect.value;
    const shown = rows.filter((t) => {
      if (cat && t.category !== cat) return false;
      if (q && !t.description.toLowerCase().includes(q) && !t.date.includes(q)) return false;
      return true;
    });
    body.innerHTML = shown.map((t) => {
      const c = cats.find((x) => x.id === t.category) || cats[cats.length - 1];
      return `<tr data-id="${t.id}">
        <td>${esc(t.date.slice(5))}</td>
        <td>${esc(t.description)}</td>
        <td><span class="dot" style="background:${c.color || '#8a8f98'}"></span> ${esc(c.name)}</td>
        <td class="num ${t.amount >= 0 ? 'income' : 'spending'}">${t.amount >= 0 ? '+' : '−'}${fmtMoney(Math.abs(t.amount))}</td>
        <td class="row-actions"><button class="link-btn" data-edit="${t.id}" type="button">Edit</button> <button class="link-btn danger" data-del="${t.id}" type="button">Delete</button></td>
      </tr>`;
    }).join('') || '<tr><td colspan="5" class="muted">No transactions match.</td></tr>';
    count.textContent = `${shown.length} of ${rows.length} transactions · income ${fmtMoney(totals.income)} · spending ${fmtMoney(totals.spending)}`;
  }

  draw();
  search.addEventListener('input', draw);
  catSelect.addEventListener('change', draw);

  body.addEventListener('click', (event) => {
    const del = event.target.closest('[data-del]');
    if (del) {
      deleteTransaction(state, del.dataset.del);
      render();
      return;
    }
    const edit = event.target.closest('[data-edit]');
    if (!edit) return;
    const t = rows.find((x) => x.id === edit.dataset.edit);
    if (!t) return;
    const row = edit.closest('tr');
    row.innerHTML = `<td colspan="5">
      <form class="form-grid edit-form">
        <label>Date <input type="date" name="date" required value="${t.date}"></label>
        <label>Description <input type="text" name="description" required value="${esc(t.description)}" maxlength="80"></label>
        <label>Category <select name="category">${cats.map((c) => `<option value="${c.id}"${c.id === t.category ? ' selected' : ''}>${esc(c.name)}</option>`).join('')}</select></label>
        <label>Amount ($) <input type="number" name="amount" required step="0.01" value="${(t.amount / 100).toFixed(2)}"></label>
        <button class="btn btn-primary" type="submit">Save</button>
        <button class="btn" type="button" data-cancel>Cancel</button>
      </form></td>`;
    const form = row.querySelector('form');
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const data = new FormData(form);
      updateTransaction(state, t.id, {
        date: data.get('date'),
        description: data.get('description'),
        category: data.get('category'),
        amount: Math.round(Number(data.get('amount')) * 100),
      });
      render();
    });
    form.querySelector('[data-cancel]').addEventListener('click', draw);
  });

  document.getElementById('tx-form').addEventListener('submit', (e) => {
    e.preventDefault();
    addTransaction(state, {
      date: document.getElementById('tx-date').value,
      description: document.getElementById('tx-desc').value,
      category: document.getElementById('tx-cat').value,
      amount: Math.round(Number(document.getElementById('tx-amount').value) * 100),
    });
    render();
  });

  document.getElementById('tx-export').addEventListener('click', () => {
    downloadCsv('nestegg-' + month + '.csv', exportCsv(rows));
  });

  document.getElementById('tx-import').addEventListener('change', (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const msg = document.getElementById('tx-import-msg');
    const reader = new FileReader();
    reader.onload = () => {
      const { rows: parsed, errors } = parseCsv(String(reader.result || ''));
      const added = importTransactions(state, parsed);
      msg.hidden = false;
      msg.textContent = `Imported ${added} transaction${added === 1 ? '' : 's'}${errors.length ? ' — ' + errors.length + ' line' + (errors.length === 1 ? '' : 's') + ' skipped: ' + errors.slice(0, 3).join('; ') : '.'}`;
      saveState(state);
      render();
    };
    reader.readAsText(file);
  });

  bindMonthPicker(state, render);
}
