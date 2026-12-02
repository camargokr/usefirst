/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(0.5rem)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        highlight: {
          '0%, 100%': { backgroundColor: 'rgb(255 255 255 / 0)' },
          '20%, 75%': { backgroundColor: 'rgb(254 243 199 / 0.9)' },
        },
      },
      animation: {
        'fade-up': 'fade-up 300ms ease-out both',
        highlight: 'highlight 1.2s ease-out both',
      },
    },
  },
  plugins: [],
};
