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

/** External assessments. Replace the links with the ones your school uses. */
export const EXTERNAL_TESTS = {
  mbti: { url: 'https://www.16personalities.com/ru/test-lichnosti', label: '16Personalities' },
  gardner: { url: 'https://www.idrlabs.com/ru/multiple-intelligences/test.php', label: 'IDRlabs' },
} as const;

export const NAV = [
  { href: '/tests', label: 'Тесты' },
  { href: '/articles', label: 'Статьи' },
  { href: '/opportunities', label: 'Возможности' },
  { href: '/#talents', label: '34 таланта' },
  { href: '/#modules', label: 'Платформа' },
] as const;
