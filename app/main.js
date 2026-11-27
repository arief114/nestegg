// NestEgg boot + hash router. One job: load the store, pick the view for the
// current hash route, and re-render when the route or the data changes.

import { loadState } from './store.js';
import { monthLabel } from './format.js';
import {
  renderBudgets, renderDashboard, renderGoals, renderInsights, renderTransactions,
} from './views.js';

const state = loadState();

const ROUTES = {
  '': renderDashboard,
  transactions: renderTransactions,
  budgets: renderBudgets,
  goals: renderGoals,
  insights: renderInsights,
};

function currentRoute() {
  const hash = location.hash.replace(/^#\/?/, '');
  return hash.split('/')[0];
}

function render() {
  const route = currentRoute();
  const view = ROUTES[route] || renderDashboard;
  document.querySelectorAll('.main-nav a').forEach((link) => {
    link.classList.toggle('active', link.dataset.route === route);
  });
  document.getElementById('household-chip').textContent =
    'The Miller household · ' + monthLabel(state.month);
  view(state, render);
  window.scrollTo(0, 0);
}

window.addEventListener('hashchange', render);
render();
