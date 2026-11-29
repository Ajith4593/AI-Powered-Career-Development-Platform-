/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        cream: '#F7F1EB',
        navy: '#1E232D',
        orange: '#D99335',
        'orange-light': '#E8A84C',
        'orange-dark': '#C4822A',
        'text-primary': '#20242C',
        'text-secondary': '#77747A',
        success: '#269B72',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 4px 24px rgba(30,35,45,0.08)',
        'card-hover': '0 8px 40px rgba(30,35,45,0.14)',
        orange: '0 4px 20px rgba(217,147,53,0.3)',
      },
      borderRadius: {
        xl: '1rem',
        '2xl': '1.5rem',
        '3xl': '2rem',
      },
      animation: {
        float: 'float 6s ease-in-out infinite',
        'pulse-slow': 'pulse 3s ease-in-out infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-20px)' },
        },
      },
    },
  },
  plugins: [],
}
