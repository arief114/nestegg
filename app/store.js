// NestEgg store: the household's data, saved in this browser only
// (localStorage), plus every summary the views need. No network, no account.

import { CATEGORIES, DEFAULT_BUDGETS, MONTHS, CURRENT_MONTH, seedGoals, seedTransactions } from './data.js';

const STORAGE_KEY = 'nestegg-v1';

function freshState() {
  return {
    month: CURRENT_MONTH,
    transactions: seedTransactions(),
    budgets: { ...DEFAULT_BUDGETS },
    goals: seedGoals(),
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

export function totalsForAllMonths(state) {
  return MONTHS.map((m) => ({ month: m, ...monthTotals(state, m) }));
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

export function addGoal(state, name, targetCents) {
  const goal = {
    id: 'goal-' + Date.now().toString(36),
    name: name.trim(),
    target: Math.max(1, Math.round(targetCents)),
    saved: 0,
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
