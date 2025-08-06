// tailwind.config.js
/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class', // Make sure this is set to 'class'
  content: [
    "./index.html",
    "./src/**/*.{vue,js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Dark Theme Palette
        'dark-bg-from': '#1A202C',
        'dark-bg-to': '#2D3748',
        'dark-surface': '#2D3748',
        'dark-input-bg': '#4A5568',
        'dark-text-primary': '#E2E8F0',
        'dark-text-secondary': '#A0AEC0',
        'gray-850': '#1A202C', // Custom darker gray for cards in dark mode

        // Light Theme Palette
        'light-bg-from': '#F0F4F8',
        'light-bg-to': '#E2E8F0',
        'light-surface': '#FFFFFF',
        'light-input-bg': '#F7FAFC',
        'light-text-primary': '#2D3748',
        'light-text-secondary': '#4A5568',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: 0, transform: 'translateY(10px)' },
          '100%': { opacity: 1, transform: 'translateY(0)' },
        },
        slideInLeft: {
          '0%': { opacity: 0, transform: 'translateX(-20px)' },
          '100%': { opacity: 1, transform: 'translateX(0)' },
        },
        slideInRight: {
          '0%': { opacity: 0, transform: 'translateX(20px)' },
          '100%': { opacity: 1, transform: 'translateX(0)' },
        },
        popIn: {
          '0%': { opacity: 0, transform: 'scale(0.8)' },
          '100%': { opacity: 1, transform: 'scale(1)' },
        },
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-out forwards',
        'fade-in-delay-100': 'fadeIn 0.5s ease-out 0.1s forwards',
        'slide-in-left': 'slideInLeft 0.5s ease-out forwards',
        'slide-in-right': 'slideInRight 0.5s ease-out forwards',
        'pop-in': 'popIn 0.3s ease-out forwards',
      },
    },
  },
  plugins: [],
}