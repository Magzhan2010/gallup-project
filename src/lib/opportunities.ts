// Pure helpers for the opportunities board and articles (no browser deps — tested).

export type OpportunityKind = 'olympiad' | 'summer_school' | 'internship' | 'competition' | 'scholarship' | 'volunteering' | 'course' | 'event';

export const OPP_KIND: Record<OpportunityKind, [string, string]> = {
  olympiad: ['🏆', 'Олимпиада'],
  summer_school: ['☀️', 'Летняя школа'],
  internship: ['💼', 'Стажировка'],
  competition: ['⚡', 'Конкурс'],
  scholarship: ['🎓', 'Стипендия'],
  volunteering: ['🤝', 'Волонтёрство'],
  course: ['📚', 'Курс'],
  event: ['📅', 'Событие'],
};

export const OPP_FORMAT: Record<'online' | 'offline' | 'hybrid', string> = {
  online: 'Онлайн',
  offline: 'Офлайн',
  hybrid: 'Гибрид',
};

export const SAVE_STATUS: Record<'saved' | 'applied' | 'done', [string, string]> = {
  saved: ['🔖', 'Сохранено'],
  applied: ['📨', 'Подал заявку'],
  done: ['✅', 'Участвовал'],
};

/** "9-11", "10", "8–11" → does the grade fit? Unknown ranges fit everyone. */
export function gradeInRange(range: string | null | undefined, grade: string | null | undefined): boolean {
  if (!range || !grade) return true;
  const g = Number.parseInt(grade, 10);
  if (!Number.isFinite(g)) return true;
  const m = /^(\d{1,2})\s*(?:[-–—]\s*(\d{1,2}))?$/.exec(range.trim());
  if (!m) return true;
  const lo = Number(m[1]);
  const hi = m[2] ? Number(m[2]) : lo;
  return g >= lo && g <= hi;
}

export interface FitInput { fields: string[] | null; grades: string | null }

/** Does an opportunity match the student's top career fields and grade? */
export function opportunityFit(opp: FitInput, careerIds: string[], grade: string | null) {
  const overlap = (opp.fields ?? []).filter((f) => careerIds.includes(f));
  const gradeOk = gradeInRange(opp.grades, grade);
  return { fits: gradeOk && overlap.length > 0, gradeOk, overlap };
}

export type ArticleCategory = 'career' | 'universities' | 'tests' | 'skills' | 'stories' | 'school';

export const ARTICLE_CATEGORY: Record<ArticleCategory, { label: string; emoji: string; gradient: string }> = {
  career: { label: 'Карьера', emoji: '🧭', gradient: 'from-[#2F60DA] to-[#6C8CF0]' },
  universities: { label: 'Поступление', emoji: '🎓', gradient: 'from-[#7B3FE4] to-[#B48CF5]' },
  tests: { label: 'Тесты', emoji: '🧩', gradient: 'from-[#0E9F6E] to-[#5BD3A6]' },
  skills: { label: 'Навыки', emoji: '⚡', gradient: 'from-[#E8590C] to-[#F7A35C]' },
  stories: { label: 'Истории', emoji: '✨', gradient: 'from-[#D6336C] to-[#F27CA6]' },
  school: { label: 'Школа', emoji: '🏫', gradient: 'from-[#0B1B3F] to-[#3A4E7A]' },
};

export const ARTICLE_STATUS: Record<'draft' | 'pending' | 'published' | 'rejected', [string, string]> = {
  draft: ['Черновик', 'badge-soon'],
  pending: ['На модерации', 'badge-soon'],
  published: ['Опубликовано', 'badge-live'],
  rejected: ['Нужны правки', 'badge-soon'],
};
