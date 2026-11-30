// Short, lightweight talent texts in three languages (labels + one-line taglines).
// Used by client-side views; the long descriptions live in ru.ts / kk.ts / en.ts
// and are only loaded by the static talent pages.
// All texts are original DLS Compass wording, not Gallup's report copy.

export type Lang = 'ru' | 'kk' | 'en';
export const LANGS: readonly { id: Lang; label: string; short: string }[] = [
  { id: 'ru', label: 'Русский', short: 'RU' },
  { id: 'kk', label: 'Қазақша', short: 'KZ' },
  { id: 'en', label: 'English', short: 'EN' },
];

export interface TalentShort { label: string; tagline: string }
type Tri = Record<Lang, TalentShort>;

export function talentSlug(name: string): string {
  return name.toLowerCase().replace(/[^a-z-]/g, '');
}

export const TALENT_SHORT: Record<string, Tri> = {
  Achiever: {
    ru: { label: 'Достижение результата', tagline: 'Энергия и выносливость: день удался, если сделано что-то реальное.' },
    kk: { label: 'Нәтижеге жету', tagline: 'Күш пен төзімділік: нақты бір іс біткенде ғана күн сәтті өтті деп санайды.' },
    en: { label: 'Getting things done', tagline: 'Energy and stamina: a good day is one where something real got finished.' },
  },
  Activator: {
    ru: { label: 'Запуск действий', tagline: 'Превращает идеи в действия и не боится сделать первый шаг.' },
    kk: { label: 'Іске қосушы', tagline: 'Идеяны іске айналдырады және бірінші қадам жасаудан қорықпайды.' },
    en: { label: 'Starting action', tagline: 'Turns ideas into action and is happy to take the first step.' },
  },
  Adaptability: {
    ru: { label: 'Гибкость', tagline: 'Живёт настоящим и спокойно реагирует, когда планы меняются.' },
    kk: { label: 'Бейімделгіштік', tagline: 'Бүгінгі күнмен өмір сүреді, жоспар өзгерсе де сабыр сақтайды.' },
    en: { label: 'Going with the flow', tagline: 'Lives in the present and stays calm when plans change.' },
  },
  Analytical: {
    ru: { label: 'Аналитика', tagline: 'Ищет причины и доказательства, проверяет логику каждого вывода.' },
    kk: { label: 'Талдағыштық', tagline: 'Себеп пен дәлел іздейді, әр қорытындының логикасын тексереді.' },
    en: { label: 'Finding the evidence', tagline: 'Looks for causes and proof and checks the logic of every claim.' },
  },
  Arranger: {
    ru: { label: 'Организатор', tagline: 'Собирает людей и ресурсы в самую эффективную комбинацию.' },
    kk: { label: 'Ұйымдастырушы', tagline: 'Адамдар мен ресурстарды ең тиімді үйлесімге келтіреді.' },
    en: { label: 'Organising the pieces', tagline: 'Combines people and resources into the most productive setup.' },
  },
  Belief: {
    ru: { label: 'Ценности', tagline: 'Опирается на устойчивые ценности, которые придают делу смысл.' },
    kk: { label: 'Құндылықтар', tagline: 'Іске мән беретін берік құндылықтарға сүйенеді.' },
    en: { label: 'Living by values', tagline: 'Guided by lasting values that give work its meaning.' },
  },
  Command: {
    ru: { label: 'Лидерство', tagline: 'Берёт ответственность на себя, говорит прямо и принимает трудные решения.' },
    kk: { label: 'Басшылық', tagline: 'Жауапкершілікті өз мойнына алады, тура сөйлеп, қиын шешім қабылдайды.' },
    en: { label: 'Taking charge', tagline: 'Steps up, speaks directly and makes the hard call.' },
  },
  Communication: {
    ru: { label: 'Коммуникация', tagline: 'Легко облекает мысли в слова — прирождённый рассказчик и спикер.' },
    kk: { label: 'Коммуникация', tagline: 'Ойын сөзбен оңай жеткізеді — туа біткен әңгімеші әрі спикер.' },
    en: { label: 'Finding the words', tagline: 'Puts thoughts into words with ease — a natural storyteller and speaker.' },
  },
  Competition: {
    ru: { label: 'Соревновательность', tagline: 'Сравнивает свой результат с другими и играет на победу.' },
    kk: { label: 'Бәсекелестік', tagline: 'Нәтижесін басқалармен салыстырып, жеңіс үшін ойнайды.' },
    en: { label: 'Playing to win', tagline: 'Measures progress against others and plays to win.' },
  },
  Connectedness: {
    ru: { label: 'Взаимосвязь', tagline: 'Видит, что всё связано и всё происходит не случайно.' },
    kk: { label: 'Өзара байланыс', tagline: 'Бәрі өзара байланысты және кездейсоқ емес екенін көреді.' },
    en: { label: 'Seeing the links', tagline: 'Sees how everything is connected and happens for a reason.' },
  },
  Consistency: {
    ru: { label: 'Справедливость', tagline: 'Относится ко всем одинаково и ценит ясные, честные правила.' },
    kk: { label: 'Әділдік', tagline: 'Барлығына бірдей қарайды және анық, әділ ережелерді бағалайды.' },
    en: { label: 'Keeping it fair', tagline: 'Treats everyone the same and values clear, fair rules.' },
  },
  Context: {
    ru: { label: 'Контекст', tagline: 'Понимает настоящее, изучая, как всё к нему пришло.' },
    kk: { label: 'Контекст', tagline: 'Бүгінгіні оның қалай пайда болғанын зерттеу арқылы түсінеді.' },
    en: { label: 'Learning from the past', tagline: 'Understands the present by studying how it came to be.' },
  },
  Deliberative: {
    ru: { label: 'Осмотрительность', tagline: 'Тщательно обдумывает решения и замечает риски раньше других.' },
    kk: { label: 'Сақтық', tagline: 'Шешімдерді мұқият ойластырып, тәуекелді басқалардан бұрын байқайды.' },
    en: { label: 'Thinking it through', tagline: 'Weighs decisions carefully and spots risks before others do.' },
  },
  Developer: {
    ru: { label: 'Развитие других', tagline: 'Видит потенциал в людях и радуется каждому их шагу вперёд.' },
    kk: { label: 'Басқаларды дамыту', tagline: 'Адамдардағы әлеуетті көріп, олардың әр жетістігіне қуанады.' },
    en: { label: 'Growing others', tagline: 'Sees potential in people and enjoys every step of their growth.' },
  },
  Discipline: {
    ru: { label: 'Дисциплина', tagline: 'Любит порядок, режим и структуру — и создаёт их там, где их нет.' },
    kk: { label: 'Тәртіп', tagline: 'Тәртіп пен құрылымды жақсы көреді және жоқ жерде оны жасайды.' },
    en: { label: 'Building structure', tagline: 'Loves routine and order — and creates it where it is missing.' },
  },
  Empathy: {
    ru: { label: 'Эмпатия', tagline: 'Чувствует, что переживают другие, и смотрит на мир их глазами.' },
    kk: { label: 'Эмпатия', tagline: 'Басқалардың сезімін түсініп, әлемге солардың көзімен қарайды.' },
    en: { label: 'Feeling with others', tagline: 'Senses what others feel and sees the world through their eyes.' },
  },
  Focus: {
    ru: { label: 'Фокус', tagline: 'Ставит направление, расставляет приоритеты и не сворачивает с курса.' },
    kk: { label: 'Фокус', tagline: 'Бағыт белгілеп, басымдықтарды анықтайды және жолдан таймайды.' },
    en: { label: 'Staying on course', tagline: 'Sets a direction, prioritises and stays on track.' },
  },
  Futuristic: {
    ru: { label: 'Взгляд в будущее', tagline: 'Вдохновляется тем, каким может стать мир, и заражает этим других.' },
    kk: { label: 'Болашаққа көзқарас', tagline: 'Әлемнің қандай болуы мүмкін екенінен шабыт алып, өзгелерді де шабыттандырады.' },
    en: { label: 'Seeing what could be', tagline: 'Inspired by what the future could hold — and inspires others with it.' },
  },
  Harmony: {
    ru: { label: 'Гармония', tagline: 'Ищет согласие и общую почву вместо конфликта.' },
    kk: { label: 'Үйлесім', tagline: 'Жанжалдың орнына келісім мен ортақ шешім іздейді.' },
    en: { label: 'Finding common ground', tagline: 'Looks for agreement and common ground instead of conflict.' },
  },
  Ideation: {
    ru: { label: 'Генерация идей', tagline: 'Увлечён идеями и находит связи между, казалось бы, далёкими вещами.' },
    kk: { label: 'Идея табу', tagline: 'Идеяларға құмар, бір-бірінен алыс нәрселердің байланысын табады.' },
    en: { label: 'Generating ideas', tagline: 'Fascinated by ideas and links between things that seem unrelated.' },
  },
  Includer: {
    ru: { label: 'Вовлечение', tagline: 'Замечает тех, кто остался в стороне, и делает их частью группы.' },
    kk: { label: 'Барлығын қамту', tagline: 'Шетте қалғандарды байқап, оларды топқа қосады.' },
    en: { label: 'Bringing people in', tagline: 'Notices who is left out and makes them part of the group.' },
  },
  Individualization: {
    ru: { label: 'Индивидуальный подход', tagline: 'Видит уникальность каждого человека и знает, как с ним работать.' },
    kk: { label: 'Жеке тәсіл', tagline: 'Әр адамның ерекшелігін көріп, онымен қалай жұмыс істеу керегін біледі.' },
    en: { label: 'Seeing the individual', tagline: 'Sees what makes each person unique and how to work with them.' },
  },
  Input: {
    ru: { label: 'Сбор знаний', tagline: 'Любознателен и собирает факты, идеи и полезные вещи «на потом».' },
    kk: { label: 'Ақпарат жинау', tagline: 'Әуесқой, деректер мен идеяларды «кейінге» жинап жүреді.' },
    en: { label: 'Collecting knowledge', tagline: 'Curious, and collects facts, ideas and resources for later.' },
  },
  Intellection: {
    ru: { label: 'Мыслитель', tagline: 'Любит размышлять, анализировать себя и вести глубокие разговоры.' },
    kk: { label: 'Ойшыл', tagline: 'Ойлануды, өзін талдауды және терең әңгімені жақсы көреді.' },
    en: { label: 'Thinking deeply', tagline: 'Enjoys thinking, reflection and deep conversations.' },
  },
  Learner: {
    ru: { label: 'Жажда знаний', tagline: 'Любит сам процесс обучения и постоянно растёт.' },
    kk: { label: 'Білімге құштарлық', tagline: 'Оқу үдерісінің өзін жақсы көріп, үнемі өседі.' },
    en: { label: 'Loving to learn', tagline: 'Loves the process of learning itself and keeps growing.' },
  },
  Maximizer: {
    ru: { label: 'Совершенствование', tagline: 'Превращает хорошее в превосходное, опираясь на сильные стороны.' },
    kk: { label: 'Жетілдіру', tagline: 'Күшті жақтарға сүйеніп, жақсыны үздікке айналдырады.' },
    en: { label: 'From good to great', tagline: 'Turns good into excellent by building on strengths.' },
  },
  Positivity: {
    ru: { label: 'Позитив', tagline: 'Приносит энергию и энтузиазм, которые поднимают настроение всем.' },
    kk: { label: 'Позитив', tagline: 'Айналасындағылардың көңілін көтеретін қуат пен шабыт әкеледі.' },
    en: { label: 'Lifting the mood', tagline: 'Brings energy and enthusiasm that lift the whole room.' },
  },
  Relator: {
    ru: { label: 'Близкие отношения', tagline: 'Ценит глубокие, доверительные отношения с близкими людьми.' },
    kk: { label: 'Жақын қарым-қатынас', tagline: 'Жақын адамдармен терең, сенімді қарым-қатынасты бағалайды.' },
    en: { label: 'Close relationships', tagline: 'Values deep, trusting relationships with people they know well.' },
  },
  Responsibility: {
    ru: { label: 'Ответственность', tagline: 'Держит каждое обещание и отвечает за результат до конца.' },
    kk: { label: 'Жауапкершілік', tagline: 'Әр уәдесін орындап, нәтиже үшін соңына дейін жауап береді.' },
    en: { label: 'Owning the result', tagline: 'Keeps every promise and owns the result to the end.' },
  },
  Restorative: {
    ru: { label: 'Решение проблем', tagline: 'Любит находить, что сломано, и чинить это.' },
    kk: { label: 'Мәселені шешу', tagline: 'Ненің бұзылғанын тауып, оны жөндегенді ұнатады.' },
    en: { label: 'Fixing problems', tagline: 'Loves finding what is broken and fixing it.' },
  },
  'Self-Assurance': {
    ru: { label: 'Уверенность в себе', tagline: 'Доверяет своему суждению и внутреннему компасу.' },
    kk: { label: 'Өзіне сенім', tagline: 'Өз пайымына және ішкі компасына сенеді.' },
    en: { label: 'Inner compass', tagline: 'Trusts their own judgement and inner compass.' },
  },
  Significance: {
    ru: { label: 'Значимость', tagline: 'Хочет, чтобы его вклад был заметен и важен для других.' },
    kk: { label: 'Маңыздылық', tagline: 'Өз үлесінің көрінуін және басқалар үшін маңызды болуын қалайды.' },
    en: { label: 'Making a mark', tagline: 'Wants their contribution to be seen and to matter to others.' },
  },
  Strategic: {
    ru: { label: 'Стратегия', tagline: 'Быстро видит закономерности и разные пути, выбирает лучший.' },
    kk: { label: 'Стратегия', tagline: 'Заңдылықтар мен түрлі жолдарды тез көріп, ең жақсысын таңдайды.' },
    en: { label: 'Choosing the path', tagline: 'Quickly sees patterns and options and picks the best way forward.' },
  },
  Woo: {
    ru: { label: 'Обаяние', tagline: 'Любит знакомиться с новыми людьми и располагать их к себе.' },
    kk: { label: 'Баурап алу', tagline: 'Жаңа адамдармен танысып, оларды өзіне тартуды жақсы көреді.' },
    en: { label: 'Winning others over', tagline: 'Loves meeting new people and winning them over.' },
  },
};

/** Domain names and explanations. Names stay in English, as in Gallup reports. */
export const DOMAIN_TEXT: Record<'executing' | 'influencing' | 'relationship' | 'strategic', { title: string; text: Record<Lang, string> }> = {
  executing: {
    title: 'Executing',
    text: {
      ru: 'Таланты исполнения: умение превращать планы в результат, доводить дела до конца и делать это качественно.',
      kk: 'Орындау таланттары: жоспарды нәтижеге айналдырып, істі соңына дейін сапалы жеткізу.',
      en: 'Talents for making things happen: turning plans into results and finishing work well.',
    },
  },
  influencing: {
    title: 'Influencing',
    text: {
      ru: 'Таланты влияния: умение брать инициативу, говорить, убеждать и вести команду за собой.',
      kk: 'Ықпал ету таланттары: бастама көтеріп, сөйлеп, сендіріп, команданы соңынан ерту.',
      en: 'Talents for taking charge: speaking up, persuading and helping the team be heard.',
    },
  },
  relationship: {
    title: 'Relationship building',
    text: {
      ru: 'Таланты отношений: умение сплачивать людей и делать команду сильнее суммы её участников.',
      kk: 'Қарым-қатынас таланттары: адамдарды біріктіріп, команданы мүшелерінің қосындысынан күшті ету.',
      en: 'Talents for holding people together and making a team more than the sum of its parts.',
    },
  },
  strategic: {
    title: 'Strategic thinking',
    text: {
      ru: 'Таланты мышления: умение собирать и анализировать информацию, видеть будущее и принимать лучшие решения.',
      kk: 'Стратегиялық ойлау таланттары: ақпаратты жинап, талдап, болашақты көріп, ең дұрыс шешім қабылдау.',
      en: 'Talents for absorbing and analysing information to see ahead and make better decisions.',
    },
  },
};

/** UI strings for talent pages and grids. */
export const TALENT_UI: Record<Lang, Record<'about' | 'shows' | 'actions' | 'watch' | 'team' | 'domain' | 'others' | 'yourRank' | 'all' | 'top10' | 'rank' | 'read', string>> = {
  ru: {
    about: 'Что это за талант', shows: 'Как он проявляется', actions: 'Как его развивать', watch: 'На что обратить внимание',
    team: 'В команде', domain: 'Домен', others: 'Другие таланты домена', yourRank: 'Твоё место', all: 'Все 34 таланта',
    top10: 'Топ-10 выделен цветом', rank: 'место', read: 'Подробнее',
  },
  kk: {
    about: 'Бұл қандай талант', shows: 'Қалай көрінеді', actions: 'Қалай дамытуға болады', watch: 'Неге назар аудару керек',
    team: 'Командада', domain: 'Домен', others: 'Доменнің басқа таланттары', yourRank: 'Сенің орның', all: 'Барлық 34 талант',
    top10: 'Үздік 10 талант түспен белгіленген', rank: 'орын', read: 'Толығырақ',
  },
  en: {
    about: 'About this talent', shows: 'How it shows up', actions: 'How to develop it', watch: 'Watch out for',
    team: 'In a team', domain: 'Domain', others: 'Other talents in this domain', yourRank: 'Your rank', all: 'All 34 talents',
    top10: 'Top 10 are highlighted', rank: 'rank', read: 'Read more',
  },
};

/** Renders the same text in three languages; CSS shows the selected one. */
export function tri(text: Record<Lang, string>, esc: (s: string) => string = (s) => s): string {
  return (['ru', 'kk', 'en'] as const).map((l) => `<span data-l="${l}">${esc(text[l])}</span>`).join('');
}
