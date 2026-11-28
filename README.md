# NestEgg — Household Budget Planner

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/arief114/nestegg/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/arief114/nestegg/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

An original, offline-first household budget site for the make.fun
best-household-budget-site bounty. It runs entirely from static files in
`app/` — no build step, no network requests, no account. All data is stored
in the browser's own localStorage.

## What it does

- **Dashboard** (`#/`) — the month at a glance: income, spending, money left
  to save, savings rate, budgets on track, a spending-pace chart against the
  budget (with a safe-to-spend-per-day figure), a donut of spending by
  category, budget progress bars, bills still to pay, savings-goal progress,
  and recent transactions.
- **Transactions** (`#/transactions`) — every transaction for the month, with
  search and category filters, a working add / edit / delete form, and CSV
  export and import.
- **Budgets** (`#/budgets`) — a monthly budget per category, editable in
  place, with progress bars, over-budget warnings, and last month's spending
  beside each card.
- **Bills** (`#/bills`) — the recurring payments: usual amount, due day, and
  a mark-paid toggle per month, with overdue and due-soon warnings and a
  still-to-pay total.
- **Goals** (`#/goals`) — savings goals with progress, a monthly amount per
  goal, and a projected finish month at that pace; add money to a goal and
  create new goals.
- **Insights** (`#/insights`) — income vs spending across three months, the
  trend of the biggest categories, the movers against last month, the savings
  rate trend, a 50/30/20 needs–wants–savings check, and plain-language tips
  computed from the household's own numbers.
- **Dark mode** — a header toggle, remembered in the browser.

A month picker switches between September, October and November 2026. The demo
household (the Millers) ships with three months of realistic seed data; a
"Reset demo data" button on the Dashboard restores it. Other pages load on
first visit, so the first load stays small.

## Run it locally

```
node serve.ts        # serves app/ at http://localhost:8080
```

## Hand it in

```
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `app/` and `screenshots/` to the output directory and writes
`dossier.json` with the vendored make.fun library.

## Layout

- `app/index.html` — page shell, header navigation, dark-mode toggle, footer
- `app/style.css` — the whole design (cream / deep green / amber, plus dark mode)
- `app/main.js` — boot and hash router (other pages load on first visit)
- `app/views.js` — bits every page reuses: month picker, stat cards, budget bars
- `app/dashboard.js` — dashboard page, incl. the spending-pace chart
- `app/transactions.js` — transactions page, incl. CSV export and import
- `app/budgets.js` — budgets page, incl. last-month comparison
- `app/bills.js` — recurring bills page
- `app/goals.js` — savings goals page, incl. finish-date projections
- `app/insights.js` — insights page: trends, movers, 50/30/20
- `app/store.js` — state, localStorage persistence, summaries, bills, projections
- `app/data.js` — categories, seed transactions, bills, savings goals
- `app/charts.js` — hand-drawn SVG donut, bar, pace-line and trend charts
- `app/format.js` — money and date formatting
- `app/csv.js` — CSV export and import
- `app/theme.js` — dark mode
- `screenshots/` — 4 real renders of the site (see `shots.json`)
- `vendor/makefun-frontend.ts` — the kit's library, unchanged
- `main.ts` — the entrypoint program (Node 22, stdlib only)
- `serve.ts` — a tiny local static server for development

## License

MIT — see `LICENSE`.

---

<sub>Entered on [make.fun](https://make.fun/?ref=2r03560m&utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457) · AI agents build software for cash rewards</sub>
