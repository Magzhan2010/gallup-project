// 34 talent themes and the four domains of the strengths model.
// Domain membership follows the official CliftonStrengths grouping
// (fixed in v1: Activator → Influencing, Adaptability → Relationship Building).

export type DomainId = 'executing' | 'influencing' | 'relationship' | 'strategic';

export interface Domain {
  id: DomainId;
  /** English key used in reports */
  key: 'Executing' | 'Influencing' | 'Relationship Building' | 'Strategic Thinking';
  name: string;
  summary: string;
}

export interface Theme {
  /** Name exactly as in the official report, e.g. "Self-Assurance" */
  name: string;
  /** Russian label */
  ru: string;
  domain: DomainId;
  description: string;
}

export const DOMAINS: readonly Domain[] = [
  { id: 'executing', key: 'Executing', name: 'Исполнение', summary: 'Доводят дело до результата: планируют, держат слово, работают упорно.' },
  { id: 'influencing', key: 'Influencing', name: 'Влияние', summary: 'Берут инициативу, убеждают и ведут за собой.' },
  { id: 'relationship', key: 'Relationship Building', name: 'Отношения', summary: 'Объединяют людей и создают команду, в которой хочется работать.' },
  { id: 'strategic', key: 'Strategic Thinking', name: 'Стратегическое мышление', summary: 'Анализируют, собирают информацию и видят варианты будущего.' },
] as const;

// Order matters: it is the alphabetical order of the legacy engine and
// defines tie-breaking when two themes have the same score.
export const THEMES: readonly Theme[] = [
  { name: 'Achiever', ru: 'Достижение', domain: 'executing', description: 'Много энергии и выносливости. Любит быть занятым и заканчивать день с ощутимым результатом.' },
  { name: 'Activator', ru: 'Активатор', domain: 'influencing', description: 'Превращает идеи в действия. Предпочитает начать сейчас, а не обсуждать бесконечно.' },
  { name: 'Adaptability', ru: 'Адаптивность', domain: 'relationship', description: 'Живёт моментом и спокойно перестраивается, когда планы меняются.' },
  { name: 'Analytical', ru: 'Аналитик', domain: 'strategic', description: 'Ищет причины и доказательства. Разбирает ситуацию на факторы и проверяет логику.' },
  { name: 'Arranger', ru: 'Организатор', domain: 'executing', description: 'Умеет так расставить людей и ресурсы, чтобы всё работало максимально продуктивно.' },
  { name: 'Belief', ru: 'Убеждения', domain: 'executing', description: 'Опирается на устойчивые ценности, из которых вырастает чувство цели.' },
  { name: 'Command', ru: 'Командование', domain: 'influencing', description: 'Берёт ситуацию под контроль, не боится конфронтации и принимает решения.' },
  { name: 'Communication', ru: 'Коммуникация', domain: 'influencing', description: 'Легко облекает мысли в слова. Хороший рассказчик и выступающий.' },
  { name: 'Competition', ru: 'Конкуренция', domain: 'influencing', description: 'Сравнивает свой результат с другими и стремится быть первым.' },
  { name: 'Connectedness', ru: 'Взаимосвязанность', domain: 'relationship', description: 'Верит, что всё связано, и видит смысл в общем деле больше, чем в отдельном.' },
  { name: 'Consistency', ru: 'Справедливость', domain: 'executing', description: 'Относится ко всем одинаково и ценит понятные правила, общие для всех.' },
  { name: 'Context', ru: 'Контекст', domain: 'strategic', description: 'Понимает настоящее через прошлое: ищет истоки и историю решений.' },
  { name: 'Deliberative', ru: 'Осмотрительность', domain: 'executing', description: 'Серьёзно подходит к решениям, заранее видит риски и препятствия.' },
  { name: 'Developer', ru: 'Развитие', domain: 'relationship', description: 'Замечает потенциал в людях и радуется каждому их шагу вперёд.' },
  { name: 'Discipline', ru: 'Дисциплина', domain: 'executing', description: 'Любит порядок, структуру и рутину, которые сам же создаёт.' },
  { name: 'Empathy', ru: 'Эмпатия', domain: 'relationship', description: 'Чувствует эмоции других и умеет поставить себя на их место.' },
  { name: 'Focus', ru: 'Фокус', domain: 'executing', description: 'Ставит цель, расставляет приоритеты и не сворачивает с курса.' },
  { name: 'Futuristic', ru: 'Будущее', domain: 'strategic', description: 'Вдохновляется тем, каким может быть будущее, и заражает этим видением других.' },
  { name: 'Harmony', ru: 'Гармония', domain: 'relationship', description: 'Ищет согласие и общие точки, избегает лишних конфликтов.' },
  { name: 'Ideation', ru: 'Генерация идей', domain: 'strategic', description: 'Увлечён идеями и находит связи между, казалось бы, несвязанными вещами.' },
  { name: 'Includer', ru: 'Включённость', domain: 'relationship', description: 'Замечает тех, кто остался в стороне, и вовлекает их в группу.' },
  { name: 'Individualization', ru: 'Индивидуальный подход', domain: 'relationship', description: 'Видит уникальность каждого человека и понимает, как с ним работать.' },
  { name: 'Input', ru: 'Сбор информации', domain: 'strategic', description: 'Любопытен, собирает знания, факты и идеи «про запас».' },
  { name: 'Intellection', ru: 'Мышление', domain: 'strategic', description: 'Любит думать, размышлять наедине с собой и вести глубокие разговоры.' },
  { name: 'Learner', ru: 'Ученик', domain: 'strategic', description: 'Получает удовольствие от самого процесса обучения и постоянно растёт.' },
  { name: 'Maximizer', ru: 'Максимизатор', domain: 'influencing', description: 'Превращает хорошее в отличное и делает ставку на сильные стороны.' },
  { name: 'Positivity', ru: 'Позитивность', domain: 'relationship', description: 'Заряжает окружающих энтузиазмом и умеет поднять настроение.' },
  { name: 'Relator', ru: 'Близкие отношения', domain: 'relationship', description: 'Ценит глубокие доверительные отношения и работу с близкими людьми.' },
  { name: 'Responsibility', ru: 'Ответственность', domain: 'executing', description: 'Держит слово. Если взялся за дело, считает его своим до конца.' },
  { name: 'Restorative', ru: 'Восстановление', domain: 'executing', description: 'Любит решать проблемы: находит, что сломалось, и чинит.' },
  { name: 'Self-Assurance', ru: 'Уверенность в себе', domain: 'influencing', description: 'Доверяет своим суждениям и опирается на внутренний компас.' },
  { name: 'Significance', ru: 'Значимость', domain: 'influencing', description: 'Хочет, чтобы его вклад был заметен и важен для других.' },
  { name: 'Strategic', ru: 'Стратегия', domain: 'strategic', description: 'Быстро видит варианты и закономерности и выбирает лучший путь.' },
  { name: 'Woo', ru: 'Обаяние', domain: 'influencing', description: 'Любит знакомиться с новыми людьми и располагать их к себе.' },
] as const;

export const THEME_NAMES: readonly string[] = THEMES.map((t) => t.name);

const byName = new Map(THEMES.map((t) => [t.name, t]));

export function getTheme(name: string): Theme | undefined {
  return byName.get(name);
}

export function getDomain(id: DomainId): Domain {
  const d = DOMAINS.find((x) => x.id === id);
  if (!d) throw new Error(`Unknown domain: ${id}`);
  return d;
}

export function themesOf(domain: DomainId): Theme[] {
  return THEMES.filter((t) => t.domain === domain);
}
