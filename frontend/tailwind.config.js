/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        cream: '#F7F1EB',
        navy: '#1E232D',
        orange: {
          DEFAULT: '#D99335',
          50: '#FDF7EE',
          100: '#FAECD8',
          200: '#F4D5AE',
          300: '#EEBE82',
          400: '#E9A64D',
          500: '#D99335',
          600: '#C4822A',
          700: '#A0671F',
          light: '#E9A64D',
          dark: '#C4822A',
        },
        'orange-light': '#E9A64D',
        'orange-dark': '#C4822A',
        'text-primary': '#20242C',
        'text-secondary': '#77747A',
        'brand-border': '#E9E1D9',
        success: '#269B72',
        warning: '#E5A13A',
        error: '#D9534F',
      },
      fontFamily: {
        sans: ['Inter', 'Plus Jakarta Sans', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 2px 12px rgba(30, 35, 45, 0.05)',
        card: '0 4px 24px rgba(30, 35, 45, 0.06)',
        'card-hover': '0 10px 32px rgba(30, 35, 45, 0.10)',
        orange: '0 4px 18px rgba(217, 147, 53, 0.25)',
      },
      borderRadius: {
        xl: '0.875rem',
        '2xl': '1.25rem',
        '3xl': '1.75rem',
      },
    },
  },
  plugins: [],
}
