/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: { extend: {
    colors: { ink: '#09090b', panel: '#141417', line: '#26262b', jaca: { DEFAULT: '#f2b632', dark: '#c98f12' } },
    fontFamily: { display: ['"Bricolage Grotesque"', 'system-ui', 'sans-serif'], body: ['"Instrument Sans"', 'system-ui', 'sans-serif'] },
  } },
  plugins: [],
}
