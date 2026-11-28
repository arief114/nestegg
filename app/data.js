// NestEgg v2 seed data: the categories a household budgets by, three months
// of realistic transactions for the Miller household (Ana, Ben, Leo and Mia),
// the recurring bills, and three savings goals. Amounts are in cents.
// The figures are invented for the demo household.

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
const SEPTEMBER_ROWS = [
  ['2026-09-01', 'September salary — Ana', 'salary', 290000],
  ['2026-09-01', 'September salary — Ben', 'salary', 190000],
  ['2026-09-01', 'Rent', 'housing', -145000],
  ['2026-09-02', 'Weekly shop — GreenMart', 'groceries', -13450],
  ['2026-09-03', 'Bus passes (2)', 'transport', -9800],
  ['2026-09-04', 'Electricity bill', 'utilities', -12750],
  ['2026-09-06', 'Pharmacy — vitamins', 'health', -1890],
  ['2026-09-07', 'Pizza night', 'dining', -3420],
  ['2026-09-09', 'Weekly shop — GreenMart', 'groceries', -12880],
  ['2026-09-11', 'School lunch money', 'kids', -6000],
  ['2026-09-13', 'Cinema — animated film', 'entertainment', -3950],
  ['2026-09-15', 'Internet bill', 'utilities', -8900],
  ['2026-09-16', 'Weekly shop — GreenMart', 'groceries', -14120],
  ['2026-09-18', 'Petrol', 'transport', -5300],
  ['2026-09-20', 'Takeaway sushi', 'dining', -4280],
  ['2026-09-22', 'Music lessons — Mia', 'kids', -8000],
  ['2026-09-23', 'Weekly shop — GreenMart', 'groceries', -13040],
  ['2026-09-25', 'Water bill', 'utilities', -6710],
  ['2026-09-27', 'New trainers — Leo', 'clothing', -5900],
  ['2026-09-28', 'Streaming bundle', 'subscriptions', -3490],
  ['2026-09-30', 'Weekly shop — GreenMart', 'groceries', -11960],
];

const OCTOBER_ROWS = [
  ['2026-10-01', 'October salary — Ana', 'salary', 290000],
  ['2026-10-01', 'October salary — Ben', 'salary', 190000],
  ['2026-10-01', 'Rent', 'housing', -145000],
  ['2026-10-02', 'Weekly shop — GreenMart', 'groceries', -14210],
  ['2026-10-03', 'Electricity bill', 'utilities', -13080],
  ['2026-10-05', 'Bus passes (2)', 'transport', -9800],
  ['2026-10-06', 'Dentist — Ana', 'health', -6800],
  ['2026-10-08', 'Weekly shop — GreenMart', 'groceries', -12940],
  ['2026-10-10', 'Takeaway pizza', 'dining', -3750],
  ['2026-10-12', 'School supplies', 'kids', -7200],
  ['2026-10-14', 'Internet bill', 'utilities', -8900],
  ['2026-10-15', 'Weekly shop — GreenMart', 'groceries', -13560],
  ['2026-10-17', 'Cinema + popcorn', 'entertainment', -4100],
  ['2026-10-19', 'Petrol', 'transport', -5100],
  ['2026-10-21', 'Freelance design — Ben', 'freelance', 48000],
  ['2026-10-22', 'Weekly shop — GreenMart', 'groceries', -12780],
  ['2026-10-24', 'New shoes — Leo', 'clothing', -6400],
  ['2026-10-26', 'Streaming bundle', 'subscriptions', -3490],
  ['2026-10-27', 'Weekly shop — GreenMart', 'groceries', -12330],
  ['2026-10-28', 'Vet check — Biscuit', 'pets', -4600],
  ['2026-10-30', 'Birthday gift — Mia’s friend', 'other', -2800],
];

const NOVEMBER_ROWS = [
  ['2026-11-01', 'November salary — Ana', 'salary', 290000],
  ['2026-11-01', 'November salary — Ben', 'salary', 190000],
  ['2026-11-01', 'Rent', 'housing', -145000],
  ['2026-11-02', 'Weekly shop — GreenMart', 'groceries', -15120],
  ['2026-11-03', 'Electricity bill', 'utilities', -13480],
  ['2026-11-03', 'Bus passes (2)', 'transport', -9800],
  ['2026-11-04', 'School lunch money', 'kids', -6000],
  ['2026-11-05', 'Takeaway burgers', 'dining', -2980],
  ['2026-11-06', 'Weekly shop — GreenMart', 'groceries', -12470],
  ['2026-11-07', 'Kids haircuts (2)', 'other', -3400],
  ['2026-11-08', 'Water bill', 'utilities', -6920],
  ['2026-11-09', 'Petrol', 'transport', -5650],
  ['2026-11-10', 'Freelance illustration — Ben', 'freelance', 72000],
  ['2026-11-11', 'Weekly shop — GreenMart', 'groceries', -13890],
  ['2026-11-12', 'Streaming bundle', 'subscriptions', -3490],
  ['2026-11-12', 'Pharmacy — cough syrup', 'health', -1980],
  ['2026-11-13', 'School trip — science museum', 'kids', -5200],
  ['2026-11-14', 'Pizza night', 'dining', -4120],
  ['2026-11-15', 'Internet bill', 'utilities', -8900],
  ['2026-11-16', 'Weekly shop — GreenMart', 'groceries', -13110],
  ['2026-11-17', 'Winter boots — Mia', 'clothing', -7400],
  ['2026-11-18', 'Dentist — Mia', 'health', -6900],
  ['2026-11-19', 'Pet food — Biscuit', 'pets', -3400],
  ['2026-11-20', 'Takeaway Thai', 'dining', -3560],
  ['2026-11-21', 'Weekly shop — GreenMart', 'groceries', -14480],
  ['2026-11-22', 'Cinema — adventure film', 'entertainment', -4600],
  ['2026-11-23', 'Petrol', 'transport', -5100],
  ['2026-11-24', 'Music lessons — Mia', 'kids', -8000],
  ['2026-11-25', 'Phone plan (2 lines)', 'utilities', -7200],
  ['2026-11-26', 'Lunch out — Ana', 'dining', -2690],
  ['2026-11-27', 'Birthday dinner — Grandma', 'dining', -6150],
  ['2026-11-28', 'Board games', 'entertainment', -2950],
];

export function seedTransactions() {
  const rows = [...SEPTEMBER_ROWS, ...OCTOBER_ROWS, ...NOVEMBER_ROWS];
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
    { id: 'goal-emergency', name: 'Emergency fund', target: 1000000, saved: 640000, monthly: 30000, note: 'Six months of essentials, for peace of mind.' },
    { id: 'goal-holiday', name: 'Family seaside holiday', target: 240000, saved: 115000, monthly: 15000, note: 'A week by the sea next summer — train tickets and a cottage.' },
    { id: 'goal-washer', name: 'New washing machine', target: 85000, saved: 62000, monthly: 8000, note: 'The old one leaks. Replace before it floods the kitchen.' },
  ];
}

// Recurring bills: the fixed payments that land every month. `amount` is the
// usual planned amount in cents; `dueDay` is the day of the month it is due.
export function seedBills() {
  return [
    { id: 'bill-rent', name: 'Rent', category: 'housing', amount: 145000, dueDay: 1, note: 'Bank transfer on the 1st' },
    { id: 'bill-electricity', name: 'Electricity', category: 'utilities', amount: 13000, dueDay: 5, note: 'Varies a little with the season' },
    { id: 'bill-water', name: 'Water', category: 'utilities', amount: 6900, dueDay: 8, note: 'Quarterly meter reading' },
    { id: 'bill-gym', name: 'Gym membership', category: 'health', amount: 4500, dueDay: 10, note: 'Ana — off-peak membership' },
    { id: 'bill-streaming', name: 'Streaming bundle', category: 'subscriptions', amount: 3490, dueDay: 12, note: 'TV + music, one bundle' },
    { id: 'bill-internet', name: 'Internet', category: 'utilities', amount: 8900, dueDay: 15, note: 'Fibre, 500 Mbps' },
    { id: 'bill-insurance', name: 'Home insurance', category: 'housing', amount: 6800, dueDay: 20, note: 'Contents + building' },
    { id: 'bill-music', name: 'Music lessons — Mia', category: 'kids', amount: 8000, dueDay: 24, note: 'Piano, four lessons a month' },
    { id: 'bill-phone', name: 'Phone plan (2 lines)', category: 'utilities', amount: 7200, dueDay: 25, note: 'Ana + Ben, shared data' },
  ];
}

// Which bills the household already marked paid, per month. November is
// nearly done: the early-month bills are paid, the late ones are still open.
export function seedBillsPaid() {
  return {
    '2026-09': {
      'bill-rent': true, 'bill-electricity': true, 'bill-water': true,
      'bill-gym': true, 'bill-streaming': true, 'bill-internet': true,
      'bill-insurance': true, 'bill-music': true, 'bill-phone': true,
    },
    '2026-10': {
      'bill-rent': true, 'bill-electricity': true, 'bill-water': true,
      'bill-gym': true, 'bill-streaming': true, 'bill-internet': true,
      'bill-insurance': true, 'bill-music': true, 'bill-phone': true,
    },
    '2026-11': {
      'bill-rent': true, 'bill-electricity': true, 'bill-water': true,
      'bill-gym': true, 'bill-streaming': true, 'bill-internet': true,
    },
  };
}

export const MONTHS = ['2026-09', '2026-10', '2026-11'];
export const CURRENT_MONTH = '2026-11';
