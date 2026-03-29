import { state, saveState, uid } from '../../state.js';
import { escHtml, formatCurrency, formatDate, openModal, closeModal } from '../../utils.js';
import { renderCards, updateCardSelects } from '../cards/cards.js';
import { renderDashboard } from '../dashboard/dashboard.js';

export function initTransactionForm() {
  document.getElementById('open-add-expense').addEventListener('click', () => {
    openTransactionModal('expense');
  });

  document.getElementById('open-add-income').addEventListener('click', () => {
    openTransactionModal('income');
  });

  document.getElementById('form-transaction').addEventListener('submit', e => {
    e.preventDefault();

    const type        = document.getElementById('transaction-type').value;
    const description = document.getElementById('tx-description').value.trim();
    const amount      = parseFloat(document.getElementById('tx-amount').value);
    const date        = document.getElementById('tx-date').value;
    const category    = type === 'expense' ? document.getElementById('tx-category').value : 'Income';
    const cardId      = document.getElementById('tx-card').value;

    if (!cardId) { alert('Please select a card.'); return; }

    const card = state.cards.find(c => c.id === cardId);
    if (!card) return;

    if (card.type === 'debit') {
      card.balance += type === 'income' ? amount : -amount;
    } else {
      card.balance += type === 'expense' ? amount : -amount;
    }

    state.transactions.push({ id: uid(), type, description, amount, date, category, cardId });
    saveState();
    closeModal('modal-transaction');
    document.getElementById('form-transaction').reset();
    renderTransactions();
    renderCards();
    if (document.querySelector('.view.active').id === 'view-dashboard') renderDashboard();
  });

  ['filter-type', 'filter-category', 'filter-card', 'filter-month'].forEach(id => {
    document.getElementById(id).addEventListener('change', renderTransactions);
  });
}

export function openTransactionModal(type) {
  if (state.cards.length === 0) {
    alert('Add a card first before recording transactions.');
    return;
  }
  document.getElementById('transaction-type').value = type;
  document.getElementById('transaction-modal-title').textContent =
    type === 'expense' ? 'Add Expense' : 'Add Income';
  document.getElementById('tx-submit-btn').textContent =
    type === 'expense' ? 'Add Expense' : 'Add Income';
  document.getElementById('category-group').style.display =
    type === 'expense' ? 'block' : 'none';
  document.getElementById('tx-category').required = type === 'expense';

  document.getElementById('tx-date').value = new Date().toISOString().slice(0, 10);

  openModal('modal-transaction');
}

export function renderTransactions() {
  const list   = document.getElementById('transaction-list');
  const fType  = document.getElementById('filter-type').value;
  const fCat   = document.getElementById('filter-category').value;
  const fCard  = document.getElementById('filter-card').value;
  const fMonth = document.getElementById('filter-month').value;

  let txs = [...state.transactions].sort((a, b) => b.date.localeCompare(a.date));

  if (fType)  txs = txs.filter(t => t.type === fType);
  if (fCat)   txs = txs.filter(t => t.category === fCat);
  if (fCard)  txs = txs.filter(t => t.cardId === fCard);
  if (fMonth) txs = txs.filter(t => t.date.startsWith(fMonth));

  list.innerHTML = '';

  if (txs.length === 0) {
    list.innerHTML = '<div class="empty-state">No transactions match your filters.</div>';
    return;
  }

  txs.forEach(tx => {
    const card = state.cards.find(c => c.id === tx.cardId);
    const cardName = card ? card.name : 'Deleted card';
    const sign = tx.type === 'income' ? '+' : '-';

    const row = document.createElement('div');
    row.className = 'tx-row';
    row.innerHTML = `
      <span class="tx-type-dot ${tx.type}"></span>
      <div class="tx-info">
        <div class="tx-desc">${escHtml(tx.description)}</div>
        <div class="tx-meta">${formatDate(tx.date)} · ${escHtml(cardName)}</div>
      </div>
      <span class="tx-category-pill">${escHtml(tx.category)}</span>
      <span class="tx-amount ${tx.type}">${sign}${formatCurrency(tx.amount)}</span>
      <button class="tx-delete" data-id="${tx.id}" title="Delete">✕</button>
    `;
    list.appendChild(row);
  });

  list.querySelectorAll('.tx-delete').forEach(btn => {
    btn.addEventListener('click', () => {
      const tx = state.transactions.find(t => t.id === btn.dataset.id);
      if (!tx) return;
      if (!confirm('Delete this transaction? The card balance will be reversed.')) return;

      const card = state.cards.find(c => c.id === tx.cardId);
      if (card) {
        if (card.type === 'debit') {
          card.balance += tx.type === 'income' ? -tx.amount : tx.amount;
        } else {
          card.balance += tx.type === 'expense' ? -tx.amount : tx.amount;
        }
      }

      state.transactions = state.transactions.filter(t => t.id !== btn.dataset.id);
      saveState();
      renderTransactions();
      renderCards();
    });
  });

  // Populate category filter
  const catSel = document.getElementById('filter-category');
  const current = catSel.value;
  catSel.innerHTML = '<option value="">All Categories</option>';
  const cats = [...new Set(state.transactions.map(t => t.category))].sort();
  cats.forEach(c => {
    const opt = document.createElement('option');
    opt.value = c;
    opt.textContent = c;
    catSel.appendChild(opt);
  });
  catSel.value = current;
}
