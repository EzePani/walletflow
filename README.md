# WalletFlow

Personal finance app to track income, expenses, and card balances.

## Features

- **Dashboard** — monthly summary of income, expenses and savings, category breakdown, and 6-month bar chart
- **Cards** — manage debit and credit cards with automatic balance updates
- **Transactions** — log income and expenses with category, date, and card; filter by type, category, card, or month

## Tech

Vanilla JS (ES Modules), HTML, CSS — no frameworks, no build tools. Data persists via `localStorage`.

## Project Structure

```
├── index.html
├── styles/
│   ├── main.css          # variables, layout, sidebar, buttons
│   ├── components.css    # modal, forms
│   └── views.css         # dashboard, cards, transactions
└── src/
    ├── main.js           # entry point, nav, modals
    ├── state.js          # global state, persistence
    ├── utils.js          # helpers (format, escaping, modal)
    └── features/
        ├── cards/
        ├── transactions/
        └── dashboard/
```

## Running locally

Requires a local server (ES modules don't work over `file://`):

```bash
npx serve .
```

Then open `http://localhost:3000`.
