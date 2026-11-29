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
  to save, savings rate, a spending-pace chart against the budget, a donut
  of spending by category, the envelopes, the runway, bills still to pay,
  savings goals, and recent transactions.
- **Transactions** (`#/transactions`) — every transaction for the month, with
  search and category filters, a working add / edit / delete form, and CSV
  export and import.
- **Budgets** (`#/budgets`) — a monthly budget per category, editable in
  place, with progress bars, over-budget warnings, and last month's spending
  beside each card.
- **Envelopes** (`#/envelopes`) — zero-based envelope budgeting: income is
  assigned to an envelope, spending comes out of its envelope, and what is
  left rolls over. A Sankey diagram shows income flowing into envelopes
  and out into spending and savings, and money can be moved between
  envelopes when plans change.
- **Bills** (`#/bills`) — the recurring payments: usual amount, due day, and
  a mark-paid toggle per month, with overdue and due-soon warnings and a
  still-to-pay total.
- **Calendar** (`#/calendar`) — a cashflow calendar: each day shows what came
  in and what went out, bills due are marked, and clicking a day lists that
  day's transactions and bills.
- **Goals** (`#/goals`) — savings goals with progress, a monthly amount per
  goal, and a projected finish month — plus the emergency fund, tracked on
  its own as three months of needs.
- **Debt** (`#/debt`) — a debt snowball planner: every debt, a payoff order
  (snowball or avalanche), an extra-payment simulator, and the month the
  household is debt-free, with the interest along the way.
- **Runway** (`#/runway`) — how long the cash on hand lasts at the
  household's recent burn rate, with a 12-month forecast and a trim slider
  that shows what cutting back buys.
- **Insights** (`#/insights`) — income vs spending across six months, the
  biggest movers against last month, the savings-rate trend, a 50/30/20
  needs–wants–savings check, and plain-language tips computed from the
  household's own numbers.
- **Dark mode** — a header toggle, remembered in the browser.

A month picker switches between June and November 2026. The demo household
(the Millers) ships with six months of realistic seed data — 164
transactions, 9 bills, 3 goals, 3 debts; a "Reset demo data" button on the
Dashboard restores it. Other pages load on first visit, so the first load
stays small.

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
- `app/envelopes.js` — envelope budget page, incl. the Sankey diagram
- `app/bills.js` — recurring bills page
- `app/calendar.js` — cashflow calendar page
- `app/goals.js` — savings goals page, incl. the emergency fund
- `app/debt.js` — debt snowball planner page
- `app/runway.js` — runway forecast page
- `app/insights.js` — insights page: trends, movers, 50/30/20
- `app/store.js` — state, localStorage persistence, summaries, envelopes, debt, runway
- `app/data.js` — categories, six months of seed transactions, bills, goals, debts
- `app/charts.js` — hand-drawn SVG donut, pace-line, bar, runway and Sankey charts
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
