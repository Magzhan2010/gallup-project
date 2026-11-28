// One place for the product name and school details — change here, it updates everywhere.
export const SITE = {
  name: 'DLS Compass',
  tagline: 'Платформа развития учеников',
  school: 'Divergents Leadership School',
  schoolShort: 'DLS',
  description:
    'DLS Compass — цифровая платформа Divergents Leadership School: сильные стороны, портфолио, карьерные цели и путь к поступлению в одном месте.',
  developer: {
    name: 'Zhenis Magzhan',
    role: 'Career Developer of Divergents Leadership School',
  },
  locale: 'ru',
} as const;

export const NAV = [
  { href: '/#modules', label: 'Возможности' },
  { href: '/#talents', label: '34 таланта' },
  { href: '/#how', label: 'Как это работает' },
  { href: '/#audience', label: 'Для кого' },
] as const;
