/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        bg: {
          primary: '#0f1117',
          panel: '#13161f',
          node: '#1a1d2e',
        },
        border: {
          DEFAULT: '#2d3148',
        },
        text: {
          primary: '#94a3b8',
          sub: '#64748b',
          bright: '#e2e8f0',
        },
      },
      fontFamily: {
        sans: ['Noto Sans KR', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
    },
  },
  plugins: [],
}

