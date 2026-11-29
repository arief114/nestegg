// NestEgg v3 seed data: the categories a household budgets by, six months
// of realistic transactions for the Miller household (Ana, Ben, Leo and
// Mia), the recurring bills, the savings goals, the debts for the snowball
// planner, and the envelope rollover balances. Amounts are in cents.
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

// Money already sitting in each envelope when the current month starts:
// unspent funding that rolled over from earlier months.
export const ENVELOPE_OPENING = {
  housing: 0,
  groceries: 1450,
  transport: 890,
  utilities: 0,
  health: 3210,
  kids: 0,
  dining: 1240,
  entertainment: 1830,
  clothing: 4280,
  subscriptions: 0,
  pets: 1120,
  other: 2560,
};

// Cash the household actually holds outside the envelopes and the goals:
// the runway calculator starts from this figure.
export const CASH_ON_HAND = 986000;

// [date, description, category, amountCents] — negative amounts are spending.
const JUNE_ROWS = [
  ['2026-06-01', 'June salary — Ana', 'salary', 290000],
  ['2026-06-01', 'June salary — Ben', 'salary', 190000],
  ['2026-06-01', 'Rent', 'housing', -145000],
  ['2026-06-02', 'Weekly shop — GreenMart', 'groceries', -14780],
  ['2026-06-03', 'Bus passes (2)', 'transport', -9800],
  ['2026-06-04', 'Electricity bill', 'utilities', -12460],
  ['2026-06-05', 'School lunch money', 'kids', -6000],
  ['2026-06-06', 'Takeaway pizza', 'dining', -3890],
  ['2026-06-08', 'Weekly shop — GreenMart', 'groceries', -13840],
  ['2026-06-09', 'Water bill', 'utilities', -6650],
  ['2026-06-10', 'Dentist check — Ben', 'health', -5400],
  ['2026-06-11', 'Freelance logos — Ben', 'freelance', 52000],
  ['2026-06-12', 'Cinema — family film', 'entertainment', -4230],
  ['2026-06-13', 'Weekly shop — GreenMart', 'groceries', -12960],
  ['2026-06-14', 'Petrol', 'transport', -5480],
  ['2026-06-15', 'Internet bill', 'utilities', -8900],
  ['2026-06-16', 'New sandals — Mia', 'clothing', -3200],
  ['2026-06-17', 'Takeaway sushi', 'dining', -4410],
  ['2026-06-18', 'Music lessons — Mia', 'kids', -8000],
  ['2026-06-19', 'Weekly shop — GreenMart', 'groceries', -14420],
  ['2026-06-20', 'Vet — Biscuit check-up', 'pets', -4950],
  ['2026-06-22', 'Streaming bundle', 'subscriptions', -3490],
  ['2026-06-23', 'School supplies', 'kids', -6100],
  ['2026-06-24', 'Petrol', 'transport', -5160],
  ['2026-06-25', 'Phone plan (2 lines)', 'utilities', -7200],
  ['2026-06-26', 'Weekly shop — GreenMart', 'groceries', -13310],
  ['2026-06-27', 'Birthday gift — Leo’s friend', 'other', -2750],
  ['2026-06-28', 'Lunch out — Ana + Ben', 'dining', -5860],
];

const JULY_ROWS = [
  ['2026-07-01', 'July salary — Ana', 'salary', 290000],
  ['2026-07-01', 'July salary — Ben', 'salary', 190000],
  ['2026-07-01', 'Rent', 'housing', -145000],
  ['2026-07-02', 'Weekly shop — GreenMart', 'groceries', -15230],
  ['2026-07-03', 'Electricity bill', 'utilities', -13890],
  ['2026-07-04', 'Bus passes (2)', 'transport', -9800],
  ['2026-07-05', 'Pharmacy — allergy meds', 'health', -2340],
  ['2026-07-06', 'Takeaway burgers', 'dining', -3120],
  ['2026-07-07', 'Weekly shop — GreenMart', 'groceries', -12670],
  ['2026-07-08', 'Water bill', 'utilities', -7020],
  ['2026-07-09', 'Summer camp deposit — Leo', 'kids', -12000],
  ['2026-07-11', 'Cinema + popcorn', 'entertainment', -4680],
  ['2026-07-13', 'Weekly shop — GreenMart', 'groceries', -14110],
  ['2026-07-14', 'Petrol', 'transport', -5520],
  ['2026-07-15', 'Internet bill', 'utilities', -8900],
  ['2026-07-16', 'Ice cream run', 'dining', -1890],
  ['2026-07-17', 'Weekly shop — GreenMart', 'groceries', -13580],
  ['2026-07-18', 'Kids haircuts (2)', 'other', -3600],
  ['2026-07-20', 'Takeaway Thai', 'dining', -3980],
  ['2026-07-21', 'Music lessons — Mia', 'kids', -8000],
  ['2026-07-22', 'Streaming bundle', 'subscriptions', -3490],
  ['2026-07-23', 'Petrol', 'transport', -5290],
  ['2026-07-24', 'New T-shirts — Leo', 'clothing', -4100],
  ['2026-07-25', 'Phone plan (2 lines)', 'utilities', -7200],
  ['2026-07-26', 'Weekly shop — GreenMart', 'groceries', -12840],
  ['2026-07-27', 'Pet food — Biscuit', 'pets', -3650],
  ['2026-07-29', 'Dinner out — grandparents', 'dining', -7420],
];

const AUGUST_ROWS = [
  ['2026-08-01', 'August salary — Ana', 'salary', 290000],
  ['2026-08-01', 'August salary — Ben', 'salary', 190000],
  ['2026-08-01', 'Rent', 'housing', -145000],
  ['2026-08-02', 'Weekly shop — GreenMart', 'groceries', -13980],
  ['2026-08-03', 'Bus passes (2)', 'transport', -9800],
  ['2026-08-04', 'Electricity bill', 'utilities', -12980],
  ['2026-08-05', 'Freelance illustration — Ben', 'freelance', 61000],
  ['2026-08-06', 'School lunch money', 'kids', -6000],
  ['2026-08-07', 'Takeaway pizza', 'dining', -3650],
  ['2026-08-08', 'Weekly shop — GreenMart', 'groceries', -14650],
  ['2026-08-09', 'Water bill', 'utilities', -6880],
  ['2026-08-10', 'Optician — Ana', 'health', -7200],
  ['2026-08-12', 'Cinema — adventure film', 'entertainment', -4310],
  ['2026-08-13', 'Weekly shop — GreenMart', 'groceries', -13120],
  ['2026-08-14', 'Petrol', 'transport', -5610],
  ['2026-08-15', 'Internet bill', 'utilities', -8900],
  ['2026-08-16', 'Weekly shop — GreenMart', 'groceries', -14280],
  ['2026-08-17', 'New trainers — Leo', 'clothing', -6300],
  ['2026-08-18', 'Takeaway sushi', 'dining', -4560],
  ['2026-08-20', 'Music lessons — Mia', 'kids', -8000],
  ['2026-08-21', 'Streaming bundle', 'subscriptions', -3490],
  ['2026-08-22', 'Petrol', 'transport', -5080],
  ['2026-08-23', 'School trip — aquarium', 'kids', -4800],
  ['2026-08-24', 'Weekly shop — GreenMart', 'groceries', -13670],
  ['2026-08-25', 'Phone plan (2 lines)', 'utilities', -7200],
  ['2026-08-26', 'Pet food — Biscuit', 'pets', -3420],
  ['2026-08-27', 'Board games night', 'entertainment', -2890],
  ['2026-08-29', 'Weekly shop — GreenMart', 'groceries', -12990],
  ['2026-08-31', 'Lunch out — Ana', 'dining', -2540],
];

const SEPTEMBER_ROWS = [
  ['2026-09-01', 'September salary — Ana', 'salary', 290000],
  ['2026-09-01', 'September salary — Ben', 'salary', 190000],
  ['2026-09-01', 'Rent', 'housing', -145000],
  ['2026-09-02', 'Weekly shop — GreenMart', 'groceries', -14260],
  ['2026-09-03', 'Electricity bill', 'utilities', -12780],
  ['2026-09-04', 'Bus passes (2)', 'transport', -9800],
  ['2026-09-05', 'Pharmacy — vitamins', 'health', -2120],
  ['2026-09-07', 'Pizza night', 'dining', -3580],
  ['2026-09-08', 'Weekly shop — GreenMart', 'groceries', -13140],
  ['2026-09-09', 'School lunch money', 'kids', -6000],
  ['2026-09-11', 'Water bill', 'utilities', -6710],
  ['2026-09-12', 'Cinema — animated film', 'entertainment', -3990],
  ['2026-09-14', 'Weekly shop — GreenMart', 'groceries', -13890],
  ['2026-09-15', 'Internet bill', 'utilities', -8900],
  ['2026-09-16', 'Petrol', 'transport', -5340],
  ['2026-09-17', 'Takeaway sushi', 'dining', -4290],
  ['2026-09-18', 'Music lessons — Mia', 'kids', -8000],
  ['2026-09-19', 'Weekly shop — GreenMart', 'groceries', -12680],
  ['2026-09-21', 'Freelance design — Ben', 'freelance', 48000],
  ['2026-09-22', 'Streaming bundle', 'subscriptions', -3490],
  ['2026-09-23', 'New shoes — Leo', 'clothing', -5900],
  ['2026-09-24', 'Weekly shop — GreenMart', 'groceries', -14410],
  ['2026-09-25', 'Phone plan (2 lines)', 'utilities', -7200],
  ['2026-09-26', 'Vet check — Biscuit', 'pets', -4750],
  ['2026-09-27', 'Takeaway pizza', 'dining', -3720],
  ['2026-09-28', 'School supplies', 'kids', -6940],
  ['2026-09-29', 'Weekly shop — GreenMart', 'groceries', -12260],
  ['2026-09-30', 'Birthday gift — Mia’s friend', 'other', -2950],
];

const OCTOBER_ROWS = [
  ['2026-10-01', 'October salary — Ana', 'salary', 290000],
  ['2026-10-01', 'October salary — Ben', 'salary', 190000],
  ['2026-10-01', 'Rent', 'housing', -145000],
  ['2026-10-02', 'Weekly shop — GreenMart', 'groceries', -13910],
  ['2026-10-03', 'Electricity bill', 'utilities', -13120],
  ['2026-10-05', 'Bus passes (2)', 'transport', -9800],
  ['2026-10-06', 'Dentist — Ana', 'health', -7100],
  ['2026-10-07', 'Weekly shop — GreenMart', 'groceries', -12770],
  ['2026-10-08', 'Takeaway pizza', 'dining', -3810],
  ['2026-10-09', 'Water bill', 'utilities', -6940],
  ['2026-10-11', 'School supplies', 'kids', -7350],
  ['2026-10-12', 'Weekly shop — GreenMart', 'groceries', -14180],
  ['2026-10-13', 'Cinema + popcorn', 'entertainment', -4150],
  ['2026-10-14', 'Internet bill', 'utilities', -8900],
  ['2026-10-15', 'Petrol', 'transport', -5270],
  ['2026-10-16', 'Weekly shop — GreenMart', 'groceries', -13240],
  ['2026-10-18', 'New shoes — Leo', 'clothing', -6600],
  ['2026-10-19', 'Takeaway Thai', 'dining', -4120],
  ['2026-10-20', 'Music lessons — Mia', 'kids', -8000],
  ['2026-10-21', 'Freelance design — Ben', 'freelance', 48000],
  ['2026-10-22', 'Weekly shop — GreenMart', 'groceries', -12950],
  ['2026-10-23', 'Streaming bundle', 'subscriptions', -3490],
  ['2026-10-24', 'Vet check — Biscuit', 'pets', -4600],
  ['2026-10-25', 'Phone plan (2 lines)', 'utilities', -7200],
  ['2026-10-26', 'Weekly shop — GreenMart', 'groceries', -12180],
  ['2026-10-27', 'Halloween costumes — kids', 'clothing', -5400],
  ['2026-10-28', 'Petrol', 'transport', -5120],
  ['2026-10-30', 'Birthday gift — Mia’s friend', 'other', -2800],
];

const NOVEMBER_ROWS = [
  ['2026-11-01', 'November salary — Ana', 'salary', 290000],
  ['2026-11-01', 'November salary — Ben', 'salary', 190000],
  ['2026-11-01', 'Rent', 'housing', -145000],
  ['2026-11-02', 'Weekly shop — GreenMart', 'groceries', -15040],
  ['2026-11-03', 'Electricity bill', 'utilities', -13520],
  ['2026-11-03', 'Bus passes (2)', 'transport', -9800],
  ['2026-11-04', 'School lunch money', 'kids', -6000],
  ['2026-11-05', 'Takeaway burgers', 'dining', -3010],
  ['2026-11-06', 'Weekly shop — GreenMart', 'groceries', -12380],
  ['2026-11-07', 'Kids haircuts (2)', 'other', -3400],
  ['2026-11-08', 'Water bill', 'utilities', -6920],
  ['2026-11-09', 'Petrol', 'transport', -5680],
  ['2026-11-10', 'Freelance illustration — Ben', 'freelance', 72000],
  ['2026-11-11', 'Weekly shop — GreenMart', 'groceries', -13760],
  ['2026-11-12', 'Streaming bundle', 'subscriptions', -3490],
  ['2026-11-12', 'Pharmacy — cough syrup', 'health', -2050],
  ['2026-11-13', 'School trip — science museum', 'kids', -5200],
  ['2026-11-14', 'Pizza night', 'dining', -4190],
  ['2026-11-15', 'Internet bill', 'utilities', -8900],
  ['2026-11-16', 'Weekly shop — GreenMart', 'groceries', -13020],
  ['2026-11-17', 'Winter boots — Mia', 'clothing', -7450],
  ['2026-11-18', 'Dentist — Mia', 'health', -6950],
  ['2026-11-19', 'Pet food — Biscuit', 'pets', -3400],
  ['2026-11-20', 'Takeaway Thai', 'dining', -3610],
  ['2026-11-21', 'Weekly shop — GreenMart', 'groceries', -14510],
  ['2026-11-22', 'Cinema — adventure film', 'entertainment', -4620],
  ['2026-11-23', 'Petrol', 'transport', -5120],
  ['2026-11-24', 'Music lessons — Mia', 'kids', -8000],
  ['2026-11-25', 'Phone plan (2 lines)', 'utilities', -7200],
  ['2026-11-26', 'Lunch out — Ana', 'dining', -2690],
  ['2026-11-27', 'Birthday dinner — Grandma', 'dining', -6150],
  ['2026-11-28', 'Board games', 'entertainment', -2950],
];

export function seedTransactions() {
  const rows = [
    ...JUNE_ROWS, ...JULY_ROWS, ...AUGUST_ROWS,
    ...SEPTEMBER_ROWS, ...OCTOBER_ROWS, ...NOVEMBER_ROWS,
  ];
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
    { id: 'goal-holiday', name: 'Family seaside holiday', target: 240000, saved: 115000, monthly: 15000, note: 'A week by the sea next summer — train tickets and a cottage.' },
    { id: 'goal-washer', name: 'New washing machine', target: 85000, saved: 62000, monthly: 8000, note: 'The old one leaks. Replace before it floods the kitchen.' },
    { id: 'goal-bikes', name: 'Bikes for Leo and Mia', target: 64000, saved: 18000, monthly: 6000, note: 'Two bikes with helmets, for rides to school in spring.' },
  ];
}

// The debts the snowball planner works on. `balance` and `minPayment` are
// in cents; `apr` is a yearly percentage (24.99 means 24.99%).
export function seedDebts() {
  return [
    { id: 'debt-card', name: 'Everyday credit card', balance: 185000, apr: 24.99, minPayment: 4500, note: 'The card the household used for the summer — pay this one first in the snowball.' },
    { id: 'debt-car', name: 'Family car loan', balance: 840000, apr: 6.9, minPayment: 31000, note: 'Fixed monthly payment — the snowball rolls the extra onto it last.' },
    { id: 'debt-student', name: 'Ana’s student loan', balance: 520000, apr: 4.5, minPayment: 12000, note: 'Lowest rate of the three — last in the payoff order.' },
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

// Which bills the household already marked paid, per month. June through
// October are fully paid; November is nearly done — the bills due after
// the 15th are still open.
export function seedBillsPaid() {
  const paid = {};
  for (const m of ['2026-06', '2026-07', '2026-08', '2026-09', '2026-10']) {
    paid[m] = {
      'bill-rent': true, 'bill-electricity': true, 'bill-water': true,
      'bill-gym': true, 'bill-streaming': true, 'bill-internet': true,
      'bill-insurance': true, 'bill-music': true, 'bill-phone': true,
    };
  }
  paid['2026-11'] = {
    'bill-rent': true, 'bill-electricity': true, 'bill-water': true,
    'bill-gym': true, 'bill-streaming': true, 'bill-internet': true,
  };
  return paid;
}

export const MONTHS = ['2026-06', '2026-07', '2026-08', '2026-09', '2026-10', '2026-11'];
export const CURRENT_MONTH = '2026-11';
