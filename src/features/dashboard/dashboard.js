import { state } from '../../state.js';
import { formatCurrency, escHtml, formatDate } from '../../utils.js';

export function initDashboard() {
  const label = document.getElementById('current-month-label');

  function updateLabel() {
    const [year, month] = state.dashboardMonth.split('-').map(Number);
    label.textContent = new Date(year, month - 1, 1)
      .toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  }

  document.getElementById('prev-month').addEventListener('click', () => {
    const [y, m] = state.dashboardMonth.split('-').map(Number);
    const d = new Date(y, m - 2, 1);
    state.dashboardMonth = d.toISOString().slice(0, 7);
    updateLabel();
    renderDashboard();
  });

  document.getElementById('next-month').addEventListener('click', () => {
    const [y, m] = state.dashboardMonth.split('-').map(Number);
    const d = new Date(y, m, 1);
    state.dashboardMonth = d.toISOString().slice(0, 7);
    updateLabel();
    renderDashboard();
  });

  updateLabel();
}

export function renderDashboard() {
  const monthTxs = state.transactions.filter(t => t.date.startsWith(state.dashboardMonth));

  const income   = monthTxs.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const expenses = monthTxs.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
  const savings  = income - expenses;

  document.getElementById('dash-income').textContent   = formatCurrency(income);
  document.getElementById('dash-expenses').textContent = formatCurrency(expenses);
  document.getElementById('dash-savings').textContent  = formatCurrency(savings);
  document.getElementById('dash-savings').style.color  =
    savings >= 0 ? 'var(--savings)' : 'var(--expense)';

  renderCategoryBreakdown(monthTxs, expenses);
  renderRecentTransactions(monthTxs);
  renderMonthlyBars();
}

function renderCategoryBreakdown(txs, total) {
  const el = document.getElementById('category-breakdown');
  const expenses = txs.filter(t => t.type === 'expense');
  const byCategory = {};
  expenses.forEach(t => {
    byCategory[t.category] = (byCategory[t.category] || 0) + t.amount;
  });

  const sorted = Object.entries(byCategory).sort((a, b) => b[1] - a[1]);
  el.innerHTML = '';

  if (sorted.length === 0) {
    el.innerHTML = '<div class="empty-state" style="padding:12px">No expenses this month.</div>';
    return;
  }

  sorted.forEach(([cat, amount]) => {
    const pct = total > 0 ? (amount / total) * 100 : 0;
    const row = document.createElement('div');
    row.className = 'category-row';
    row.innerHTML = `
      <div class="category-row-info">
        <span>${escHtml(cat)}</span>
        <span>${formatCurrency(amount)}</span>
      </div>
      <div class="category-bar-track">
        <div class="category-bar-fill" style="width:${pct.toFixed(1)}%"></div>
      </div>
    `;
    el.appendChild(row);
  });
}

function renderRecentTransactions(txs) {
  const el = document.getElementById('recent-transactions');
  const recent = [...txs].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 6);
  el.innerHTML = '';

  if (recent.length === 0) {
    el.innerHTML = '<div class="empty-state" style="padding:12px">No transactions this month.</div>';
    return;
  }

  recent.forEach(tx => {
    const sign = tx.type === 'income' ? '+' : '-';
    const row = document.createElement('div');
    row.className = 'tx-mini';
    row.innerHTML = `
      <div class="tx-mini-left">
        <span class="tx-mini-desc">${escHtml(tx.description)}</span>
        <span class="tx-mini-meta">${formatDate(tx.date)} · ${escHtml(tx.category)}</span>
      </div>
      <span class="tx-mini-amount ${tx.type}">${sign}${formatCurrency(tx.amount)}</span>
    `;
    el.appendChild(row);
  });
}

function renderMonthlyBars() {
  const el = document.getElementById('monthly-bars');
  el.innerHTML = '';

  const months = [];
  const [cy, cm] = state.dashboardMonth.split('-').map(Number);
  for (let i = 5; i >= 0; i--) {
    const d = new Date(cy, cm - 1 - i, 1);
    months.push(d.toISOString().slice(0, 7));
  }

  const data = months.map(m => {
    const txs = state.transactions.filter(t => t.date.startsWith(m));
    return {
      month: m,
      income:   txs.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0),
      expenses: txs.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0),
    };
  });

  const maxVal = Math.max(...data.map(d => Math.max(d.income, d.expenses)), 1);
  const maxHeight = 110;

  data.forEach(d => {
    const [y, mo] = d.month.split('-').map(Number);
    const label = new Date(y, mo - 1, 1).toLocaleDateString('en-US', { month: 'short' });
    const iH = Math.round((d.income   / maxVal) * maxHeight);
    const eH = Math.round((d.expenses / maxVal) * maxHeight);
    const isCurrent = d.month === state.dashboardMonth;

    const group = document.createElement('div');
    group.className = 'month-bar-group';
    group.innerHTML = `
      <div class="bar-pair">
        <div class="bar income-bar"  title="Income: ${formatCurrency(d.income)}"
             style="height:${iH}px; opacity:${isCurrent ? 1 : 0.5}"></div>
        <div class="bar expense-bar" title="Expenses: ${formatCurrency(d.expenses)}"
             style="height:${eH}px; opacity:${isCurrent ? 1 : 0.5}"></div>
      </div>
      <span class="bar-label" style="font-weight:${isCurrent ? 700 : 400}">${label}</span>
    `;
    el.appendChild(group);
  });
}
