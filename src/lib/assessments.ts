// Reference data for the two external assessments: MBTI and Gardner.
// Names stay in English (as in the models); explanations are in Russian.

// ---------------------------------------------------------------------------
// MBTI
// ---------------------------------------------------------------------------
export interface MbtiAxis {
  letters: [string, string];
  names: [string, string];
  question: string;
  explain: [string, string];
}

export const MBTI_AXES: readonly MbtiAxis[] = [
  {
    letters: ['E', 'I'],
    names: ['Extraversion', 'Introversion'],
    question: 'Откуда ты берёшь энергию?',
    explain: ['От людей, общения и действий вокруг.', 'Изнутри — от размышлений и спокойного времени наедине.'],
  },
  {
    letters: ['S', 'N'],
    names: ['Sensing', 'Intuition'],
    question: 'Как ты воспринимаешь информацию?',
    explain: ['Через факты, детали и практический опыт.', 'Через смыслы, связи и возможности в будущем.'],
  },
  {
    letters: ['T', 'F'],
    names: ['Thinking', 'Feeling'],
    question: 'Как ты принимаешь решения?',
    explain: ['Опираешься на логику и объективные критерии.', 'Опираешься на ценности и на то, как решение отразится на людях.'],
  },
  {
    letters: ['J', 'P'],
    names: ['Judging', 'Perceiving'],
    question: 'Как ты организуешь жизнь?',
    explain: ['Любишь план, структуру и завершённость.', 'Предпочитаешь гибкость, открытые варианты и спонтанность.'],
  },
] as const;

export const MBTI_TYPES = [
  'ISTJ', 'ISFJ', 'INFJ', 'INTJ',
  'ISTP', 'ISFP', 'INFP', 'INTP',
  'ESTP', 'ESFP', 'ENFP', 'ENTP',
  'ESTJ', 'ESFJ', 'ENFJ', 'ENTJ',
] as const;

/** Temperament groups — used to colour MBTI types consistently. */
export function mbtiGroup(type: string): { id: 'nt' | 'nf' | 'sj' | 'sp'; name: string; color: string } {
  const t = type.toUpperCase();
  if (t[1] === 'N' && t[2] === 'T') return { id: 'nt', name: 'Аналитики (NT)', color: '#7A4BC4' };
  if (t[1] === 'N' && t[2] === 'F') return { id: 'nf', name: 'Дипломаты (NF)', color: '#2F9E6A' };
  if (t[1] === 'S' && t[3] === 'J') return { id: 'sj', name: 'Хранители (SJ)', color: '#2F60DA' };
  return { id: 'sp', name: 'Исследователи (SP)', color: '#E0702A' };
}

export function normalizeMbti(raw: string): string | null {
  const m = raw.trim().toUpperCase().replace(/\s+/g, '').match(/^([EI][SN][TF][JP])(?:-?([AT]))?$/);
  if (!m) return null;
  return m[2] ? `${m[1]}-${m[2]}` : m[1]!;
}

// ---------------------------------------------------------------------------
// Gardner — multiple intelligences
// ---------------------------------------------------------------------------
export type IntelligenceId =
  | 'linguistic' | 'logical' | 'spatial' | 'bodily'
  | 'musical' | 'interpersonal' | 'intrapersonal' | 'naturalistic' | 'existential';

export interface Intelligence {
  id: IntelligenceId;
  name: string;
  short: string;
  description: string;
  careers: string;
  color: string;
  /** Column names accepted when importing a spreadsheet */
  aliases: string[];
}

export const INTELLIGENCES: readonly Intelligence[] = [
  {
    id: 'linguistic', name: 'Linguistic', short: 'Слова и язык', color: '#2F60DA',
    description: 'Чувство языка: легко читать, писать, выступать, учить языки и объяснять мысли словами.',
    careers: 'журналистика, право, преподавание, маркетинг, перевод',
    aliases: ['linguistic', 'verbal', 'лингвистический', 'вербальный', 'языковой', 'вербально-лингвистический'],
  },
  {
    id: 'logical', name: 'Logical-Mathematical', short: 'Логика и числа', color: '#7A4BC4',
    description: 'Мышление через логику, числа и закономерности: анализ, эксперименты, решение задач.',
    careers: 'программирование, инженерия, наука, финансы, аналитика',
    aliases: ['logical', 'logical-mathematical', 'logic', 'math', 'логический', 'логико-математический', 'математический'],
  },
  {
    id: 'spatial', name: 'Visual-Spatial', short: 'Образы и пространство', color: '#1497B0',
    description: 'Мышление образами: схемы, рисунки, карты, 3D, умение представить объект с разных сторон.',
    careers: 'архитектура, дизайн, 3D-моделирование, инженерия, кино',
    aliases: ['spatial', 'visual', 'visual-spatial', 'пространственный', 'визуальный', 'визуально-пространственный'],
  },
  {
    id: 'bodily', name: 'Bodily-Kinesthetic', short: 'Тело и движение', color: '#E0702A',
    description: 'Ум в движении и руках: спорт, танцы, ремёсла, работа руками, обучение через практику.',
    careers: 'спорт, медицина, хореография, ремёсла, робототехника',
    aliases: ['bodily', 'kinesthetic', 'bodily-kinesthetic', 'телесный', 'кинестетический', 'телесно-кинестетический'],
  },
  {
    id: 'musical', name: 'Musical', short: 'Звук и ритм', color: '#D4458C',
    description: 'Чувство ритма, мелодии и звука: музыка, пение, запоминание через ритм.',
    careers: 'музыка, звукорежиссура, продюсирование, педагогика',
    aliases: ['musical', 'music', 'музыкальный'],
  },
  {
    id: 'interpersonal', name: 'Interpersonal', short: 'Понимание людей', color: '#2F9E6A',
    description: 'Понимание других людей: эмпатия, работа в команде, лидерство, умение договариваться.',
    careers: 'психология, менеджмент, преподавание, HR, продажи',
    aliases: ['interpersonal', 'межличностный', 'социальный'],
  },
  {
    id: 'intrapersonal', name: 'Intrapersonal', short: 'Понимание себя', color: '#5D6A88',
    description: 'Понимание себя: рефлексия, самодисциплина, знание своих целей, сильных сторон и эмоций.',
    careers: 'исследования, философия, писательство, предпринимательство',
    aliases: ['intrapersonal', 'внутриличностный', 'личностный'],
  },
  {
    id: 'naturalistic', name: 'Naturalistic', short: 'Природа и системы', color: '#5E8C31',
    description: 'Чувство природы и классификаций: замечать закономерности в живом мире, экологии, системах.',
    careers: 'биология, экология, медицина, агрономия, ветеринария',
    aliases: ['naturalistic', 'naturalist', 'natural', 'натуралистический', 'природный', 'естественнонаучный'],
  },
  {
    id: 'existential', name: 'Existential', short: 'Смыслы и большие вопросы', color: '#B08A2E',
    description: 'Интерес к большим вопросам: смысл жизни, ценности, будущее человечества, философия и этика.',
    careers: 'философия, психология, педагогика, социальные науки, журналистика',
    aliases: ['existential', 'экзистенциальный', 'духовный'],
  },
] as const;

/** Keys used by the DLS Student API for the same intelligences. */
export const DLS_INTELLIGENCE_KEYS: Record<string, IntelligenceId> = {
  linguistic: 'linguistic', logical: 'logical', visual: 'spatial', spatial: 'spatial', bodily: 'bodily',
  musical: 'musical', interpersonal: 'interpersonal', intrapersonal: 'intrapersonal',
  naturalistic: 'naturalistic', existential: 'existential',
};

export function getIntelligence(id: string): Intelligence | undefined {
  return INTELLIGENCES.find((i) => i.id === id);
}

/** Sorted [id, score] pairs, highest first. */
export function rankGardner(scores: Record<string, number>): [Intelligence, number][] {
  return INTELLIGENCES.map((i) => [i, Number(scores[i.id] ?? 0)] as [Intelligence, number]).sort((a, b) => b[1] - a[1]);
}
