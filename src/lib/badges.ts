// Achievement badges and profile completeness — computed from what a student has done.

export interface BadgeInput {
  attempts: number;
  hasMbti: boolean;
  hasGardner: boolean;
  hasOfficialGallup: boolean;
  portfolio: number;
  verifiedPortfolio: number;
  goalsDone: number;
  goals: number;
  applications: number;
  applicationsSubmitted: number;
  overallScore?: number | null;
  readingScore?: number | null;
  leadershipScore?: number | null;
}

export interface Badge {
  id: string;
  emoji: string;
  name: string;
  hint: string;
  earned: boolean;
}

export function badges(x: BadgeInput): Badge[] {
  return [
    { id: 'strengths', emoji: '✨', name: 'Знаю свои таланты', hint: 'Пройти тест сильных сторон', earned: x.attempts > 0 },
    { id: 'mbti', emoji: '🧭', name: 'Мой тип', hint: 'Результат MBTI в профиле', earned: x.hasMbti },
    { id: 'gardner', emoji: '🧩', name: '9 интеллектов', hint: 'Результат теста Гарднера', earned: x.hasGardner },
    { id: 'official', emoji: '🏛️', name: 'Официальный Gallup', hint: 'Добавить отчёт CliftonStrengths', earned: x.hasOfficialGallup },
    { id: 'portfolio', emoji: '📁', name: 'Портфолио', hint: 'Добавить 3 достижения', earned: x.portfolio >= 3 },
    { id: 'verified', emoji: '✅', name: 'Подтверждено', hint: 'Учитель подтвердил достижение', earned: x.verifiedPortfolio > 0 },
    { id: 'goal', emoji: '🎯', name: 'Цель достигнута', hint: 'Закрыть первую цель', earned: x.goalsDone > 0 },
    { id: 'planner', emoji: '🗓️', name: 'Планировщик', hint: 'Поставить 3 цели', earned: x.goals >= 3 },
    { id: 'unis', emoji: '🎓', name: 'Шорт-лист вузов', hint: 'Добавить 3 университета', earned: x.applications >= 3 },
    { id: 'submitted', emoji: '📮', name: 'Заявка отправлена', hint: 'Отправить первую заявку', earned: x.applicationsSubmitted > 0 },
    { id: 'reader', emoji: '📚', name: 'Читатель', hint: 'Чтение 80+ баллов в DLS', earned: (x.readingScore ?? 0) >= 80 },
    { id: 'leader', emoji: '🦁', name: 'Лидер', hint: 'Лидерство 70+ баллов в DLS', earned: (x.leadershipScore ?? 0) >= 70 },
    { id: 'star', emoji: '🌟', name: 'Звезда DLS', hint: 'Общий балл DLS 85+', earned: (x.overallScore ?? 0) >= 85 },
  ];
}

/** Share of key profile sections that are filled in, 0..100. */
export function completeness(x: BadgeInput): number {
  const checks = [x.attempts > 0, x.hasMbti, x.hasGardner, x.portfolio > 0, x.goals > 0, x.applications > 0];
  return Math.round((checks.filter(Boolean).length / checks.length) * 100);
}
