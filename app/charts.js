// NestEgg v3 charts: hand-drawn SVG charts. No libraries, no network —
// every chart is a string of SVG the page drops into the document.

import { fmtMoney, fmtMoneyShort } from './format.js';

function esc(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// ---- Donut: spending by category ----------------------------------------

export function donutChart(parts, size = 200) {
  const total = parts.reduce((s, p) => s + p.value, 0);
  const cx = size / 2;
  const cy = size / 2;
  const r = size / 2 - 14;
  const inner = r - 26;
  if (total <= 0) {
    return `<svg viewBox="0 0 ${size} ${size}" class="chart-svg" role="img" aria-label="No spending yet"><circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="var(--border)" stroke-width="26"/><text x="${cx}" y="${cy}" text-anchor="middle" class="chart-center">$0</text></svg>`;
  }
  let angle = -Math.PI / 2;
  const arcs = [];
  for (const p of parts) {
    const frac = p.value / total;
    const a0 = angle;
    const a1 = angle + frac * Math.PI * 2;
    angle = a1;
    const large = frac > 0.5 ? 1 : 0;
    const x0 = cx + r * Math.cos(a0);
    const y0 = cy + r * Math.sin(a0);
    const x1 = cx + r * Math.cos(a1);
    const y1 = cy + r * Math.sin(a1);
    const xi1 = cx + inner * Math.cos(a1);
    const yi1 = cy + inner * Math.sin(a1);
    const xi0 = cx + inner * Math.cos(a0);
    const yi0 = cy + inner * Math.sin(a0);
    arcs.push(`<path d="M ${x0.toFixed(1)} ${y0.toFixed(1)} A ${r} ${r} 0 ${large} 1 ${x1.toFixed(1)} ${y1.toFixed(1)} L ${xi1.toFixed(1)} ${yi1.toFixed(1)} A ${inner} ${inner} 0 ${large} 0 ${xi0.toFixed(1)} ${yi0.toFixed(1)} Z" fill="${p.color}"><title>${esc(p.label)}: ${fmtMoney(p.value)}</title></path>`);
  }
  return `<svg viewBox="0 0 ${size} ${size}" class="chart-svg" role="img" aria-label="Spending by category">${arcs.join('')}<text x="${cx}" y="${cy - 4}" text-anchor="middle" class="chart-center">${fmtMoney(total)}</text><text x="${cx}" y="${cy + 16}" text-anchor="middle" class="chart-sub">spent</text></svg>`;
}

// ---- Pace line: cumulative spending vs the straight-line budget ----------

export function paceChart(cumulative, budget, days, width = 640, height = 220) {
  const padL = 52;
  const padB = 26;
  const padT = 12;
  const w = width - padL - 8;
  const h = height - padT - padB;
  const maxY = Math.max(budget, cumulative[cumulative.length - 1] || 0) * 1.08;
  const x = (d) => padL + (d / days) * w;
  const y = (v) => padT + h - (v / maxY) * h;
  const today = cumulative.length;
  const ideal = `M ${x(0).toFixed(1)} ${y(0).toFixed(1)} L ${x(days).toFixed(1)} ${y(budget).toFixed(1)}`;
  let line = `M ${x(0).toFixed(1)} ${y(0).toFixed(1)}`;
  cumulative.forEach((v, i) => {
    line += ` L ${x(i + 1).toFixed(1)} ${y(v).toFixed(1)}`;
  });
  const grid = [0, 0.5, 1].map((f) => {
    const v = Math.round(maxY * f);
    return `<line x1="${padL}" y1="${y(v)}" x2="${padL + w}" y2="${y(v)}" class="grid-line"/><text x="${padL - 6}" y="${y(v) + 4}" text-anchor="end" class="chart-tick">${fmtMoneyShort(v)}</text>`;
  }).join('');
  return `<svg viewBox="0 0 ${width} ${height}" class="chart-svg" role="img" aria-label="Spending pace against the monthly budget">${grid}<path d="${ideal}" class="pace-ideal"/><path d="${line}" class="pace-actual"/><circle cx="${x(today).toFixed(1)}" cy="${y(cumulative[cumulative.length - 1] || 0).toFixed(1)}" r="4" class="pace-dot"/><text x="${padL}" y="${height - 6}" class="chart-tick">Day 1</text><text x="${padL + w}" y="${height - 6}" text-anchor="end" class="chart-tick">Day ${days}</text></svg>`;
}

// ---- Monthly bars: income vs spending per month -------------------------

export function monthBars(months, width = 640, height = 230) {
  const padL = 52;
  const padB = 26;
  const padT = 14;
  const w = width - padL - 8;
  const h = height - padT - padB;
  const maxV = Math.max(...months.map((m) => Math.max(m.income, m.spending)), 1) * 1.08;
  const y = (v) => padT + h - (v / maxV) * h;
  const slot = w / months.length;
  const bw = Math.min(26, slot / 3);
  const bars = months.map((m, i) => {
    const cx = padL + slot * i + slot / 2;
    return `<rect x="${(cx - bw - 3).toFixed(1)}" y="${y(m.income).toFixed(1)}" width="${bw}" height="${(padT + h - y(m.income)).toFixed(1)}" class="bar-income"><title>${esc(m.label)} income ${fmtMoney(m.income)}</title></rect><rect x="${(cx + 3).toFixed(1)}" y="${y(m.spending).toFixed(1)}" width="${bw}" height="${(padT + h - y(m.spending)).toFixed(1)}" class="bar-spending"><title>${esc(m.label)} spending ${fmtMoney(m.spending)}</title></rect><text x="${cx.toFixed(1)}" y="${height - 6}" text-anchor="middle" class="chart-tick">${esc(m.short)}</text>`;
  }).join('');
  const grid = [0, 0.5, 1].map((f) => {
    const v = Math.round(maxV * f);
    return `<line x1="${padL}" y1="${y(v)}" x2="${padL + w}" y2="${y(v)}" class="grid-line"/><text x="${padL - 6}" y="${y(v) + 4}" text-anchor="end" class="chart-tick">${fmtMoneyShort(v)}</text>`;
  }).join('');
  return `<svg viewBox="0 0 ${width} ${height}" class="chart-svg" role="img" aria-label="Income and spending by month">${grid}${bars}</svg>`;
}

// ---- Runway bars: cash on hand over the next 12 months ------------------

export function runwayBars(points, width = 640, height = 230) {
  const padL = 52;
  const padB = 26;
  const padT = 14;
  const w = width - padL - 8;
  const h = height - padT - padB;
  const maxV = Math.max(...points.map((p) => p.cash), 1) * 1.05;
  const y = (v) => padT + h - (v / maxV) * h;
  const slot = w / points.length;
  const bw = Math.min(30, slot * 0.55);
  const bars = points.map((p, i) => {
    const cx = padL + slot * i + slot / 2;
    return `<rect x="${(cx - bw / 2).toFixed(1)}" y="${y(p.cash).toFixed(1)}" width="${bw.toFixed(1)}" height="${(padT + h - y(p.cash)).toFixed(1)}" class="bar-runway"><title>Month ${p.month}: ${fmtMoney(p.cash)} left</title></rect>${i % 3 === 0 ? `<text x="${cx.toFixed(1)}" y="${height - 6}" text-anchor="middle" class="chart-tick">M${p.month}</text>` : ''}`;
  }).join('');
  const grid = [0, 0.5, 1].map((f) => {
    const v = Math.round(maxV * f);
    return `<line x1="${padL}" y1="${y(v)}" x2="${padL + w}" y2="${y(v)}" class="grid-line"/><text x="${padL - 6}" y="${y(v) + 4}" text-anchor="end" class="chart-tick">${fmtMoneyShort(v)}</text>`;
  }).join('');
  return `<svg viewBox="0 0 ${width} ${height}" class="chart-svg" role="img" aria-label="Cash on hand over the next 12 months">${grid}${bars}</svg>`;
}

// ---- Sankey: income -> envelopes ----------------------------------------
// `flows` is { total, middles: [{label, color, funded, spent, left}],
// savings: {label, amount} }. Income on the left flows into one envelope
// node per category (plus the savings node); each middle node is labelled
// to its right, where nothing else is drawn, so the labels stay readable.
// What each envelope spent and kept is shown in the stacked bars under
// the diagram, not in a third column: envelopes that overspent have no
// "left" to flow, and a third column would draw their spent flow taller
// than the node that feeds it.

export function sankeyChart(flows, width = 760, height = 380) {
  const top = 26;
  const bottom = 12;
  const gap = 8;
  const colW = 16;
  const x1 = 10;
  const x2 = Math.round(width * 0.38);
  const total = flows.total;
  const middles = flows.middles;
  const nodes = [...middles, {
    label: flows.savings.label, color: '#e9a13b', funded: flows.savings.amount,
  }];
  const availH = height - top - bottom - gap * (nodes.length - 1);
  const scale = total > 0 ? availH / total : 0;

  let y = top;
  const placed = nodes.map((n) => {
    const node = { ...n, y, h: Math.max(2, n.funded * scale) };
    y += node.h + gap;
    return node;
  });

  const path = (x0, y0, x1b, y1b, hgt) => {
    const mx = (x0 + x1b) / 2;
    return `M ${x0} ${y0} C ${mx} ${y0}, ${mx} ${y1b}, ${x1b} ${y1b} L ${x1b} ${y1b + hgt} C ${mx} ${y1b + hgt}, ${mx} ${y0 + hgt}, ${x0} ${y0 + hgt} Z`;
  };

  const parts = [];
  for (const n of placed) {
    const hgt = Math.max(1, n.funded * scale);
    parts.push(`<path d="${path(x1 + colW, n.y, x2, n.y, hgt)}" fill="${n.color}" fill-opacity="0.35"><title>Income → ${esc(n.label)}: ${fmtMoney(n.funded)}</title></path>`);
  }

  const rects = [`<rect x="${x1}" y="${top}" width="${colW}" height="${Math.max(2, total * scale)}" fill="#14532f"/>`];
  for (const n of placed) {
    rects.push(`<rect x="${x2}" y="${n.y.toFixed(1)}" width="${colW}" height="${Math.max(2, n.h).toFixed(1)}" fill="${n.color}"/>`);
  }

  const labels = [`<text x="${x1}" y="14" class="chart-label">Income ${fmtMoney(total)}</text>`];
  for (const n of placed) {
    labels.push(`<text x="${x2 + colW + 8}" y="${(n.y + Math.max(2, n.h) / 2 + 4).toFixed(1)}" class="chart-label">${esc(n.label)} · ${fmtMoney(n.funded)}</text>`);
  }

  return `<svg viewBox="0 0 ${width} ${height}" class="chart-svg sankey" role="img" aria-label="Sankey diagram: income flows into envelopes">${parts.join('')}${rects.join('')}${labels.join('')}</svg>`;
}
