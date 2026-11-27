// Hand-drawn SVG charts for NestEgg: a spending donut and a grouped bar chart.
// No chart library — these two small builders are the whole charting layer.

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
      <text x="${cx}" y="${cy}" text-anchor="middle" class="donut-center-label">No spending</text>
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
    <circle cx="${cx}" cy="${cy}" r="${r - stroke / 2 - 6}" fill="#fffdf8"/>
    <text x="${cx}" y="${cy - 4}" text-anchor="middle" class="donut-center-value">$${(total / 100).toLocaleString('en-US', { maximumFractionDigits: 0 })}</text>
    <text x="${cx}" y="${cy + 18}" text-anchor="middle" class="donut-center-label">spent</text>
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
        <text x="${(gx + groupW / 2).toFixed(1)}" y="${height - 8}" text-anchor="middle" class="bar-label">${m.label}</text>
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
