// Insights for NestEgg v2: three months of income vs spending, the spending
// trend of the biggest categories, the movers against last month, the 50/30/20
// check, and plain-language tips computed from the household's own numbers.

import { categoryById } from './data.js';
import {
  categoryTotals, monthTotals, spendingChange, totalsForAllMonths,
} from './store.js';
import { money, monthLabel, monthShort, pct } from './format.js';
import { monthBars, trendBars } from './charts.js';
import { bindMonthPicker, pageHead } from './views.js';

export function renderInsights(state, rerender) {
  const months = totalsForAllMonths(state);
  const current = monthTotals(state, state.month);
  const cats = categoryTotals(state, state.month);
  const needs = cats.filter((c) => categoryById(c.id).kind === 'need').reduce((s, c) => s + c.spent, 0);
  const wants = cats.filter((c) => categoryById(c.id).kind === 'want').reduce((s, c) => s + c.spent, 0);
  const saved = Math.max(0, current.income - current.spending);
  const base = Math.max(1, current.income);
  const needPct = pct(needs, base);
  const wantPct = pct(wants, base);
  const savePct = pct(saved, base);

  const change = spendingChange(state, state.month);
  const risers = change.byCategory.filter((c) => c.delta > 0).slice(0, 3);
  const fallers = change.byCategory.filter((c) => c.delta < 0).slice(-3).reverse();
  const over = cats.filter((c) => c.spent > c.budget && c.budget > 0);
  const top = cats.filter((c) => c.spent > 0).slice(0, 3);

  // Trend of the three biggest categories across the three months.
  const trendSeries = top.map((c) => {
    const cat = categoryById(c.id);
    const values = months.map((m) => {
      const row = categoryTotals(state, m.month).find((x) => x.id === c.id);
      return row ? row.spent : 0;
    });
    return { label: cat.name.split(' ')[0], values, color: cat.color };
  });

  const moverRows = (list, tone) => list.map((c) => {
    const cat = categoryById(c.id);
    return `<li><span class="dot" style="background:${cat.color}"></span>${cat.name}
      <span class="muted">${money(c.before)} → ${money(c.now)}</span>
      <strong class="${tone}">${c.delta > 0 ? '+' : '−'}${money(Math.abs(c.delta))}</strong></li>`;
  }).join('');

  const tips = [];
  if (over.length) {
    tips.push(`<strong>${over.map((c) => categoryById(c.id).name).join(', ')}</strong> ran over budget in ${monthLabel(state.month)} — ${over.length === 1 ? 'that category' : 'those categories'} took ${money(over.reduce((s, c) => s + (c.spent - c.budget), 0))} more than planned. Consider raising the budget or trimming one outing.`);
  }
  if (risers.length) {
    tips.push(`Biggest riser vs last month: <strong>${categoryById(risers[0].id).name}</strong>, up ${money(risers[0].delta)}. ${risers[0].id === 'groceries' ? 'Weekly shops crept up — check whether the basket or the prices grew.' : 'Worth one look at what changed there.'}`);
  }
  if (fallers.length) {
    tips.push(`Biggest saving vs last month: <strong>${categoryById(fallers[0].id).name}</strong>, down ${money(-fallers[0].delta)}. Whatever changed, keep it.`);
  }
  if (change.total !== null) {
    tips.push(`Spending overall is ${change.total > 0 ? 'up' : 'down'} ${money(Math.abs(change.total))} versus last month (${pct(Math.abs(change.total), current.spending + Math.max(0, -change.total))}%). ${change.total > 0 ? 'The rise came mostly from the categories above.' : 'Nice — the household kept more of its income this month.'}`);
  }
  tips.push(`Your 50/30/20 check: needs ${needPct}% (aim ≤ 50%), wants ${wantPct}% (aim ≤ 30%), saved ${savePct}% (aim ≥ 20%). ${savePct >= 20 ? 'You are hitting the savings target — keep it up.' : 'To reach a 20% savings rate, move ' + money(Math.round(base * 0.2) - saved) + ' more to a goal this month.'}`);

  const rateRows = months.map((m) => {
    const rate = m.income > 0 ? pct(m.income - m.spending, m.income) : 0;
    return `<li><span>${monthShort(m.month)}</span><div class="bar"><div class="bar-fill bar-good" style="width:${Math.max(0, Math.min(100, rate))}%"></div></div><strong>${rate}% saved</strong></li>`;
  }).join('');

  document.getElementById('view').innerHTML = `
  ${pageHead('Insights', `What ${monthLabel(state.month)} actually says about the household's money — three months of it, no guesswork, just your own numbers.`, state)}

  <section class="grid-2">
    <article class="card">
      <h2>Income vs spending — three months</h2>
      ${monthBars(months.map((m) => ({ label: monthShort(m.month), income: m.income, spending: m.spending })))}
      <p class="muted">${months.map((m) => `${monthShort(m.month)}: ${money(m.income)} in, ${money(m.spending)} out.`).join(' ')}</p>
    </article>

    <article class="card">
      <h2>The 50 / 30 / 20 rule</h2>
      <p class="muted">A classic split: at most 50% of income on needs, 30% on wants, 20% saved. Here is ${monthLabel(state.month)}:</p>
      <ul class="split-list">
        <li><span>Needs</span><div class="bar"><div class="bar-fill bar-ok" style="width:${Math.min(100, needPct)}%"></div></div><strong>${needPct}% · ${money(needs)}</strong></li>
        <li><span>Wants</span><div class="bar"><div class="bar-fill bar-warm" style="width:${Math.min(100, wantPct)}%"></div></div><strong>${wantPct}% · ${money(wants)}</strong></li>
        <li><span>Saved</span><div class="bar"><div class="bar-fill bar-good" style="width:${Math.min(100, savePct)}%"></div></div><strong>${savePct}% · ${money(saved)}</strong></li>
      </ul>
      <p class="fine-print">Needs: housing, groceries, transport, utilities, health, kids &amp; school. Wants: dining, entertainment, clothing, subscriptions, pets, other.</p>
    </article>
  </section>

  <section class="grid-2">
    <article class="card">
      <h2>Category trend — biggest spends</h2>
      ${trendBars(trendSeries)}
      <p class="muted">The three biggest categories of ${monthLabel(state.month)}, month by month. Darker bars are more recent.</p>
    </article>

    <article class="card">
      <h2>Savings rate trend</h2>
      <ul class="split-list rate-list">${rateRows}</ul>
      <p class="muted">Share of income left unspent each month. A steady rate above 20% is what turns a budget into savings.</p>
    </article>
  </section>

  <section class="grid-2">
    <article class="card">
      <h2>Up the most vs last month</h2>
      ${risers.length ? `<ul class="legend mover-list">${moverRows(risers, 'neg')}</ul>` : '<p class="muted">No category rose against last month.</p>'}
    </article>
    <article class="card">
      <h2>Down the most vs last month</h2>
      ${fallers.length ? `<ul class="legend mover-list">${moverRows(fallers, 'pos')}</ul>` : '<p class="muted">No category fell against last month.</p>'}
    </article>
  </section>

  <section class="card">
    <h2>What to do next</h2>
    <ol class="tips">${tips.map((t) => `<li>${t}</li>`).join('')}</ol>
    <p class="card-link"><a href="#/budgets">Adjust budgets →</a> &nbsp;·&nbsp; <a href="#/goals">Feed a goal →</a> &nbsp;·&nbsp; <a href="#/bills">Check bills →</a></p>
  </section>`;

  bindMonthPicker(state, rerender);
}
