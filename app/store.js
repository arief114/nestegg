// NestEgg v2 store: the household's data, saved in this browser only
// (localStorage under a v2 key), plus every summary the pages need. No
// network, no account. All figures are computed from the transactions.

import {
  CATEGORIES, DEFAULT_BUDGETS, MONTHS, CURRENT_MONTH,
  seedBills, seedBillsPaid, seedGoals, seedTransactions,
} from './data.js';
import { addMonths } from './format.js';

const STORAGE_KEY = 'nestegg-v2';

function freshState() {
  return {
    month: CURRENT_MONTH,
    transactions: seedTransactions(),
    budgets: { ...DEFAULT_BUDGETS },
    goals: seedGoals(),
    bills: seedBills(),
    billsPaid: seedBillsPaid(),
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
    if (!Array.isArray(parsed.bills)) parsed.bills = seedBills();
    if (typeof parsed.billsPaid !== 'object' || !parsed.billsPaid) parsed.billsPaid = seedBillsPaid();
    if (!Array.isArray(parsed.goals)) parsed.goals = seedGoals();
    return parsed;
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
  const [y, m] = month.split('-').map(Number);
  const days = new Date(y, m, 0).getDate();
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

export function setMonth(state, month) {
  if (MONTHS.includes(month)) {
    state.month = month;
    saveState(state);
  }
}
