// NestEgg v3 — Insights: six months of income against spending, the
// trend of the biggest categories, the movers against last month, the
// savings-rate trend, a 50/30/20 needs–wants–savings check, and
// plain-language tips computed from the household's own numbers.

import { categoryById } from './data.js';
import { fmtMoney, monthShort } from './format.js';
import { categoryTotals, spendingChange, totalsForAllMonths } from './store.js';
import { monthBars } from './charts.js';
import { bindMonthPicker, monthPicker, pageHead, statCard } from './views.js';

export function renderInsights(state, render) {
  const month = state.month;
  const all = totalsForAllMonths(state);
  const change = spendingChange(state, month);
  const cats = categoryTotals(state, month);

  // 50/30/20 split for the month: needs, wants, savings (income - spending).
  let needs = 0;
  let wants = 0;
  for (const c of cats) {
    if (categoryById(c.id).kind === 'need') needs += c.spent;
    else wants += c.spent;
  }
  const income = all.find((m) => m.month === month)?.income || 0;
  const savings = Math.max(0, income - (needs + wants));
  const pct = (v) => (income > 0 ? Math.round((v / income) * 100) : 0);

  // Savings rate trend across the six months.
  const rates = all.map((m) => ({
    label: monthShort(m.month),
    rate: m.income > 0 ? Math.round(((m.income - m.spending) / m.income) * 100) : 0,
  }));

  const movers = (change.byCategory || []).slice(0, 5);

  const tips = [];
  if (change.total !== null && change.total > 0) {
    tips.push(`Spending is up ${fmtMoney(change.total)} on last month — the biggest mover is ${categoryById(movers[0]?.id || 'other').name} (${movers[0] ? (movers[0].delta > 0 ? '+' : '') + fmtMoney(movers[0].delta) : ''}).`);
  } else if (change.total !== null) {
    tips.push(`Spending is down ${fmtMoney(-change.total)} on last month. Whatever changed, keep it going.`);
  }
  const biggest = cats[0];
  if (biggest) tips.push(`${categoryById(biggest.id).name} is the biggest spend at ${fmtMoney(biggest.spent)} — check the Envelopes page to see what is left in it.`);
  if (pct(savings) < 20) tips.push(`Savings are at ${pct(savings)}% of income, under the 20% guide. Moving even ${fmtMoney(10000)} a month from wants would close most of the gap.`);
  else tips.push(`Savings are at ${pct(savings)}% of income — above the 20% guide. That gap is what funds the goals and the emergency fund.`);
  if (pct(wants) > 30) tips.push(`Wants are at ${pct(wants)}% of income, over the 30% guide. Dining out and entertainment are the usual place to trim first.`);
  tips.push('Six months of data now — the Trends below show which categories keep creeping up.');

  const view = document.getElementById('view');
  view.innerHTML = `
  ${pageHead('Insights', 'Six months of the household’s own numbers — what moved, what it means, and what to do about it.', monthPicker(state, render))}
  <section class="stat-grid">
    ${statCard('Needs', pct(needs) + '%', fmtMoney(needs) + ' · guide 50%', pct(needs) <= 55 ? 'good' : '')}
    ${statCard('Wants', pct(wants) + '%', fmtMoney(wants) + ' · guide 30%', pct(wants) <= 30 ? 'good' : 'bad')}
    ${statCard('Savings', pct(savings) + '%', fmtMoney(savings) + ' · guide 20%', pct(savings) >= 20 ? 'good' : 'bad')}
    ${statCard('Savings rate trend', rates[rates.length - 1].rate + '%', 'this month · ' + rates.map((r) => r.rate + '%').join(' → '), '')}
  </section>

  <section class="card">
    <h2>Income vs spending — six months</h2>
    ${monthBars(all.map((m) => ({ ...m, label: monthShort(m.month), short: monthShort(m.month) })))}
    <p class="card-note">Green is income, amber is spending. The gap between them is the savings rate.</p>
  </section>

  <section class="grid-2">
    <div class="card">
      <h2>Biggest movers vs last month</h2>
      ${movers.length === 0
        ? '<p class="muted">No earlier month to compare with yet.</p>'
        : `<ul class="mover-list">${movers.map((c) => {
          const cat = categoryById(c.id);
          return `<li><span class="dot" style="background:${cat.color}"></span><span>${cat.name}</span><span class="muted">${fmtMoney(c.before)} → ${fmtMoney(c.now)}</span><strong class="${c.delta > 0 ? 'spending' : 'income'}">${c.delta > 0 ? '+' : ''}${fmtMoney(c.delta)}</strong></li>`;
        }).join('')}</ul>`}
    </div>
    <div class="card">
      <h2>Tips from your numbers</h2>
      <ul class="tips">${tips.map((t) => `<li>${t}</li>`).join('')}</ul>
    </div>
  </section>

  <section class="card">
    <h2>50 / 30 / 20 check</h2>
    <p class="muted">A classic guide: about 50% of income on needs, 30% on wants, 20% to savings. This month the household is at ${pct(needs)} / ${pct(wants)} / ${pct(savings)}.</p>
    <div class="split-bar">
      <div style="width:${pct(needs)}%;background:#1e6b4a" title="Needs ${pct(needs)}%"></div>
      <div style="width:${pct(wants)}%;background:#e9a13b" title="Wants ${pct(wants)}%"></div>
      <div style="width:${pct(savings)}%;background:#4a7fa5" title="Savings ${pct(savings)}%"></div>
    </div>
    <p class="card-note"><span class="dot" style="background:#1e6b4a"></span> Needs ${pct(needs)}% &nbsp; <span class="dot" style="background:#e9a13b"></span> Wants ${pct(wants)}% &nbsp; <span class="dot" style="background:#4a7fa5"></span> Savings ${pct(savings)}%</p>
  </section>`;

  bindMonthPicker(state, render);
}
