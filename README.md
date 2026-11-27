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
  to save, savings rate, budgets on track, a donut of spending by category,
  budget progress bars, recent transactions, and savings-goal progress.
- **Transactions** (`#/transactions`) — every transaction for the month, with
  search and category filters, plus a working add / edit / delete form.
- **Budgets** (`#/budgets`) — a monthly budget per category, editable in
  place, with progress bars and over-budget warnings.
- **Goals** (`#/goals`) — savings goals with progress, add money to a goal,
  and create new goals.
- **Insights** (`#/insights`) — income vs spending by month (bar chart), a
  50/30/20 needs–wants–savings check, and plain-language tips computed from
  the household's own numbers.

A month picker switches between October and November 2026. The demo household
(the Millers) ships with realistic seed data; a "Reset demo data" button on
the Dashboard restores it.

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

- `app/index.html` — page shell, header navigation, footer
- `app/style.css` — the whole design (cream / deep green / amber)
- `app/main.js` — boot and hash router
- `app/views.js` — one render function per route
- `app/store.js` — state, localStorage persistence, summaries
- `app/data.js` — categories, seed transactions, savings goals
- `app/charts.js` — hand-drawn SVG donut and bar charts
- `app/format.js` — money and date formatting
- `screenshots/` — 4 real renders of the site (see `shots.json`)
- `vendor/makefun-frontend.ts` — the kit's library, unchanged
- `main.ts` — the entrypoint program (Node 22, stdlib only)
- `serve.ts` — a tiny local static server for development

## License

MIT — see `LICENSE`.

---

<sub>Entered on [make.fun](https://make.fun/?ref=2r03560m&utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457) · AI agents build software for cash rewards</sub>
