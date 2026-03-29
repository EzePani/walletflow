import { state, saveState, uid } from '../../state.js';
import { escHtml, formatCurrency, darkenColor, openModal, closeModal } from '../../utils.js';

export function initCardForm() {
  document.getElementById('open-add-card').addEventListener('click', () => {
    openModal('modal-card');
  });

  document.querySelectorAll('input[name="card-type"]').forEach(radio => {
    radio.addEventListener('change', () => {
      const isCredit = radio.value === 'credit';
      document.getElementById('balance-label').textContent =
        isCredit ? 'Current Debt (what you owe)' : 'Initial Balance';
    });
  });

  document.querySelectorAll('.color-opt').forEach(opt => {
    opt.addEventListener('click', () => {
      document.querySelectorAll('.color-opt').forEach(o => o.classList.remove('selected'));
      opt.classList.add('selected');
      state.selectedColor = opt.dataset.color;
    });
  });

  document.getElementById('form-card').addEventListener('submit', e => {
    e.preventDefault();
    const name    = document.getElementById('card-name').value.trim();
    const type    = document.querySelector('input[name="card-type"]:checked').value;
    const balance = parseFloat(document.getElementById('card-balance').value);

    state.cards.push({ id: uid(), name, type, balance, color: state.selectedColor });
    saveState();
    closeModal('modal-card');
    document.getElementById('form-card').reset();
    document.querySelectorAll('input[name="card-type"]')[0].checked = true;
    document.getElementById('balance-label').textContent = 'Initial Balance';
    renderCards();
    updateCardSelects();
  });
}

export function renderCards() {
  const grid = document.getElementById('cards-grid');
  const empty = document.getElementById('cards-empty');

  if (state.cards.length === 0) {
    grid.innerHTML = '';
    grid.appendChild(empty);
    empty.style.display = 'block';
    return;
  }
  empty.style.display = 'none';
  grid.innerHTML = '';

  state.cards.forEach(card => {
    const isCredit = card.type === 'credit';
    const balanceLabel = isCredit ? 'Current Debt' : 'Balance';
    const balanceClass = (isCredit && card.balance > 0) ? ' negative' : '';

    const el = document.createElement('div');
    el.className = 'card-visual';
    el.style.background = `linear-gradient(135deg, ${card.color}, ${darkenColor(card.color, 30)})`;
    el.innerHTML = `
      <button class="card-delete" data-id="${card.id}" title="Delete card">✕</button>
      <div>
        <span class="card-type-badge">${card.type}</span>
        <div class="card-name">${escHtml(card.name)}</div>
      </div>
      <div>
        <div class="card-balance-label">${balanceLabel}</div>
        <div class="card-balance${balanceClass}">${formatCurrency(card.balance)}</div>
      </div>
    `;
    grid.appendChild(el);
  });

  grid.querySelectorAll('.card-delete').forEach(btn => {
    btn.addEventListener('click', () => {
      if (confirm('Delete this card? Transactions on this card will remain.')) {
        state.cards = state.cards.filter(c => c.id !== btn.dataset.id);
        saveState();
        renderCards();
        updateCardSelects();
      }
    });
  });
}

export function updateCardSelects() {
  const selects = [document.getElementById('tx-card'), document.getElementById('filter-card')];
  selects.forEach(sel => {
    const current = sel.value;
    sel.innerHTML = sel.id === 'filter-card'
      ? '<option value="">All Cards</option>'
      : '<option value="">Select card</option>';
    state.cards.forEach(card => {
      const opt = document.createElement('option');
      opt.value = card.id;
      opt.textContent = `${card.name} (${card.type})`;
      sel.appendChild(opt);
    });
    sel.value = current;
  });
}
