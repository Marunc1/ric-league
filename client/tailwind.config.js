/** @type {import('tailwindcss').Config} */
/*
  Colors and the spacing steps below read CSS variables from src/theme.css.
  Rebrand there — do not hardcode a second palette in this file.
*/
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ric: {
          gold: 'rgb(var(--gold-rgb) / <alpha-value>)',
          darkGold: 'rgb(var(--gold-deep-rgb) / <alpha-value>)',
          blue: 'rgb(var(--cyan-rgb) / <alpha-value>)',
          darkBlue: 'rgb(var(--cyan-deep-rgb) / <alpha-value>)',
          bg: 'rgb(var(--bg-rgb) / <alpha-value>)',
          card: 'rgb(var(--surface-rgb) / <alpha-value>)',
          border: 'rgb(var(--border-rgb) / <alpha-value>)',
          accent: 'rgb(var(--accent-rgb) / <alpha-value>)',
          muted: 'rgb(var(--muted-rgb) / <alpha-value>)',
          win: 'rgb(var(--win-rgb) / <alpha-value>)',
          loss: 'rgb(var(--loss-rgb) / <alpha-value>)',
          live: 'rgb(var(--live-rgb) / <alpha-value>)',
        },
      },
      fontFamily: {
        display: 'var(--font-display)',
        body: 'var(--font-body)',
      },
      spacing: {
        1: 'var(--space-1)',
        2: 'var(--space-2)',
        3: 'var(--space-3)',
        4: 'var(--space-4)',
        5: 'var(--space-5)',
        6: 'var(--space-6)',
        8: 'var(--space-8)',
        10: 'var(--space-10)',
        12: 'var(--space-12)',
        16: 'var(--space-16)',
      },
      maxWidth: {
        '7xl': 'var(--content-max)',
      },
    },
  },
  plugins: [],
};
