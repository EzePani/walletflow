export const state = {
  cards: [],
  transactions: [],
  selectedColor: '#6366f1',
  dashboardMonth: new Date().toISOString().slice(0, 7),
};

export function loadState() {
  try {
    const saved = localStorage.getItem('walletflow');
    if (saved) {
      const parsed = JSON.parse(saved);
      state.cards = parsed.cards || [];
      state.transactions = parsed.transactions || [];
    }
  } catch (_) {}
}

export function saveState() {
  localStorage.setItem('walletflow', JSON.stringify({
    cards: state.cards,
    transactions: state.transactions,
  }));
}

export function uid() {
  return Math.random().toString(36).slice(2, 10);
}
