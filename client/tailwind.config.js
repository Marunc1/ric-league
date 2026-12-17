/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ric: {
          gold: '#C89B3C',
          darkGold: '#A0762A',
          blue: '#0A97B0',
          darkBlue: '#0A323C',
          bg: '#010A13',
          card: '#0A1428',
          border: '#1E282D',
          accent: '#5B2A82',
        }
      },
      fontFamily: {
        display: ['Inter', '"Segoe UI"', 'system-ui', 'sans-serif'],
      }
    }
  },
  plugins: []
};
