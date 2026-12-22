/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        espresso: '#120E0C',
        amber: '#C88A3E',
        parchment: '#F5EFE6',
        terracotta: '#C97A63',
      },
      fontFamily: {
        display: ['Cormorant Garamond', 'Georgia', 'serif'],
        body: ['Plus Jakarta Sans', 'Arial', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
