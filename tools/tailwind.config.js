/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: [
    './index.html',
    './modules/**/*.js',
    './data/**/*.js'
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Be Vietnam Pro"', 'system-ui', '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'sans-serif']
      },
      colors: {
        cockpit: {
          bg: '#0B1120',
          surface: '#111C33',
          elevated: '#182744',
          border: '#1E3A5F',
          muted: '#94A3B8'
        },
        vscode: {
          bg: '#0B1120',
          surface: '#111C33',
          elevated: '#182744',
          border: '#1E3A5F',
          muted: '#94A3B8'
        }
      }
    }
  },
  plugins: []
};
