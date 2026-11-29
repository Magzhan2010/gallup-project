// Career map: suggests career directions from the three assessments.
// Transparent, rule-based scoring so a student and mentor can see *why*.
import type { DomainId } from './strengths/themes.ts';
import { getTheme } from './strengths/themes.ts';
import type { IntelligenceId } from './assessments.ts';
import { getIntelligence } from './assessments.ts';

export interface CareerField {
  id: string;
  name: string;
  emoji: string;
  description: string;
  themes: string[];
  domains: Partial<Record<DomainId, number>>;
  intelligences: IntelligenceId[];
  /** MBTI letters that fit this field, e.g. ['N','T'] */
  mbti: string[];
  majors: string[];
  roles: string[];
}

export const CAREER_FIELDS: readonly CareerField[] = [
  {
    id: 'tech', name: 'Software & AI', emoji: '💻',
    description: 'Создание программ, сервисов и систем искусственного интеллекта.',
    themes: ['Analytical', 'Learner', 'Strategic', 'Ideation', 'Intellection', 'Restorative', 'Focus', 'Input'],
    domains: { strategic: 2, executing: 1 }, intelligences: ['logical', 'spatial'], mbti: ['N', 'T'],
    majors: ['Computer Science', 'Software Engineering', 'Data Science', 'Artificial Intelligence'],
    roles: ['Software engineer', 'ML engineer', 'Product engineer', 'Data scientist'],
  },
  {
    id: 'engineering', name: 'Engineering', emoji: '⚙️',
    description: 'Проектирование машин, сооружений, энергетики и робототехники.',
    themes: ['Analytical', 'Restorative', 'Deliberative', 'Arranger', 'Achiever', 'Focus', 'Discipline'],
    domains: { executing: 2, strategic: 1 }, intelligences: ['logical', 'spatial', 'bodily'], mbti: ['S', 'T', 'J'],
    majors: ['Mechanical Engineering', 'Electrical Engineering', 'Robotics', 'Civil Engineering'],
    roles: ['Engineer', 'Robotics engineer', 'Energy engineer', 'Architect-engineer'],
  },
  {
    id: 'medicine', name: 'Medicine & Health', emoji: '🩺',
    description: 'Лечение, забота о здоровье, биомедицинские исследования.',
    themes: ['Empathy', 'Responsibility', 'Restorative', 'Developer', 'Learner', 'Deliberative', 'Consistency'],
    domains: { relationship: 2, executing: 1 }, intelligences: ['naturalistic', 'interpersonal', 'logical', 'bodily'], mbti: ['S', 'F', 'J'],
    majors: ['Medicine', 'Biomedical Sciences', 'Nursing', 'Public Health'],
    roles: ['Doctor', 'Biomedical researcher', 'Public health specialist'],
  },
  {
    id: 'business', name: 'Business & Entrepreneurship', emoji: '🚀',
    description: 'Запуск компаний, управление продуктами и командами.',
    themes: ['Activator', 'Command', 'Competition', 'Maximizer', 'Self-Assurance', 'Woo', 'Strategic', 'Futuristic', 'Achiever'],
    domains: { influencing: 2, strategic: 1 }, intelligences: ['interpersonal', 'logical', 'intrapersonal'], mbti: ['E', 'N', 'T'],
    majors: ['Business Administration', 'Entrepreneurship', 'Management', 'Marketing'],
    roles: ['Founder', 'Product manager', 'Consultant', 'Marketing lead'],
  },
  {
    id: 'finance', name: 'Finance & Economics', emoji: '📈',
    description: 'Экономика, инвестиции, анализ рынков и финансов.',
    themes: ['Analytical', 'Deliberative', 'Strategic', 'Focus', 'Competition', 'Context', 'Discipline'],
    domains: { strategic: 2, executing: 1 }, intelligences: ['logical', 'intrapersonal'], mbti: ['T', 'J'],
    majors: ['Economics', 'Finance', 'Accounting', 'Business Analytics'],
    roles: ['Analyst', 'Economist', 'Investment banker', 'Financial manager'],
  },
  {
    id: 'law', name: 'Law & Public Policy', emoji: '⚖️',
    description: 'Право, государственное управление, международные отношения.',
    themes: ['Consistency', 'Belief', 'Communication', 'Command', 'Context', 'Analytical', 'Significance'],
    domains: { influencing: 2, strategic: 1 }, intelligences: ['linguistic', 'interpersonal', 'existential'], mbti: ['T', 'J'],
    majors: ['Law', 'International Relations', 'Political Science', 'Public Policy'],
    roles: ['Lawyer', 'Diplomat', 'Policy analyst', 'Civil servant'],
  },
  {
    id: 'psychology', name: 'Psychology & Education', emoji: '🧠',
    description: 'Понимание людей, обучение, поддержка развития.',
    themes: ['Empathy', 'Developer', 'Individualization', 'Includer', 'Positivity', 'Relator', 'Learner'],
    domains: { relationship: 3 }, intelligences: ['interpersonal', 'intrapersonal', 'linguistic', 'existential'], mbti: ['N', 'F'],
    majors: ['Psychology', 'Education', 'Social Work', 'Counseling'],
    roles: ['Psychologist', 'Teacher', 'Career coach', 'HR specialist'],
  },
  {
    id: 'design', name: 'Design & Architecture', emoji: '🎨',
    description: 'Визуальный дизайн, UX, архитектура, создание пространств и продуктов.',
    themes: ['Ideation', 'Futuristic', 'Individualization', 'Maximizer', 'Strategic', 'Input'],
    domains: { strategic: 2, influencing: 1 }, intelligences: ['spatial', 'bodily', 'musical'], mbti: ['N', 'P'],
    majors: ['Architecture', 'UX/UI Design', 'Industrial Design', 'Graphic Design'],
    roles: ['Architect', 'Product designer', 'UX researcher', 'Game designer'],
  },
  {
    id: 'media', name: 'Media & Communication', emoji: '🎙️',
    description: 'Журналистика, контент, PR, коммуникации и медиа.',
    themes: ['Communication', 'Woo', 'Ideation', 'Positivity', 'Input', 'Significance', 'Activator'],
    domains: { influencing: 2, relationship: 1 }, intelligences: ['linguistic', 'interpersonal', 'musical'], mbti: ['E', 'N'],
    majors: ['Journalism', 'Media Studies', 'Communications', 'Film'],
    roles: ['Journalist', 'Content creator', 'PR manager', 'Producer'],
  },
  {
    id: 'science', name: 'Science & Research', emoji: '🔬',
    description: 'Фундаментальные и прикладные исследования: физика, химия, биология.',
    themes: ['Intellection', 'Learner', 'Analytical', 'Input', 'Context', 'Deliberative', 'Focus'],
    domains: { strategic: 3 }, intelligences: ['logical', 'naturalistic', 'intrapersonal'], mbti: ['I', 'N', 'T'],
    majors: ['Physics', 'Chemistry', 'Biology', 'Mathematics'],
    roles: ['Researcher', 'Lab scientist', 'Data analyst', 'Professor'],
  },
  {
    id: 'arts', name: 'Arts & Music', emoji: '🎼',
    description: 'Музыка, исполнительское и изобразительное искусство.',
    themes: ['Ideation', 'Individualization', 'Adaptability', 'Connectedness', 'Self-Assurance'],
    domains: { relationship: 1, strategic: 1, influencing: 1 }, intelligences: ['musical', 'spatial', 'bodily', 'intrapersonal'], mbti: ['F', 'P'],
    majors: ['Music', 'Fine Arts', 'Performing Arts', 'Animation'],
    roles: ['Musician', 'Artist', 'Animator', 'Sound designer'],
  },
  {
    id: 'impact', name: 'Social Impact', emoji: '🌍',
    description: 'НКО, социальные проекты, устойчивое развитие, волонтёрство.',
    themes: ['Belief', 'Connectedness', 'Includer', 'Developer', 'Responsibility', 'Harmony', 'Empathy'],
    domains: { relationship: 2, executing: 1 }, intelligences: ['interpersonal', 'existential', 'naturalistic'], mbti: ['N', 'F'],
    majors: ['Development Studies', 'Sociology', 'Environmental Policy', 'Social Entrepreneurship'],
    roles: ['NGO leader', 'Social entrepreneur', 'Program manager'],
  },
  {
    id: 'sport', name: 'Sport & Wellness', emoji: '🏅',
    description: 'Спорт, тренерская работа, спортивная медицина и менеджмент.',
    themes: ['Competition', 'Achiever', 'Discipline', 'Focus', 'Developer', 'Positivity'],
    domains: { executing: 2, influencing: 1 }, intelligences: ['bodily', 'interpersonal'], mbti: ['E', 'S'],
    majors: ['Sports Science', 'Kinesiology', 'Sports Management', 'Physiotherapy'],
    roles: ['Coach', 'Sports scientist', 'Physiotherapist', 'Sports manager'],
  },
  {
    id: 'environment', name: 'Environment & Biology', emoji: '🌱',
    description: 'Экология, агротехнологии, биология и охрана природы.',
    themes: ['Connectedness', 'Learner', 'Input', 'Analytical', 'Responsibility', 'Futuristic'],
    domains: { strategic: 2, relationship: 1 }, intelligences: ['naturalistic', 'logical', 'existential'], mbti: ['N', 'F'],
    majors: ['Environmental Science', 'Biology', 'Agronomy', 'Ecology'],
    roles: ['Ecologist', 'Agri-tech specialist', 'Conservation scientist'],
  },
] as const;

export interface CareerInput {
  /** Strengths ranking (34 or at least top-5), best first */
  ranking?: string[] | null;
  mbti?: string | null;
  gardner?: Record<string, number> | null;
}

export interface CareerMatch {
  field: CareerField;
  score: number;
  /** 0..100 relative to the best match */
  percent: number;
  reasons: string[];
}

export function hasCareerInput(input: CareerInput): boolean {
  return Boolean(input.ranking?.length || input.mbti || (input.gardner && Object.keys(input.gardner).length));
}

export function careerMatches(input: CareerInput, limit = 5): CareerMatch[] {
  const ranking = input.ranking ?? [];
  const top5 = ranking.slice(0, 5);
  const top10 = ranking.slice(0, 10);
  const domainCount: Partial<Record<DomainId, number>> = {};
  for (const t of top10) {
    const d = getTheme(t)?.domain;
    if (d) domainCount[d] = (domainCount[d] ?? 0) + 1;
  }
  const g = input.gardner ?? {};
  const gVals = Object.values(g).map(Number).filter((v) => Number.isFinite(v));
  const gMax = gVals.length ? Math.max(...gVals) : 0;
  const gTop = Object.entries(g).sort((a, b) => Number(b[1]) - Number(a[1])).slice(0, 3).map(([k]) => k);
  const letters = (input.mbti ?? '').slice(0, 4).toUpperCase().split('');

  const scored = CAREER_FIELDS.map((field) => {
    let score = 0;
    const reasons: string[] = [];

    const themeHits = top5.filter((t) => field.themes.includes(t));
    themeHits.forEach((t) => (score += 3 - top5.indexOf(t) * 0.3));
    const top10Hits = top10.slice(5).filter((t) => field.themes.includes(t));
    score += top10Hits.length * 1;
    if (themeHits.length) reasons.push(`Таланты из топ-5: ${themeHits.join(', ')}`);

    for (const [d, w] of Object.entries(field.domains) as [DomainId, number][]) score += (domainCount[d] ?? 0) * 0.35 * w;

    if (gMax > 0) {
      const hits = field.intelligences.filter((i) => gTop.includes(i));
      for (const i of field.intelligences) score += (Number(g[i] ?? 0) / gMax) * 1.2;
      if (hits.length) reasons.push(`Сильный интеллект: ${hits.map((i) => getIntelligence(i)?.name ?? i).join(', ')}`);
    }

    if (letters.length === 4) {
      const hits = field.mbti.filter((l) => letters.includes(l));
      score += hits.length * 0.8;
      if (hits.length === field.mbti.length && hits.length > 0) reasons.push(`MBTI ${input.mbti} подходит (${hits.join('')})`);
    }
    return { field, score, reasons };
  }).sort((a, b) => b.score - a.score);

  const best = scored[0]?.score || 1;
  return scored.slice(0, limit).map((m) => ({ ...m, percent: Math.round((m.score / best) * 100) }));
}
