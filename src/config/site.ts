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

export interface NavItem {
  href: string;
  label: string;
  desc: string;
  icon: string;
  /** Only for admins */
  admin?: boolean;
}

export interface NavGroup {
  id: 'discover' | 'grow' | 'me' | 'staff';
  label: string;
  /** Who sees the group: everyone, or only teachers and admins */
  audience: 'all' | 'staff';
  intro: string;
  items: NavItem[];
  feature?: { title: string; text: string; href: string; cta: string };
}

/** The whole site map. Header mega-menu, mobile menu and footer read it. */
export const NAV_GROUPS: NavGroup[] = [
  {
    id: 'discover',
    label: 'Тесты и таланты',
    audience: 'all',
    intro: 'Узнай свои сильные стороны, тип личности и типы интеллекта.',
    items: [
      { href: '/strengths', label: 'Тест сильных сторон', desc: '200 пар утверждений, результат сразу', icon: '🧭' },
      { href: '/talents', label: '34 таланта', desc: 'Энциклопедия на русском, казахском и английском', icon: '🧩' },
      { href: '/tests', label: 'Все тесты', desc: 'Gallup, MBTI и Gardner: что измеряют и зачем', icon: '📋' },
      { href: '/mbti', label: 'MBTI по буквам', desc: '4 шкалы и 8 букв на трёх языках, конструктор типа', icon: '🔤' },
      { href: '/gardner', label: '9 интеллектов', desc: 'Теория Гарднера: как проявляется и как учиться', icon: '🧠' },
      { href: '/tests/gallup', label: 'Официальный Gallup', desc: 'Как загрузить свой отчёт CliftonStrengths', icon: '📄' },
    ],
    feature: { title: 'Три энциклопедии на трёх языках', text: '34 таланта Gallup, 8 букв MBTI и 9 интеллектов Гарднера — на русском, казахском и английском.', href: '/talents', cta: 'Открыть таланты' },
  },
  {
    id: 'grow',
    label: 'Развитие',
    audience: 'all',
    intro: 'Возможности, знания и карьерный путь.',
    items: [
      { href: '/opportunities', label: 'Возможности', desc: 'Олимпиады, летние школы, стажировки', icon: '🏆' },
      { href: '/articles', label: 'Статьи', desc: 'База знаний и опыт учеников', icon: '📰' },
      { href: '/me/career', label: 'Карьерная карта', desc: '14 направлений по твоему профилю', icon: '🗺️' },
      { href: '/me/admissions', label: 'Поступление', desc: 'Вузы, дедлайны и чек-листы заявки', icon: '🎓' },
    ],
    feature: { title: 'Подходит именно тебе', text: 'Возможности отмечаются по твоей карьерной карте и классу.', href: '/opportunities', cta: 'Смотреть возможности' },
  },
  {
    id: 'me',
    label: 'Мой кабинет',
    audience: 'all',
    intro: 'Всё о твоём развитии в одном месте.',
    items: [
      { href: '/me', label: 'Профиль', desc: 'Таланты, показатели DLS, цели и заметки', icon: '👤' },
      { href: '/me/portfolio', label: 'Портфолио', desc: 'Достижения с файлами и подтверждением', icon: '📁' },
      { href: '/me/goals', label: 'Цели', desc: 'Доска целей с шагами', icon: '🎯' },
      { href: '/me/report', label: 'Отчёт для родителей', desc: 'Одна страница для печати или PDF', icon: '🖨️' },
      { href: '/articles/write', label: 'Написать статью', desc: 'Поделись опытом с другими', icon: '✍️' },
    ],
  },
  {
    id: 'staff',
    label: 'Учителю',
    audience: 'staff',
    intro: 'Инструменты для учителей и career developer.',
    items: [
      { href: '/admin', label: 'Ученики', desc: 'Список, профили, синхронизация с DLS', icon: '👥' },
      { href: '/admin/teams', label: 'Команды', desc: 'Сбалансированные группы по талантам', icon: '🤝' },
      { href: '/admin/analytics', label: 'Аналитика', desc: 'Таланты, MBTI и Gardner по школе', icon: '📊' },
      { href: '/articles?tab=review', label: 'Модерация статей', desc: 'Проверка и публикация', icon: '✅' },
      { href: '/admin/import', label: 'Импорт данных', desc: 'MBTI и Gardner из таблиц', icon: '⬆️', admin: true },
    ],
  },
];

/** Short links (kept for places that need a flat list). */
export const NAV = [
  { href: '/talents', label: '34 таланта' },
  { href: '/tests', label: 'Тесты' },
  { href: '/opportunities', label: 'Возможности' },
  { href: '/articles', label: 'Статьи' },
] as const;
