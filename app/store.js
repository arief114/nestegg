// NestEgg v3 store: the household's data, saved in this browser only
// (localStorage under a v3 key), plus every summary the pages need. No
// network, no account. All figures are computed from the transactions,
// the budgets, the debts and the cash the household holds.

import {
  CATEGORIES, DEFAULT_BUDGETS, ENVELOPE_OPENING, CASH_ON_HAND,
  MONTHS, CURRENT_MONTH, categoryById,
  seedBills, seedBillsPaid, seedDebts, seedGoals, seedTransactions,
} from './data.js';
import { addMonths, daysInMonth } from './format.js';

const STORAGE_KEY = 'nestegg-v3';

function freshState() {
  return {
    month: CURRENT_MONTH,
    transactions: seedTransactions(),
    budgets: { ...DEFAULT_BUDGETS },
    goals: seedGoals(),
    bills: seedBills(),
    billsPaid: seedBillsPaid(),
    debts: seedDebts(),
    envelopeOpening: { ...ENVELOPE_OPENING },
    emergencySaved: 615000,
    emergencyMonthly: 30000,
    cash: CASH_ON_HAND,
    extraPayment: 50000,
    debtStrategy: 'snowball',
  };
}

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const state = freshState();
      saveState(state);
      return state;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed.transactions) || typeof parsed.budgets !== 'object') return freshState();
    const base = freshState();
    const merged = { ...base, ...parsed };
    if (!Array.isArray(merged.bills)) merged.bills = seedBills();
    if (typeof merged.billsPaid !== 'object' || !merged.billsPaid) merged.billsPaid = seedBillsPaid();
    if (!Array.isArray(merged.goals)) merged.goals = seedGoals();
    if (!Array.isArray(merged.debts)) merged.debts = seedDebts();
    if (typeof merged.envelopeOpening !== 'object' || !merged.envelopeOpening) merged.envelopeOpening = { ...ENVELOPE_OPENING };
    return merged;
  } catch {
    return freshState();
  }
}

export function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage full or blocked: the app keeps working in memory.
  }
}

export function resetDemo() {
  const state = freshState();
  saveState(state);
  return state;
}

export function monthOf(dateIso) {
  return dateIso.slice(0, 7);
}

export function prevMonth(ym) {
  return addMonths(ym, -1);
}

export function transactionsForMonth(state, month) {
  return state.transactions
    .filter((t) => monthOf(t.date) === month)
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}

export function monthTotals(state, month) {
  const rows = transactionsForMonth(state, month);
  let income = 0;
  let spending = 0;
  for (const t of rows) {
    if (t.amount >= 0) income += t.amount;
    else spending += -t.amount;
  }
  return { income, spending, remaining: income - spending };
}

export function categoryTotals(state, month) {
  const totals = new Map();
  for (const c of CATEGORIES) totals.set(c.id, 0);
  for (const t of transactionsForMonth(state, month)) {
    if (t.amount < 0 && totals.has(t.category)) {
      totals.set(t.category, totals.get(t.category) + -t.amount);
    }
  }
  return [...totals.entries()]
    .map(([id, spent]) => ({ id, spent, budget: state.budgets[id] || 0 }))
    .sort((a, b) => b.spent - a.spent);
}

export function budgetSummary(state, month) {
  const cats = categoryTotals(state, month);
  const budgeted = cats.reduce((sum, c) => sum + c.budget, 0);
  const spent = cats.reduce((sum, c) => sum + c.spent, 0);
  const over = cats.filter((c) => c.spent > c.budget).length;
  return { budgeted, spent, over, categories: cats };
}

export function goalProgress(goal) {
  return Math.min(100, Math.round((goal.saved / goal.target) * 100));
}

// Months until a goal is reached at its monthly contribution, and the month
// it lands in. Returns null when there is no monthly contribution set.
export function goalProjection(goal, fromMonth) {
  const remaining = goal.target - goal.saved;
  if (remaining <= 0) return { monthsLeft: 0, finish: fromMonth, done: true };
  const monthly = goal.monthly || 0;
  if (monthly <= 0) return { monthsLeft: null, finish: null, done: false };
  const monthsLeft = Math.ceil(remaining / monthly);
  return { monthsLeft, finish: addMonths(fromMonth, monthsLeft), done: false };
}

export function totalsForAllMonths(state) {
  return MONTHS.map((m) => ({ month: m, ...monthTotals(state, m) }));
}

// Change in spending between a month and the one before it, overall and per
// category (positive means spending went up).
export function spendingChange(state, month) {
  const prev = prevMonth(month);
  if (!MONTHS.includes(prev)) return { total: null, byCategory: [] };
  const now = categoryTotals(state, month);
  const before = new Map(categoryTotals(state, prev).map((c) => [c.id, c.spent]));
  const byCategory = now
    .map((c) => ({ id: c.id, now: c.spent, before: before.get(c.id) || 0, delta: c.spent - (before.get(c.id) || 0) }))
    .sort((a, b) => b.delta - a.delta);
  const totalNow = monthTotals(state, month).spending;
  const totalBefore = monthTotals(state, prev).spending;
  return { total: totalNow - totalBefore, byCategory };
}

// Cumulative spending at the end of each day of the month, for the pace chart.
export function dailyCumulative(state, month) {
  const rows = transactionsForMonth(state, month);
  const days = daysInMonth(month);
  const perDay = new Array(days).fill(0);
  for (const t of rows) {
    if (t.amount < 0) {
      const day = Number(t.date.slice(8, 10));
      if (day >= 1 && day <= days) perDay[day - 1] += -t.amount;
    }
  }
  const cumulative = [];
  let running = 0;
  for (const v of perDay) {
    running += v;
    cumulative.push(running);
  }
  return { days, cumulative };
}

// Bills for a month: each bill with its paid flag and a status word for the
// current day. Statuses: paid, due today, overdue, due soon, upcoming.
export function billsForMonth(state, month, todayIso) {
  const paidMap = (state.billsPaid && state.billsPaid[month]) || {};
  const today = todayIso ? new Date(todayIso + 'T00:00:00') : new Date();
  const thisMonth = todayIso ? todayIso.slice(0, 7) : null;
  return state.bills
    .slice()
    .sort((a, b) => a.dueDay - b.dueDay)
    .map((bill) => {
      const paid = !!paidMap[bill.id];
      let status = 'upcoming';
      let daysLeft = null;
      if (paid) {
        status = 'paid';
      } else if (thisMonth === month) {
        const day = today.getDate();
        daysLeft = bill.dueDay - day;
        if (daysLeft < 0) status = 'overdue';
        else if (daysLeft === 0) status = 'due today';
        else if (daysLeft <= 3) status = 'due soon';
      }
      return { ...bill, paid, status, daysLeft };
    });
}

export function billsDueTotal(state, month) {
  return billsForMonth(state, month, null)
    .filter((b) => !b.paid)
    .reduce((sum, b) => sum + b.amount, 0);
}

export function toggleBillPaid(state, month, billId) {
  if (!state.billsPaid) state.billsPaid = {};
  if (!state.billsPaid[month]) state.billsPaid[month] = {};
  state.billsPaid[month][billId] = !state.billsPaid[month][billId];
  saveState(state);
}

// ---- Envelopes -----------------------------------------------------------
// An envelope is one category's money for the month: what rolled over from
// earlier months, plus this month's funding (the budget), minus what the
// household actually spent. Left is what is still in the envelope.

export function envelopeSummary(state, month) {
  const spentById = new Map(categoryTotals(state, month).map((c) => [c.id, c.spent]));
  return CATEGORIES.map((c) => {
    const funded = state.budgets[c.id] || 0;
    const opening = (state.envelopeOpening && state.envelopeOpening[c.id]) || 0;
    const spent = spentById.get(c.id) || 0;
    const available = funded + opening;
    return {
      id: c.id, name: c.name, color: c.color, kind: c.kind,
      funded, opening, spent, available, left: available - spent,
    };
  });
}

// Move money from one envelope to another (adjusts the rollover balances).
export function moveEnvelope(state, fromId, toId, cents) {
  if (fromId === toId || cents <= 0) return false;
  const from = (state.envelopeOpening[fromId] || 0) + (state.budgets[fromId] || 0);
  const spentFrom = (categoryTotals(state, state.month).find((c) => c.id === fromId) || { spent: 0 }).spent;
  if (from - spentFrom < cents) return false;
  state.envelopeOpening[fromId] = (state.envelopeOpening[fromId] || 0) - cents;
  state.envelopeOpening[toId] = (state.envelopeOpening[toId] || 0) + cents;
  saveState(state);
  return true;
}

// ---- Debt snowball -------------------------------------------------------
// Simulates paying every debt off: each month interest accrues, the minimum
// is paid on every debt, and the extra payment goes to one target debt —
// the smallest balance for the snowball, the highest rate for the avalanche.
// Returns the payoff order, the month each debt is cleared, the total
// interest, and the month the household is debt-free.

export function debtOrder(debts, strategy) {
  const copy = debts.slice();
  if (strategy === 'avalanche') copy.sort((a, b) => b.apr - a.apr || a.balance - b.balance);
  else copy.sort((a, b) => a.balance - b.balance);
  return copy;
}

export function simulatePayoff(debts, extraCents, strategy) {
  const order = debtOrder(debts, strategy);
  const balances = new Map(order.map((d) => [d.id, d.balance]));
  const minTotal = order.reduce((s, d) => s + d.minPayment, 0);
  const monthlyBudget = minTotal + Math.max(0, extraCents);
  const paidOffMonth = new Map();
  let months = 0;
  let interest = 0;
  while (months < 600) {
    const remaining = order.filter((d) => (balances.get(d.id) || 0) > 0);
    if (remaining.length === 0) break;
    months += 1;
    for (const d of remaining) {
      const m = Math.round((balances.get(d.id) * d.apr) / 100 / 12);
      balances.set(d.id, balances.get(d.id) + m);
      interest += m;
    }
    let paid = 0;
    for (const d of remaining) {
      const p = Math.min(d.minPayment, balances.get(d.id));
      balances.set(d.id, balances.get(d.id) - p);
      paid += p;
      if (balances.get(d.id) <= 0 && !paidOffMonth.has(d.id)) paidOffMonth.set(d.id, months);
    }
    let extra = monthlyBudget - paid;
    while (extra > 0) {
      const targets = order.filter((d) => (balances.get(d.id) || 0) > 0);
      if (targets.length === 0) break;
      const target = targets[0];
      const p = Math.min(extra, balances.get(target.id));
      balances.set(target.id, balances.get(target.id) - p);
      extra -= p;
      if (balances.get(target.id) <= 0 && !paidOffMonth.has(target.id)) paidOffMonth.set(target.id, months);
    }
  }
  const totalDebt = order.reduce((s, d) => s + d.balance, 0);
  return {
    order,
    months,
    totalInterest: interest,
    totalDebt,
    monthlyBudget,
    minTotal,
    paidOffMonth,
    paidOff: months < 600,
  };
}

// ---- Runway --------------------------------------------------------------
// How long the cash on hand lasts at the household's recent burn rate, and
// how long it lasts if the household spends on needs only.

export function runwayFigures(state) {
  const recent = MONTHS.slice(-3);
  let spending = 0;
  let essentials = 0;
  let income = 0;
  for (const m of recent) {
    const t = monthTotals(state, m);
    spending += t.spending;
    income += t.income;
    for (const c of categoryTotals(state, m)) {
      if (categoryById(c.id).kind === 'need') essentials += c.spent;
    }
  }
  const n = recent.length;
  const burn = spending / n;
  const essentialBurn = essentials / n;
  const cash = state.cash ?? CASH_ON_HAND;
  return {
    cash,
    burn,
    essentialBurn,
    avgIncome: income / n,
    avgSpending: burn,
    months: burn > 0 ? cash / burn : Infinity,
    essentialMonths: essentialBurn > 0 ? cash / essentialBurn : Infinity,
  };
}

// Cash on hand after each of the next 12 months, at the current burn rate
// and at a reduced burn rate (when the household trims its wants).
export function runwayProjection(state, trimPct) {
  const base = runwayFigures(state);
  const wants = base.burn - base.essentialBurn;
  const burn = base.essentialBurn + wants * (1 - trimPct / 100);
  const out = [];
  let cash = base.cash;
  for (let i = 1; i <= 12; i += 1) {
    // Cash moves by (income - burn) each month; it never goes below zero.
    cash = Math.max(0, cash + (base.avgIncome - burn));
    out.push({ month: i, cash: Math.round(cash) });
  }
  return { burn, months: out };
}

// ---- Emergency fund ------------------------------------------------------

export function emergencyFund(state) {
  const recent = MONTHS.slice(-3);
  let essentials = 0;
  for (const m of recent) {
    for (const c of categoryTotals(state, m)) {
      if (categoryById(c.id).kind === 'need') essentials += c.spent;
    }
  }
  const monthlyEssentials = essentials / recent.length;
  const target = Math.round(monthlyEssentials * 3);
  const saved = state.emergencySaved ?? 615000;
  const monthly = state.emergencyMonthly ?? 30000;
  const remaining = Math.max(0, target - saved);
  return {
    target,
    saved,
    monthly,
    pct: target > 0 ? Math.min(100, Math.round((saved / target) * 100)) : 100,
    monthsCovered: monthlyEssentials > 0 ? saved / monthlyEssentials : 0,
    monthsToFull: monthly > 0 ? Math.ceil(remaining / monthly) : null,
  };
}

// ---- Calendar ------------------------------------------------------------

export function calendarDays(state, month) {
  const days = daysInMonth(month);
  const cells = [];
  for (let d = 1; d <= days; d += 1) {
    cells.push({ day: d, income: 0, spending: 0, txs: [], bills: [] });
  }
  for (const t of transactionsForMonth(state, month)) {
    const d = Number(t.date.slice(8, 10));
    if (d < 1 || d > days) continue;
    const cell = cells[d - 1];
    if (t.amount >= 0) cell.income += t.amount;
    else cell.spending += -t.amount;
    cell.txs.push(t);
  }
  for (const b of state.bills) {
    if (b.dueDay >= 1 && b.dueDay <= days) cells[b.dueDay - 1].bills.push(b);
  }
  return cells;
}

// ---- Mutations -----------------------------------------------------------

export function addTransaction(state, fields) {
  const tx = {
    id: 'tx-' + Date.now().toString(36) + Math.floor(Math.random() * 1000),
    date: fields.date,
    description: fields.description.trim(),
    category: fields.category,
    amount: fields.amount,
  };
  state.transactions.push(tx);
  saveState(state);
  return tx;
}

export function updateTransaction(state, id, fields) {
  const tx = state.transactions.find((t) => t.id === id);
  if (!tx) return;
  tx.date = fields.date;
  tx.description = fields.description.trim();
  tx.category = fields.category;
  tx.amount = fields.amount;
  saveState(state);
}

export function deleteTransaction(state, id) {
  state.transactions = state.transactions.filter((t) => t.id !== id);
  saveState(state);
}

export function importTransactions(state, rows) {
  let added = 0;
  for (const row of rows) {
    addTransaction(state, row);
    added += 1;
  }
  return added;
}

export function setBudget(state, categoryId, cents) {
  state.budgets[categoryId] = Math.max(0, Math.round(cents));
  saveState(state);
}

export function addToGoal(state, goalId, cents) {
  const goal = state.goals.find((g) => g.id === goalId);
  if (!goal) return;
  goal.saved = Math.min(goal.target, goal.saved + Math.max(0, Math.round(cents)));
  saveState(state);
}

export function setGoalMonthly(state, goalId, cents) {
  const goal = state.goals.find((g) => g.id === goalId);
  if (!goal) return;
  goal.monthly = Math.max(0, Math.round(cents));
  saveState(state);
}

export function addGoal(state, name, targetCents, monthlyCents) {
  const goal = {
    id: 'goal-' + Date.now().toString(36),
    name: name.trim(),
    target: Math.max(1, Math.round(targetCents)),
    saved: 0,
    monthly: Math.max(0, Math.round(monthlyCents || 0)),
    note: '',
  };
  state.goals.push(goal);
  saveState(state);
  return goal;
}

export function addDebt(state, name, balanceCents, apr, minCents) {
  const debt = {
    id: 'debt-' + Date.now().toString(36),
    name: name.trim(),
    balance: Math.max(0, Math.round(balanceCents)),
    apr: Math.max(0, apr),
    minPayment: Math.max(0, Math.round(minCents)),
    note: '',
  };
  state.debts.push(debt);
  saveState(state);
  return debt;
}

export function deleteDebt(state, id) {
  state.debts = state.debts.filter((d) => d.id !== id);
  saveState(state);
}

export function setExtraPayment(state, cents) {
  state.extraPayment = Math.max(0, Math.round(cents));
  saveState(state);
}

export function setDebtStrategy(state, strategy) {
  state.debtStrategy = strategy === 'avalanche' ? 'avalanche' : 'snowball';
  saveState(state);
}

export function setCash(state, cents) {
  state.cash = Math.max(0, Math.round(cents));
  saveState(state);
}

export function setEmergency(state, savedCents, monthlyCents) {
  state.emergencySaved = Math.max(0, Math.round(savedCents));
  state.emergencyMonthly = Math.max(0, Math.round(monthlyCents));
  saveState(state);
}

export function setMonth(state, month) {
  if (MONTHS.includes(month)) {
    state.month = month;
    saveState(state);
  }
}
