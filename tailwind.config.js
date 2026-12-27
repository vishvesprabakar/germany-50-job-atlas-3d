/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        paper: '#F6F5F0',
        surface: '#FFFFFF',
        surfaceAlt: '#EFECE4',
        ink: '#161B18',
        inkSecondary: '#434F49',
        inkMuted: '#58645E',
        rule: '#DCD8CE',
        ruleStrong: '#C5C0B3',
        forest: '#164230',
        forestHover: '#0F2F22',
        forestTint: '#E6EFEA',
        warnBg: '#FEF3C7',
        warnText: '#92400E',
        warnBorder: '#F59E0B',
      },
      fontFamily: {
        serif: ['"Newsreader"', 'Georgia', 'serif'],
        sans: ['"Inter"', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'monospace'],
      },
    },
  },
  plugins: [],
};
