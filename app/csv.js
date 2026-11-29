// NestEgg v3 — CSV export and import for transactions. The file format
// is date,description,category,amount (amounts in dollars, negative for
// spending), one transaction per line.

import { CATEGORIES, INCOME_CATEGORIES } from './data.js';

function escCell(value) {
  const text = String(value);
  if (/[",\n]/.test(text)) return '"' + text.replace(/"/g, '""') + '"';
  return text;
}

export function exportCsv(transactions) {
  const lines = ['date,description,category,amount'];
  for (const t of transactions) {
    lines.push([
      t.date,
      escCell(t.description),
      t.category,
      (t.amount / 100).toFixed(2),
    ].join(','));
  }
  return lines.join('\n') + '\n';
}

export function downloadCsv(filename, text) {
  const blob = new Blob([text], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// Parses CSV text into transaction rows. Returns { rows, errors } — rows
// the parser could not read are listed in errors and skipped.
export function parseCsv(text) {
  const rows = [];
  const errors = [];
  const known = new Set([
    ...CATEGORIES.map((c) => c.id),
    ...INCOME_CATEGORIES.map((c) => c.id),
  ]);
  const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0);
  const start = lines.length > 0 && /^date/i.test(lines[0]) ? 1 : 0;
  for (let i = start; i < lines.length; i += 1) {
    const line = lines[i];
    const cells = [];
    let cur = '';
    let quoted = false;
    for (let j = 0; j < line.length; j += 1) {
      const ch = line[j];
      if (quoted) {
        if (ch === '"') {
          if (line[j + 1] === '"') { cur += '"'; j += 1; }
          else quoted = false;
        } else cur += ch;
      } else if (ch === '"') quoted = true;
      else if (ch === ',') { cells.push(cur); cur = ''; }
      else cur += ch;
    }
    cells.push(cur);
    const [date, description, category, amountStr] = cells.map((c) => c.trim());
    const amount = Math.round(Number(amountStr) * 100);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date || '')) { errors.push(`Line ${i + 1}: bad date “${date}”`); continue; }
    if (!description) { errors.push(`Line ${i + 1}: empty description`); continue; }
    if (!known.has(category)) { errors.push(`Line ${i + 1}: unknown category “${category}”`); continue; }
    if (!Number.isFinite(amount)) { errors.push(`Line ${i + 1}: bad amount “${amountStr}”`); continue; }
    rows.push({ date, description, category, amount });
  }
  return { rows, errors };
}
