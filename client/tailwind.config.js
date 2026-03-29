/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: {
          DEFAULT: '#0f1117',
          2: '#1a1d27',
          3: '#22263a',
        },
        border: '#2e3248',
        accent: {
          DEFAULT: '#6366f1',
          hover: '#818cf8',
        },
        income: '#10b981',
        expense: '#ef4444',
        savings: '#f59e0b',
      },
    },
  },
  plugins: [],
}

