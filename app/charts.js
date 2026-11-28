// Hand-drawn SVG charts for NestEgg v2. No chart library: four small builders
// cover every chart the site shows — a spending donut, grouped month bars, a
// daily spending-pace line, and a category trend chart.

function svgText(x, y, text, cls, anchor) {
  return `<text x="${x}" y="${y}" text-anchor="${anchor || 'middle'}" class="${cls}">${text}</text>`;
}

export function donut(segments, size = 220) {
  // segments: [{ label, value, color }] — values are non-negative cents.
  const total = segments.reduce((s, seg) => s + seg.value, 0);
  const cx = size / 2;
  const cy = size / 2;
  const r = size / 2 - 14;
  const stroke = 30;
  if (total <= 0) {
    return `<svg viewBox="0 0 ${size} ${size}" class="donut" role="img" aria-label="No spending recorded yet">
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#e7dfcf" stroke-width="${stroke}"/>
      ${svgText(cx, cy, 'No spending', 'donut-center-label')}
    </svg>`;
  }
  const circumference = 2 * Math.PI * r;
  let offset = 0;
  const arcs = segments
    .filter((seg) => seg.value > 0)
    .map((seg) => {
      const frac = seg.value / total;
      const dash = frac * circumference;
      const gap = circumference - dash;
      const circle = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${seg.color}" stroke-width="${stroke}" stroke-dasharray="${dash.toFixed(2)} ${gap.toFixed(2)}" stroke-dashoffset="${(-offset).toFixed(2)}" />`;
      offset += dash;
      return circle;
    })
    .join('');
  return `<svg viewBox="0 0 ${size} ${size}" class="donut" role="img" aria-label="Spending by category">
    <g transform="rotate(-90 ${cx} ${cy})">${arcs}</g>
    <circle cx="${cx}" cy="${cy}" r="${r - stroke / 2 - 6}" fill="var(--paper)"/>
    ${svgText(cx, cy - 4, '$' + (total / 100).toLocaleString('en-US', { maximumFractionDigits: 0 }), 'donut-center-value')}
    ${svgText(cx, cy + 18, 'spent', 'donut-center-label')}
  </svg>`;
}

export function monthBars(months, height = 180) {
  // months: [{ label, income, spending }] in cents. Two bars per month.
  const max = Math.max(...months.flatMap((m) => [m.income, m.spending]), 1);
  const width = 460;
  const barW = 34;
  const gap = 26;
  const groupW = barW * 2 + gap;
  const totalW = months.length * groupW + (months.length - 1) * 30;
  const x0 = (width - totalW) / 2;
  const baseline = height - 28;
  const scale = (height - 48) / max;

  const bars = months
    .map((m, i) => {
      const gx = x0 + i * (groupW + 30);
      const ih = Math.max(2, m.income * scale);
      const sh = Math.max(2, m.spending * scale);
      return `<g>
        <rect x="${gx}" y="${(baseline - ih).toFixed(1)}" width="${barW}" height="${ih.toFixed(1)}" rx="4" fill="#1e6b4a"/>
        <rect x="${gx + barW + gap}" y="${(baseline - sh).toFixed(1)}" width="${barW}" height="${sh.toFixed(1)}" rx="4" fill="#e9a13b"/>
        ${svgText((gx + groupW / 2).toFixed(1), height - 8, m.label, 'bar-label')}
      </g>`;
    })
    .join('');

  return `<svg viewBox="0 0 ${width} ${height}" class="bars" role="img" aria-label="Income and spending by month">
    ${bars}
    <line x1="0" y1="${baseline}" x2="${width}" y2="${baseline}" stroke="#ddd3bd" stroke-width="1"/>
    <g class="bar-legend">
      <rect x="0" y="2" width="12" height="12" rx="3" fill="#1e6b4a"/><text x="18" y="12">Income</text>
      <rect x="86" y="2" width="12" height="12" rx="3" fill="#e9a13b"/><text x="104" y="12">Spending</text>
    </g>
  </svg>`;
}

export function paceLine(points, budgetTotal, days, height = 190) {
  // points: cumulative spending in cents at the end of each day, indexed from
  // day 1. budgetTotal is the month's whole budget; the dashed pace line is
  // the straight line from $0 on day 1 to the full budget on the last day.
  const width = 460;
  const padL = 46;
  const padR = 10;
  const padT = 12;
  const baseline = height - 26;
  const max = Math.max(budgetTotal, ...points, 1);
  const scaleY = (baseline - padT) / max;
  const scaleX = (width - padL - padR) / Math.max(1, days - 1);
  const x = (day) => padL + (day - 1) * scaleX;
  const y = (value) => baseline - value * scaleY;

  const actual = points
    .map((v, i) => (i === 0 ? 'M' : 'L') + x(i + 1).toFixed(1) + ' ' + y(v).toFixed(1))
    .join(' ');
  const pace = `M${x(1).toFixed(1)} ${y(0).toFixed(1)} L${x(days).toFixed(1)} ${y(budgetTotal).toFixed(1)}`;
  const last = points[points.length - 1] || 0;

  const grid = [0, 0.5, 1].map((f) => {
    const gv = max * f;
    return `<line x1="${padL}" y1="${y(gv).toFixed(1)}" x2="${width - padR}" y2="${y(gv).toFixed(1)}" stroke="#e5ded0" stroke-width="1"/>
      ${svgText(padL - 6, y(gv).toFixed(1) + 4, '$' + Math.round(gv / 100).toLocaleString('en-US'), 'grid-label', 'end')}`;
  }).join('');

  return `<svg viewBox="0 0 ${width} ${height}" class="pace" role="img" aria-label="Spending pace through the month">
    ${grid}
    <path d="${pace}" fill="none" stroke="#8a8f98" stroke-width="2" stroke-dasharray="5 4"/>
    <path d="${actual}" fill="none" stroke="#1e6b4a" stroke-width="2.5" stroke-linejoin="round"/>
    <circle cx="${x(points.length).toFixed(1)}" cy="${y(last).toFixed(1)}" r="4" fill="#1e6b4a"/>
    <line x1="${padL}" y1="${baseline}" x2="${width - padR}" y2="${baseline}" stroke="#ddd3bd" stroke-width="1"/>
    ${svgText(padL, height - 6, 'Day 1', 'bar-label', 'start')}
    ${svgText(width - padR, height - 6, 'Day ' + days, 'bar-label', 'end')}
    <g class="bar-legend" transform="translate(200,0)">
      <line x1="0" y1="4" x2="22" y2="4" stroke="#1e6b4a" stroke-width="2.5"/><text x="28" y="8">Spent so far</text>
      <line x1="140" y1="4" x2="162" y2="4" stroke="#8a8f98" stroke-width="2" stroke-dasharray="5 4"/><text x="168" y="8">Budget pace</text>
    </g>
  </svg>`;
}

export function trendBars(series, height = 170) {
  // series: [{ label, values: [sep, oct, nov], color }] — one grouped bar
  // set per category, three months side by side.
  const months = ['Sep', 'Oct', 'Nov'];
  const max = Math.max(...series.flatMap((s) => s.values), 1);
  const width = 460;
  const barW = 16;
  const gap = 4;
  const groupW = barW * 3 + gap * 2;
  const totalW = series.length * groupW + (series.length - 1) * 34;
  const x0 = Math.max(0, (width - totalW) / 2);
  const baseline = height - 26;
  const scale = (height - 52) / max;

  const groups = series
    .map((s, i) => {
      const gx = x0 + i * (groupW + 34);
      const bars = s.values
        .map((v, j) => {
          const h = Math.max(2, v * scale);
          return `<rect x="${gx + j * (barW + gap)}" y="${(baseline - h).toFixed(1)}" width="${barW}" height="${h.toFixed(1)}" rx="3" fill="${s.color}" opacity="${0.45 + j * 0.27}"/>`;
        })
        .join('');
      return `<g>${bars}${svgText((gx + groupW / 2).toFixed(1), height - 6, s.label, 'bar-label')}</g>`;
    })
    .join('');

  const legend = months
    .map((m, j) => {
      const lx = j * 62;
      return `<rect x="${lx}" y="2" width="12" height="12" rx="3" fill="#1e6b4a" opacity="${0.45 + j * 0.27}"/><text x="${lx + 18}" y="12">${m}</text>`;
    })
    .join('');

  return `<svg viewBox="0 0 ${width} ${height}" class="bars" role="img" aria-label="Spending trend by category">
    ${groups}
    <line x1="0" y1="${baseline}" x2="${width}" y2="${baseline}" stroke="#ddd3bd" stroke-width="1"/>
    <g class="bar-legend">${legend}</g>
  </svg>`;
}
