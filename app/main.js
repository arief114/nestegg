// NestEgg v2 boot + hash router. One job: load the store, pick the page for
// the current hash route, and re-render when the route or the data changes.
//
// The dashboard loads with the first page. The other pages are fetched with
// a literal import() when first visited, so the first load stays small.

import { loadState } from './store.js';
import { monthLabel } from './format.js';
import { initTheme } from './theme.js';
import { renderDashboard } from './dashboard.js';

const state = loadState();
initTheme();

const PAGES = {
  '': () => Promise.resolve(renderDashboard),
  transactions: () => import('./transactions.js').then((m) => m.renderTransactions),
  budgets: () => import('./budgets.js').then((m) => m.renderBudgets),
  bills: () => import('./bills.js').then((m) => m.renderBills),
  goals: () => import('./goals.js').then((m) => m.renderGoals),
  insights: () => import('./insights.js').then((m) => m.renderInsights),
};

function currentRoute() {
  const hash = location.hash.replace(/^#\/?/, '');
  return hash.split('/')[0];
}

function render() {
  const route = currentRoute();
  const load = PAGES[route] || PAGES[''];
  document.querySelectorAll('.main-nav a').forEach((link) => {
    link.classList.toggle('active', link.dataset.route === route);
  });
  document.getElementById('household-chip').textContent =
    'The Miller household · ' + monthLabel(state.month);
  load().then((view) => {
    view(state, render);
    window.scrollTo(0, 0);
  });
}

window.addEventListener('hashchange', render);
render();
