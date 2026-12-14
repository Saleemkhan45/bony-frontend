/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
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
        ink: '#0E1024',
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
        fadeOut: {
          '0%, 70%': { opacity: '1' },
          '100%': { opacity: '0' },
        },
        popIn: {
          from: { opacity: '0', transform: 'translate(var(--tw-translate-x), 6px) scale(0.96)' },
          to: { opacity: '1', transform: 'translate(var(--tw-translate-x), 0) scale(1)' },
        },
        floatUp: {
          '0%': { opacity: '0', transform: 'translateY(0) scale(0.6)' },
          '12%': { opacity: '1', transform: 'translateY(-24px) scale(1.1)' },
          '25%': { transform: 'translateY(-70px) translateX(10px) scale(1)' },
          '50%': { transform: 'translateY(-160px) translateX(-10px)' },
          '75%': { opacity: '1', transform: 'translateY(-250px) translateX(8px)' },
          '100%': { opacity: '0', transform: 'translateY(-330px) translateX(0)' },
        },
        dropIn: {
          from: { opacity: '0', transform: 'translateY(-16px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        spinIn: {
          from: { opacity: '0', transform: 'rotate(-90deg) scale(0.6)' },
          to: { opacity: '1', transform: 'rotate(0) scale(1)' },
        },
        riseIn: {
          from: { opacity: '0', transform: 'translateY(18px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
      },
      boxShadow: {
        hero: '0 42px 80px -44px rgba(24, 33, 77, 0.38)',
      },
    },
  },
  plugins: [],
};

