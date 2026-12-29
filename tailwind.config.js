/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Noto Sans Thai"', 'system-ui', 'sans-serif'],
      },
      colors: {
        ieat: {
          purple: '#4B236E',
          purpleLight: '#6B3193',
          orange: '#F37021',
          orangeLight: '#FF822E',
          green: '#009B4D',
          greenLight: '#10B981',
          bg: '#F8F7FB',
        },
      },
    },
  },
  plugins: [],
}
