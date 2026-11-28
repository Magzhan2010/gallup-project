/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{astro,html,js,ts,md}'],
  theme: {
    container: { center: true, padding: { DEFAULT: '1.25rem', md: '2rem' }, screens: { '2xl': '1200px' } },
    extend: {
      colors: {
        // Brand — taken from the DLS logo
        ink: { DEFAULT: '#14254F', 900: '#0C1733', 800: '#14254F', 700: '#203A7B', 600: '#2F4A8C' },
        brand: { DEFAULT: '#2F60DA', 600: '#2F60DA', 500: '#4C78E3', 100: '#E4ECFC', 50: '#F2F6FE' },
        paper: '#F6F7FB',
        line: '#E3E7F0',
        muted: '#5D6A88',
        // Talent domains
        exec: { DEFAULT: '#7A4BC4', soft: '#F1EAFB' },
        infl: { DEFAULT: '#E0702A', soft: '#FCEFE5' },
        rel: { DEFAULT: '#1497B0', soft: '#E3F5F8' },
        strat: { DEFAULT: '#2F9E6A', soft: '#E5F5EC' },
        ok: '#1F7A4D',
        warn: '#A55A00',
        bad: '#B3261E',
      },
      fontFamily: {
        display: ['Unbounded', 'system-ui', 'sans-serif'],
        sans: ['Onest', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
      },
      borderRadius: { xl: '14px', '2xl': '20px', '3xl': '28px' },
      boxShadow: {
        card: '0 1px 2px rgba(16,30,70,.04), 0 8px 24px -12px rgba(16,30,70,.12)',
        lift: '0 2px 4px rgba(16,30,70,.05), 0 24px 48px -20px rgba(16,30,70,.25)',
      },
      keyframes: {
        rise: { from: { opacity: '0', transform: 'translateY(8px)' }, to: { opacity: '1', transform: 'none' } },
      },
      animation: { rise: 'rise .5s cubic-bezier(.2,.7,.2,1) both' },
    },
  },
  plugins: [],
};
