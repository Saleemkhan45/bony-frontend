/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['"Bricolage Grotesque"', '"Plus Jakarta Sans"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      colors: {
        ink: '#18214d',
        accent: '#695cfb',
        mist: '#f8f7ff',
        midnight: '#15172F',
        dusk: '#262A4D',
        haze: '#EEF0F7',
        violet: { DEFAULT: '#5B4BF5', deep: '#4A3AE8', soft: '#ECE9FF' },
        daylight: '#F5B43B',
      },
      keyframes: {
        fadeIn: {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
      },
      boxShadow: {
        hero: '0 42px 80px -44px rgba(24, 33, 77, 0.38)',
      },
    },
  },
  plugins: [],
};

