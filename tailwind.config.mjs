/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{astro,html,js,jsx,md,mdx,svelte,ts,tsx,vue}'],
  theme: {
    extend: {
      colors: {
        paper: '#F4F6FA',
        surface: '#FFFFFF',
        ink: {
          DEFAULT: '#2B3A67',
          soft: '#3D4F7A',
        },
        muted: '#6B7694',
        line: '#D8DCE6',

        // Brand
        brand: {
          DEFAULT: '#2B3A67',
          accent: '#4B7FE5',
          light: '#E8EEFB',
        },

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
