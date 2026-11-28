// CSV export and import for NestEgg v2. Everything happens in the browser:
// export builds a file the browser downloads, import reads a file the user
// picks. No network is involved either way.

import { CATEGORIES, INCOME_CATEGORIES } from './data.js';

function csvCell(value) {
  const text = String(value);
  if (/[",\n]/.test(text)) return '"' + text.replaceAll('"', '""') + '"';
  return text;
}

export function exportCsv(rows) {
  const header = ['date', 'description', 'category', 'amount'];
  const lines = [header.join(',')];
  for (const t of rows) {
    lines.push([
      csvCell(t.date),
      csvCell(t.description),
      csvCell(t.category),
      csvCell((t.amount / 100).toFixed(2)),
    ].join(','));
  }
  return lines.join('\n') + '\n';
}

export function downloadCsv(filename, text) {
  const blob = new Blob([text], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function parseLine(line) {
  const cells = [];
  let current = '';
  let quoted = false;
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (quoted) {
      if (ch === '"') {
        if (line[i + 1] === '"') {
          current += '"';
          i += 1;
        } else {
          quoted = false;
        }
      } else {
        current += ch;
      }
    } else if (ch === '"') {
      quoted = true;
    } else if (ch === ',') {
      cells.push(current);
      current = '';
    } else {
      current += ch;
    }
  }
  cells.push(current);
  return cells;
}

// Parse CSV text into transaction fields. Returns { rows, errors }: rows are
// valid transactions, errors are human-readable notes about skipped lines.
export function parseCsv(text) {
  const rows = [];
  const errors = [];
  const known = new Set([
    ...CATEGORIES.map((c) => c.id),
    ...INCOME_CATEGORIES.map((c) => c.id),
  ]);
  const lines = text.split(/\r?\n/);
  lines.forEach((line, index) => {
    if (!line.trim()) return;
    if (index === 0 && line.toLowerCase().startsWith('date,')) return;
    const cells = parseLine(line);
    if (cells.length < 4) {
      errors.push('Line ' + (index + 1) + ': needs date, description, category, amount.');
      return;
    }
    const [date, description, category, amountText] = cells.map((c) => c.trim());
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      errors.push('Line ' + (index + 1) + ': date must look like 2026-11-05.');
      return;
    }
    if (!description) {
      errors.push('Line ' + (index + 1) + ': description is empty.');
      return;
    }
    if (!known.has(category)) {
      errors.push('Line ' + (index + 1) + ': unknown category "' + category + '".');
      return;
    }
    const amount = Math.round(Number(amountText) * 100);
    if (!Number.isFinite(amount) || amount === 0) {
      errors.push('Line ' + (index + 1) + ': amount must be a number other than 0.');
      return;
    }
    rows.push({ date, description, category, amount });
  });
  return { rows, errors };
}
