// Seed data for NestEgg: the categories a household budgets by, one month of
// realistic transactions for the Miller household, and three savings goals.
// Amounts are in cents. Nothing here is copied from another site: the figures
// are invented for the demo household.

export const CATEGORIES = [
  { id: 'housing', name: 'Housing', color: '#1e6b4a', kind: 'need' },
  { id: 'groceries', name: 'Groceries', color: '#2e8b6a', kind: 'need' },
  { id: 'transport', name: 'Transport', color: '#4a7fa5', kind: 'need' },
  { id: 'utilities', name: 'Utilities', color: '#7a6aa5', kind: 'need' },
  { id: 'health', name: 'Health', color: '#a55a7a', kind: 'need' },
  { id: 'kids', name: 'Kids & school', color: '#b07a3a', kind: 'need' },
  { id: 'dining', name: 'Dining out', color: '#e9a13b', kind: 'want' },
  { id: 'entertainment', name: 'Entertainment', color: '#d97b4f', kind: 'want' },
  { id: 'clothing', name: 'Clothing', color: '#8a6d4b', kind: 'want' },
  { id: 'subscriptions', name: 'Subscriptions', color: '#5a8a8a', kind: 'want' },
  { id: 'pets', name: 'Pets', color: '#7a9a4a', kind: 'want' },
  { id: 'other', name: 'Other', color: '#8a8f98', kind: 'want' },
];

export const INCOME_CATEGORIES = [
  { id: 'salary', name: 'Salary' },
  { id: 'freelance', name: 'Freelance' },
  { id: 'other-income', name: 'Other income' },
];

export function categoryById(id) {
  return CATEGORIES.find((c) => c.id === id) || CATEGORIES[CATEGORIES.length - 1];
}

export const DEFAULT_BUDGETS = {
  housing: 145000,
  groceries: 62000,
  transport: 24000,
  utilities: 31000,
  health: 15000,
  kids: 20000,
  dining: 18000,
  entertainment: 12000,
  clothing: 10000,
  subscriptions: 8500,
  pets: 6000,
  other: 10000,
};

// [date, description, category, amountCents] — negative amounts are spending.
const NOVEMBER_ROWS = [
  ['2026-11-01', 'November salary — Ana', 'salary', 290000],
  ['2026-11-01', 'November salary — Ben', 'salary', 190000],
  ['2026-11-01', 'Rent', 'housing', -145000],
  ['2026-11-02', 'Weekly shop — GreenMart', 'groceries', -14820],
  ['2026-11-02', 'Electricity bill', 'utilities', -13240],
  ['2026-11-03', 'Bus passes (2)', 'transport', -9800],
  ['2026-11-04', 'Pharmacy — cold medicine', 'health', -2340],
  ['2026-11-05', 'Pizza night', 'dining', -3850],
  ['2026-11-06', 'Weekly shop — GreenMart', 'groceries', -12160],
  ['2026-11-07', 'Cinema — family film', 'entertainment', -4200],
  ['2026-11-08', 'Water bill', 'utilities', -6840],
  ['2026-11-09', 'Kids school lunch money', 'kids', -6000],
  ['2026-11-10', 'Petrol', 'transport', -5400],
  ['2026-11-11', 'Freelance design — Ben', 'freelance', 65000],
  ['2026-11-12', 'Weekly shop — GreenMart', 'groceries', -13640],
  ['2026-11-12', 'Streaming bundle', 'subscriptions', -3490],
  ['2026-11-13', 'Dentist check-up — Leo', 'health', -7500],
  ['2026-11-14', 'Takeaway Thai', 'dining', -3120],
  ['2026-11-15', 'Internet bill', 'utilities', -8900],
  ['2026-11-16', 'Weekly shop — GreenMart', 'groceries', -12980],
  ['2026-11-17', 'School trip contribution', 'kids', -4500],
  ['2026-11-18', 'Winter coats (2)', 'clothing', -8900],
  ['2026-11-19', 'Pet food + vet visit', 'pets', -5200],
  ['2026-11-20', 'Birthday dinner — Grandma', 'dining', -6400],
  ['2026-11-21', 'Weekly shop — GreenMart', 'groceries', -14230],
  ['2026-11-22', 'Board games + books', 'entertainment', -3800],
  ['2026-11-23', 'Petrol', 'transport', -4900],
  ['2026-11-24', 'Music lessons — Mia', 'kids', -8000],
  ['2026-11-25', 'Phone plan (2 lines)', 'utilities', -7200],
  ['2026-11-26', 'Lunch out — work friends', 'dining', -2450],
];

const OCTOBER_ROWS = [
  ['2026-10-01', 'October salary — Ana', 'salary', 290000],
  ['2026-10-01', 'October salary — Ben', 'salary', 190000],
  ['2026-10-01', 'Rent', 'housing', -145000],
  ['2026-10-02', 'Weekly shop — GreenMart', 'groceries', -13900],
  ['2026-10-05', 'Electricity bill', 'utilities', -12800],
  ['2026-10-07', 'Bus passes (2)', 'transport', -9800],
  ['2026-10-09', 'Weekly shop — GreenMart', 'groceries', -13100],
  ['2026-10-12', 'Takeaway pizza', 'dining', -3600],
  ['2026-10-15', 'Internet bill', 'utilities', -8900],
  ['2026-10-16', 'Weekly shop — GreenMart', 'groceries', -12600],
  ['2026-10-18', 'Cinema + popcorn', 'entertainment', -3900],
  ['2026-10-20', 'School supplies', 'kids', -7200],
  ['2026-10-22', 'Petrol', 'transport', -5100],
  ['2026-10-23', 'Weekly shop — GreenMart', 'groceries', -13300],
  ['2026-10-25', 'Dentist — Ana', 'health', -6800],
  ['2026-10-27', 'New shoes — Leo', 'clothing', -6400],
  ['2026-10-28', 'Streaming bundle', 'subscriptions', -3490],
  ['2026-10-30', 'Weekly shop — GreenMart', 'groceries', -11800],
];

export function seedTransactions() {
  const rows = [...OCTOBER_ROWS, ...NOVEMBER_ROWS];
  return rows.map((row, i) => ({
    id: 'seed-' + (i + 1),
    date: row[0],
    description: row[1],
    category: row[2],
    amount: row[3],
  }));
}

export function seedGoals() {
  return [
    { id: 'goal-emergency', name: 'Emergency fund', target: 1000000, saved: 640000, note: 'Six months of essentials, for peace of mind.' },
    { id: 'goal-holiday', name: 'Family seaside holiday', target: 240000, saved: 115000, note: 'A week by the sea next summer — train tickets and a cottage.' },
    { id: 'goal-washer', name: 'New washing machine', target: 85000, saved: 62000, note: 'The old one leaks. Replace before it floods the kitchen.' },
  ];
}

export const MONTHS = ['2026-10', '2026-11'];
export const CURRENT_MONTH = '2026-11';
