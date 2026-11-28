/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{astro,html,js,jsx,md,mdx,svelte,ts,tsx,vue}'],
  theme: {
    extend: {
      colors: {
        paper: '#F1F3F7',
        surface: '#FFFFFF',
        ink: {
          DEFAULT: '#1B2340',
          soft: '#2C365A',
        },
        muted: '#5B6478',
        line: '#D5DAE3',

        // Talent domains
        exec: '#7B4BC4',
        infl: '#E2702A',
        rel: '#2C7BD6',
        strat: '#2F9E6A',

        // Status
        ok: '#1F7A4D',
        warn: '#A55A00',
        bad: '#B3261E',
      },
      fontFamily: {
        display: ['Unbounded', 'Arial Black', 'sans-serif'],
        body: ['Onest', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
      },
      borderRadius: {
        tile: '8px',
        card: '18px',
        pill: '999px',
      },
    },
  },
  plugins: [],
};
