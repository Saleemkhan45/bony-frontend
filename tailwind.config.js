/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Manrope', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['Sora', 'Manrope', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        cine: ['"Instrument Serif"', 'ui-serif', 'Georgia', 'serif'],
      },
      colors: {
        ink: '#18214d',
        accent: '#695cfb',
        mist: '#f8f7ff',
        ink: '#04050D',
        void: '#03040B',
        midnight: '#080B1A',
        dusk: '#151B36',
        haze: '#EEF1F8',
        violet: { DEFAULT: '#4F6BFF', deep: '#3B55E6', soft: '#E6EBFF' },
        electric: '#4F6BFF',
        aurora: '#8B5CF6',
        daylight: '#2EE6F0',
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

