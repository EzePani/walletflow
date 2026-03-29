import { loadState } from './state.js';
import { closeModal } from './utils.js';
import { initCardForm, renderCards, updateCardSelects } from './features/cards/cards.js';
import { initTransactionForm, renderTransactions } from './features/transactions/transactions.js';
import { initDashboard, renderDashboard } from './features/dashboard/dashboard.js';

function initNav() {
  document.querySelectorAll('.nav-item').forEach(btn => {
    btn.addEventListener('click', () => {
      const view = btn.dataset.view;
      document.querySelectorAll('.nav-item').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
      document.getElementById(`view-${view}`).classList.add('active');
      if (view === 'dashboard') renderDashboard();
      if (view === 'cards') renderCards();
      if (view === 'transactions') renderTransactions();
    });
  });
}

function initModals() {
  document.querySelectorAll('[data-modal]').forEach(el => {
    el.addEventListener('click', () => closeModal(el.dataset.modal));
  });
  document.querySelectorAll('.modal-overlay').forEach(overlay => {
    overlay.addEventListener('click', e => {
      if (e.target === overlay) closeModal(overlay.id);
    });
  });
}

loadState();
initNav();
initModals();
initCardForm();
initTransactionForm();
initDashboard();

renderDashboard();
renderCards();
updateCardSelects();
