// MBTI explained letter by letter — four scales, eight letters, three languages.
// We deliberately do not describe the 16 types as personalities: a student reads
// the four letters of their type and understands each preference on its own.
// Original DLS Compass texts.
import type { Lang } from './talents/short.ts';

type Tri = Record<Lang, string>;
export type Letter = 'E' | 'I' | 'S' | 'N' | 'T' | 'F' | 'J' | 'P';

export interface LetterLong { about: string; shows: string[]; study: string[]; watch: string[]; team: string }

export interface LetterInfo {
  letter: Letter;
  axis: 0 | 1 | 2 | 3;
  name: string;
  label: Tri;
  tagline: Tri;
  long: Record<Lang, LetterLong>;
}

export interface Scale {
  id: 'energy' | 'perception' | 'decisions' | 'lifestyle';
  letters: [Letter, Letter];
  color: string;
  soft: string;
  title: Tri;
  question: Tri;
}

export const SCALES: readonly Scale[] = [
  { id: 'energy', letters: ['E', 'I'], color: '#2F60DA', soft: '#E8EEFC',
    title: { ru: 'Энергия', kk: 'Қуат', en: 'Energy' },
    question: { ru: 'Откуда ты берёшь энергию?', kk: 'Қуатты қайдан аласың?', en: 'Where do you get your energy?' } },
  { id: 'perception', letters: ['S', 'N'], color: '#7A4BC4', soft: '#F1EAFB',
    title: { ru: 'Восприятие', kk: 'Қабылдау', en: 'Perception' },
    question: { ru: 'Как ты замечаешь информацию?', kk: 'Ақпаратты қалай байқайсың?', en: 'How do you take in information?' } },
  { id: 'decisions', letters: ['T', 'F'], color: '#2F9E6A', soft: '#E7F5EE',
    title: { ru: 'Решения', kk: 'Шешім', en: 'Decisions' },
    question: { ru: 'На что ты опираешься в решениях?', kk: 'Шешім қабылдағанда неге сүйенесің?', en: 'What do you rely on when you decide?' } },
  { id: 'lifestyle', letters: ['J', 'P'], color: '#E0702A', soft: '#FDEFE6',
    title: { ru: 'Образ жизни', kk: 'Өмір салты', en: 'Lifestyle' },
    question: { ru: 'Как ты организуешь дела?', kk: 'Істеріңді қалай ұйымдастырасың?', en: 'How do you organise your life?' } },
];

export const LETTERS: Record<Letter, LetterInfo> = {
  E: {
    letter: 'E', axis: 0, name: 'Extraversion',
    label: { ru: 'Экстраверсия', kk: 'Экстраверсия', en: 'Extraversion' },
    tagline: {
      ru: 'Энергия приходит от людей, общения и действий вокруг.',
      kk: 'Қуат адамдардан, қарым-қатынастан және айналадағы әрекеттен келеді.',
      en: 'Energy comes from people, conversation and action around you.',
    },
    long: {
      ru: {
        about: 'Ты заряжаешься, когда вокруг люди и движение. Мысли становятся яснее, когда ты проговариваешь их вслух. Долгая тишина и одиночество скорее утомляют, чем помогают. Это не значит, что ты громкий: это значит, что внешний мир даёт тебе силы.',
        shows: ['Думаешь вслух и лучше понимаешь тему в обсуждении.', 'Легко начинаешь разговор с новыми людьми.', 'После дня в одиночестве хочется к друзьям.'],
        study: ['Учись в паре или в группе: объясняй тему другим.', 'Готовься к экзаменам через обсуждение и вопросы вслух.', 'Выбирай проекты с командой, выступлениями и событиями.'],
        watch: ['Давай другим договорить — не все думают так же быстро вслух.', 'Оставляй время на спокойное обдумывание перед важным решением.'],
        team: 'Запускает обсуждение, связывает людей и приносит энергию.',
      },
      kk: {
        about: 'Айналаңда адамдар мен қозғалыс болғанда қуаттанасың. Ойыңды дауыстап айтқанда ол анығырақ болады. Ұзақ тыныштық пен жалғыздық көмектескеннен гөрі шаршатады. Бұл сенің шулы екеніңді білдірмейді: сыртқы әлем саған күш береді деген сөз.',
        shows: ['Дауыстап ойлайсың және тақырыпты талқылауда жақсы түсінесің.', 'Жаңа адамдармен әңгімені оңай бастайсың.', 'Жалғыз өткен күннен кейін достарыңа барғың келеді.'],
        study: ['Жұппен немесе топпен оқы: тақырыпты басқаларға түсіндір.', 'Емтиханға талқылау мен дауыстап сұрақ қою арқылы дайындал.', 'Командасы, сөз сөйлеуі мен іс-шаралары бар жобаларды таңда.'],
        watch: ['Басқаларға сөзін аяқтауға мүмкіндік бер — бәрі бірдей тез ойламайды.', 'Маңызды шешім алдында сабырлы ойлануға уақыт қалдыр.'],
        team: 'Талқылауды бастап, адамдарды байланыстырып, қуат әкеледі.',
      },
      en: {
        about: 'You recharge when there are people and movement around you. Your thoughts get clearer when you say them out loud. Long silence and time alone tire you more than they help. It does not mean you are loud — it means the outside world gives you energy.',
        shows: ['You think out loud and understand a topic better in discussion.', 'You start conversations with new people easily.', 'After a day alone you want to see friends.'],
        study: ['Study in pairs or groups: explain the topic to others.', 'Prepare for exams by discussing and asking questions out loud.', 'Choose projects with teamwork, presentations and events.'],
        watch: ['Let others finish — not everyone thinks out loud as fast.', 'Leave quiet time to reflect before an important decision.'],
        team: 'Starts the discussion, connects people and brings energy.',
      },
    },
  },
  I: {
    letter: 'I', axis: 0, name: 'Introversion',
    label: { ru: 'Интроверсия', kk: 'Интроверсия', en: 'Introversion' },
    tagline: {
      ru: 'Энергия приходит изнутри — из размышлений и спокойного времени.',
      kk: 'Қуат іштен келеді — ойланудан және тыныш уақыттан.',
      en: 'Energy comes from within — from reflection and quiet time.',
    },
    long: {
      ru: {
        about: 'Ты восстанавливаешься в тишине и наедине с мыслями. Сначала обдумываешь, потом говоришь, поэтому твои ответы взвешенные. Большие шумные компании утомляют, даже если тебе в них хорошо. Это не застенчивость: это способ, которым ты набираешь силы.',
        shows: ['Тебе нужно время подумать, прежде чем ответить.', 'Предпочитаешь разговор один на один большой компании.', 'После насыщенного дня хочется побыть одному.'],
        study: ['Учись в тихом месте и давай себе время разобраться самому.', 'Готовь ответы и выступления заранее — письменно.', 'Выбирай глубокие индивидуальные проекты и исследования.'],
        watch: ['Делись мыслями, даже если они ещё не идеальны: их ждут.', 'Не отказывайся от выступлений — подготовка делает тебя сильным спикером.'],
        team: 'Обдумывает глубоко, замечает детали и приносит взвешенные решения.',
      },
      kk: {
        about: 'Сен тыныштықта және ойларыңмен оңаша қалғанда қалпына келесің. Алдымен ойланып, содан кейін сөйлейсің, сондықтан жауаптарың салмақты. Үлкен шулы топтар, тіпті саған ұнаса да, шаршатады. Бұл ұялшақтық емес: сенің күш жинау тәсілің.',
        shows: ['Жауап бермес бұрын ойлануға уақыт керек.', 'Үлкен топтан гөрі бетпе-бет әңгімені қалайсың.', 'Қарбалас күннен кейін жалғыз болғың келеді.'],
        study: ['Тыныш жерде оқы және өзің түсінуге уақыт бер.', 'Жауаптар мен сөздерді алдын ала жазбаша дайында.', 'Терең жеке жобалар мен зерттеулерді таңда.'],
        watch: ['Ойың мінсіз болмаса да, бөліс: оны күтеді.', 'Сөз сөйлеуден бас тартпа — дайындық сені мықты спикер етеді.'],
        team: 'Терең ойланып, детальдарды байқап, салмақты шешім әкеледі.',
      },
      en: {
        about: 'You recharge in quiet and alone with your thoughts. You think first and speak later, so your answers are considered. Big noisy groups tire you, even when you enjoy them. It is not shyness — it is how you build up your energy.',
        shows: ['You need time to think before you answer.', 'You prefer one-to-one conversations to big groups.', 'After a busy day you want some time alone.'],
        study: ['Study in a quiet place and give yourself time to work things out.', 'Prepare answers and talks in advance, in writing.', 'Choose deep individual projects and research.'],
        watch: ['Share your thoughts even before they are perfect — people want to hear them.', 'Do not avoid presentations: preparation makes you a strong speaker.'],
        team: 'Thinks deeply, notices details and brings considered decisions.',
      },
    },
  },
  S: {
    letter: 'S', axis: 1, name: 'Sensing',
    label: { ru: 'Ощущение', kk: 'Сезіну', en: 'Sensing' },
    tagline: {
      ru: 'Замечаешь факты, детали и то, что можно проверить на практике.',
      kk: 'Фактілерді, детальдарды және тәжірибеде тексеруге болатынды байқайсың.',
      en: 'You notice facts, details and what can be checked in practice.',
    },
    long: {
      ru: {
        about: 'Ты опираешься на то, что видно, слышно и проверено опытом. Тебе важны конкретные факты, примеры и пошаговые инструкции. Ты замечаешь детали, которые другие пропускают, и доверяешь тому, что уже работает.',
        shows: ['Просишь конкретный пример, а не общую идею.', 'Замечаешь ошибки и мелкие детали.', 'Любишь понятные инструкции и практические задания.'],
        study: ['Начинай с примеров и задач, потом переходи к теории.', 'Делай конспекты по шагам и с конкретными фактами.', 'Выбирай лабораторные, практику и проекты с реальным результатом.'],
        watch: ['Иногда стоит отойти от деталей и посмотреть на общую картину.', 'Новые идеи бывают полезны, даже если их ещё никто не проверял.'],
        team: 'Возвращает команду к реальности: факты, сроки, детали.',
      },
      kk: {
        about: 'Сен көрінетін, естілетін және тәжірибеде тексерілген нәрсеге сүйенесің. Саған нақты фактілер, мысалдар және қадамдық нұсқаулар маңызды. Басқалар байқамайтын детальдарды көресің және жұмыс істеп тұрған нәрсеге сенесің.',
        shows: ['Жалпы идеяның орнына нақты мысал сұрайсың.', 'Қателер мен ұсақ детальдарды байқайсың.', 'Түсінікті нұсқаулар мен практикалық тапсырмаларды ұнатасың.'],
        study: ['Мысалдар мен есептерден баста, содан кейін теорияға көш.', 'Конспектіні қадаммен және нақты фактілермен жаз.', 'Зертханалық жұмыстарды, практиканы және нақты нәтижесі бар жобаларды таңда.'],
        watch: ['Кейде детальдардан шегініп, жалпы көрініске қарау керек.', 'Жаңа идеялар әлі ешкім тексермесе де пайдалы болуы мүмкін.'],
        team: 'Команданы шындыққа қайтарады: фактілер, мерзімдер, детальдар.',
      },
      en: {
        about: 'You rely on what can be seen, heard and proven by experience. Concrete facts, examples and step-by-step instructions matter to you. You notice details others miss and trust what already works.',
        shows: ['You ask for a concrete example rather than a general idea.', 'You spot mistakes and small details.', 'You like clear instructions and practical tasks.'],
        study: ['Start with examples and problems, then move to theory.', 'Write notes step by step with concrete facts.', 'Choose labs, practice and projects with real results.'],
        watch: ['Sometimes step back from the details to see the big picture.', 'New ideas can be useful even if nobody has tested them yet.'],
        team: 'Brings the team back to reality: facts, deadlines, details.',
      },
    },
  },
  N: {
    letter: 'N', axis: 1, name: 'Intuition',
    label: { ru: 'Интуиция', kk: 'Интуиция', en: 'Intuition' },
    tagline: {
      ru: 'Замечаешь смыслы, связи и возможности — то, что может быть.',
      kk: 'Мағыналарды, байланыстарды және мүмкіндіктерді — не болуы мүмкін екенін байқайсың.',
      en: 'You notice meanings, connections and possibilities — what could be.',
    },
    long: {
      ru: {
        about: 'Ты видишь не только факты, но и то, что за ними стоит: закономерности, смыслы, будущие возможности. Тебе интересно «почему» и «что если». Ты быстро схватываешь общую идею и любишь новое, даже если оно пока не проверено.',
        shows: ['Сначала хочешь понять общую идею, потом детали.', 'Часто спрашиваешь «а что если…?».', 'Скучаешь от однообразной рутинной работы.'],
        study: ['Начинай с общей картины: схема темы, главный вопрос.', 'Связывай новое с тем, что уже знаешь, — майнд-карты подходят идеально.', 'Выбирай исследования, изобретательские и творческие проекты.'],
        watch: ['Проверяй детали: великая идея падает из-за мелкой ошибки.', 'Доводи начатое до конца, прежде чем увлечься новым.'],
        team: 'Приносит идеи и видение того, куда можно двигаться.',
      },
      kk: {
        about: 'Сен тек фактілерді ғана емес, олардың артындағыны да көресің: заңдылықтарды, мағыналарды, болашақ мүмкіндіктерді. Саған «неге» және «егер … болса ше» қызық. Жалпы идеяны тез түсініп, әлі тексерілмесе де жаңа нәрсені ұнатасың.',
        shows: ['Алдымен жалпы идеяны, содан кейін детальдарды түсінгің келеді.', '«Егер … болса ше?» деп жиі сұрайсың.', 'Бірсарынды жұмыс жалықтырады.'],
        study: ['Жалпы көріністен баста: тақырыптың сызбасы, басты сұрақ.', 'Жаңаны бұрыннан білетініңмен байланыстыр — ой карталары өте жақсы келеді.', 'Зерттеулерді, өнертапқыштық және шығармашылық жобаларды таңда.'],
        watch: ['Детальдарды тексер: керемет идея ұсақ қатеден құлауы мүмкін.', 'Жаңаға қызықпас бұрын бастағаныңды аяқта.'],
        team: 'Идеялар мен қайда жылжуға болатыны туралы көзқарас әкеледі.',
      },
      en: {
        about: 'You see not only the facts but what stands behind them: patterns, meanings, future possibilities. You are curious about "why" and "what if". You grasp the big idea quickly and like new things even before they are proven.',
        shows: ['You want the big idea first and the details later.', 'You often ask "what if…?".', 'Repetitive routine work bores you.'],
        study: ['Start with the big picture: a map of the topic, the main question.', 'Connect new material to what you know — mind maps work well.', 'Choose research, inventive and creative projects.'],
        watch: ['Check the details: a great idea can fail on a small mistake.', 'Finish what you started before jumping to something new.'],
        team: 'Brings ideas and a vision of where to go next.',
      },
    },
  },
  T: {
    letter: 'T', axis: 2, name: 'Thinking',
    label: { ru: 'Мышление', kk: 'Ойлау', en: 'Thinking' },
    tagline: {
      ru: 'В решениях опираешься на логику, факты и честные критерии.',
      kk: 'Шешім қабылдағанда логикаға, фактілерге және әділ критерийлерге сүйенесің.',
      en: 'You decide with logic, facts and fair criteria.',
    },
    long: {
      ru: {
        about: 'Принимая решение, ты ищешь самый логичный и справедливый вариант. Тебе важно, чтобы правило работало одинаково для всех, а аргументы были проверяемыми. Ты можешь спокойно критиковать идею, отделяя её от человека.',
        shows: ['Спрашиваешь «а это логично?» и ищешь слабое место в аргументе.', 'Предпочитаешь честную обратную связь, даже если она резкая.', 'Решаешь задачи, сравнивая плюсы и минусы.'],
        study: ['Разбирай тему через причины, следствия и доказательства.', 'Сравнивай варианты в таблицах «за и против».', 'Выбирай задачи с чёткими критериями: математика, программирование, дебаты.'],
        watch: ['Думай и о том, как решение почувствуют люди.', 'Начинай критику с того, что получилось хорошо.'],
        team: 'Проверяет логику плана и помогает принимать объективные решения.',
      },
      kk: {
        about: 'Шешім қабылдағанда ең логикалық әрі әділ нұсқаны іздейсің. Ереженің барлығына бірдей жұмыс істегені және дәлелдердің тексерілетіні маңызды. Идеяны адамнан бөліп, сабырмен сынай аласың.',
        shows: ['«Бұл логикалық па?» деп сұрап, дәлелдің әлсіз жерін іздейсің.', 'Қатаң болса да, адал кері байланысты қалайсың.', 'Есептерді артықшылықтары мен кемшіліктерін салыстырып шешесің.'],
        study: ['Тақырыпты себеп, салдар және дәлел арқылы талда.', 'Нұсқаларды «иә/жоқ» кестесінде салыстыр.', 'Нақты критерийлері бар тапсырмаларды таңда: математика, бағдарламалау, дебат.'],
        watch: ['Шешімді адамдар қалай сезінетінін де ойла.', 'Сынды жақсы шыққан нәрседен баста.'],
        team: 'Жоспардың логикасын тексеріп, объективті шешім қабылдауға көмектеседі.',
      },
      en: {
        about: 'When you decide, you look for the most logical and fair option. You want rules to work the same for everyone and arguments to be testable. You can criticise an idea calmly, separating it from the person.',
        shows: ['You ask "is this logical?" and look for the weak point in an argument.', 'You prefer honest feedback, even when it is blunt.', 'You solve problems by comparing pros and cons.'],
        study: ['Work through a topic by causes, effects and evidence.', 'Compare options in pros-and-cons tables.', 'Choose tasks with clear criteria: maths, programming, debate.'],
        watch: ['Also think about how people will feel about the decision.', 'Start criticism with what went well.'],
        team: 'Checks the logic of the plan and helps the team decide objectively.',
      },
    },
  },
  F: {
    letter: 'F', axis: 2, name: 'Feeling',
    label: { ru: 'Чувство', kk: 'Сезім', en: 'Feeling' },
    tagline: {
      ru: 'В решениях опираешься на ценности и на то, как это отразится на людях.',
      kk: 'Шешім қабылдағанда құндылықтарға және оның адамдарға қалай әсер ететініне сүйенесің.',
      en: 'You decide by values and by how the choice affects people.',
    },
    long: {
      ru: {
        about: 'Принимая решение, ты думаешь о людях и о том, что для тебя по-настоящему важно. Ты чувствуешь атмосферу в группе и стремишься к согласию. Это не значит, что ты нелогичен: просто ценности и отношения для тебя — тоже веские аргументы.',
        shows: ['Замечаешь, когда кому-то в группе неуютно.', 'Тебе трудно делать то, что противоречит твоим ценностям.', 'Хвалишь и поддерживаешь других.'],
        study: ['Ищи, зачем тема нужна людям и как она связана с жизнью.', 'Учись в дружной атмосфере, с поддержкой и обратной связью.', 'Выбирай проекты с пользой для людей: волонтёрство, социальные инициативы.'],
        watch: ['Говори о несогласии прямо — честность тоже забота.', 'Не принимай критику идеи как критику себя.'],
        team: 'Держит команду вместе и следит, чтобы решения были человечными.',
      },
      kk: {
        about: 'Шешім қабылдағанда адамдар туралы және сен үшін шынымен маңызды нәрсе туралы ойлайсың. Топтағы ахуалды сезіп, келісімге ұмтыласың. Бұл логикасыз екеніңді білдірмейді: құндылықтар мен қарым-қатынас та сен үшін салмақты дәлел.',
        shows: ['Топта біреудің жайсыз екенін байқайсың.', 'Құндылықтарыңа қайшы нәрсені істеу саған қиын.', 'Басқаларды мақтап, қолдайсың.'],
        study: ['Тақырыптың адамдарға не үшін керек екенін және өмірмен байланысын ізде.', 'Қолдау мен кері байланысы бар достық ортада оқы.', 'Адамдарға пайдалы жобаларды таңда: еріктілік, әлеуметтік бастамалар.'],
        watch: ['Келіспеушілікті тура айт — адалдық та қамқорлық.', 'Идеяны сынауды өзіңді сынау деп қабылдама.'],
        team: 'Команданы біріктіріп, шешімдердің адамгершілікті болуын қадағалайды.',
      },
      en: {
        about: 'When you decide, you think about people and about what truly matters to you. You sense the mood of a group and look for agreement. It does not mean you are illogical — values and relationships are strong arguments for you too.',
        shows: ['You notice when someone in the group feels uncomfortable.', 'It is hard for you to act against your values.', 'You praise and support others.'],
        study: ['Look for why a topic matters to people and how it links to life.', 'Study in a friendly setting with support and feedback.', 'Choose projects that help people: volunteering, social initiatives.'],
        watch: ['Say when you disagree — honesty is a form of care.', 'Do not take criticism of an idea as criticism of you.'],
        team: 'Holds the team together and keeps decisions humane.',
      },
    },
  },
  J: {
    letter: 'J', axis: 3, name: 'Judging',
    label: { ru: 'Планирование', kk: 'Жоспарлау', en: 'Judging' },
    tagline: {
      ru: 'Любишь план, порядок и когда дела закрыты вовремя.',
      kk: 'Жоспарды, тәртіпті және істердің уақытында аяқталғанын ұнатасың.',
      en: 'You like a plan, order and getting things closed on time.',
    },
    long: {
      ru: {
        about: 'Тебе спокойнее, когда есть план и понятно, что и когда делать. Ты любишь принимать решения и закрывать задачи, а не держать их открытыми. Сроки для тебя — ориентир, а не угроза. Слово «Judging» здесь значит «решать и организовывать», а не «осуждать».',
        shows: ['Составляешь списки дел и расписание.', 'Делаешь задания заранее, а не в последний вечер.', 'Внезапные изменения планов раздражают.'],
        study: ['Составь план подготовки к экзамену по дням.', 'Разбивай большие проекты на этапы со сроками в разделе «Цели».', 'Используй чек-листы — ты любишь отмечать сделанное.'],
        watch: ['Оставляй в плане место для неожиданностей.', 'Иногда лучше подождать с решением и собрать больше вариантов.'],
        team: 'Организует работу, ставит сроки и доводит проект до конца.',
      },
      kk: {
        about: 'Жоспар болып, нені қашан істеу керегі түсінікті болғанда саған тынышырақ. Тапсырмаларды ашық қалдырғаннан гөрі шешім қабылдап, аяқтағанды ұнатасың. Мерзім сен үшін қауіп емес, бағдар. Мұндағы «Judging» сөзі «соттау» емес, «шешу және ұйымдастыру» дегенді білдіреді.',
        shows: ['Істер тізімі мен кесте құрасың.', 'Тапсырмаларды соңғы кешке емес, алдын ала орындайсың.', 'Жоспардың кенет өзгеруі тітіркендіреді.'],
        study: ['Емтиханға дайындықты күндерге бөліп жоспарла.', 'Үлкен жобаларды «Мақсаттар» бөлімінде мерзімі бар кезеңдерге бөл.', 'Чек-парақтарды қолдан — орындалғанды белгілегенді ұнатасың.'],
        watch: ['Жоспарда күтпеген жағдайларға орын қалдыр.', 'Кейде шешімді күтіп, көбірек нұсқа жинаған жақсы.'],
        team: 'Жұмысты ұйымдастырып, мерзім қойып, жобаны соңына дейін жеткізеді.',
      },
      en: {
        about: 'You feel calmer when there is a plan and it is clear what to do and when. You like making decisions and closing tasks rather than keeping them open. Deadlines are a guide for you, not a threat. "Judging" here means deciding and organising — not judging people.',
        shows: ['You make to-do lists and schedules.', 'You do assignments early, not the night before.', 'Sudden changes of plan annoy you.'],
        study: ['Plan exam preparation day by day.', 'Break big projects into stages with deadlines in the Goals section.', 'Use checklists — you enjoy ticking things off.'],
        watch: ['Leave room in the plan for surprises.', 'Sometimes it is better to wait and gather more options before deciding.'],
        team: 'Organises the work, sets deadlines and brings the project home.',
      },
    },
  },
  P: {
    letter: 'P', axis: 3, name: 'Perceiving',
    label: { ru: 'Гибкость', kk: 'Икемділік', en: 'Perceiving' },
    tagline: {
      ru: 'Любишь гибкость, открытые варианты и решения по ходу дела.',
      kk: 'Икемділікті, ашық нұсқаларды және жол-жөнекей шешім қабылдауды ұнатасың.',
      en: 'You like flexibility, open options and deciding as you go.',
    },
    long: {
      ru: {
        about: 'Тебе комфортно, когда есть свобода выбора и можно менять план по ходу. Ты легко подстраиваешься под новое и часто находишь неожиданные решения. Дедлайн включает в тебе энергию. Это не лень: ты просто держишь варианты открытыми, пока не появится лучший.',
        shows: ['Начинаешь несколько дел одновременно.', 'Лучшие идеи приходят ближе к дедлайну.', 'Строгое расписание кажется скучным.'],
        study: ['Ставь себе маленькие промежуточные сроки, а не один большой.', 'Чередуй предметы и формат занятий, чтобы не заскучать.', 'Выбирай проекты, где нужна импровизация: хакатоны, дебаты, события.'],
        watch: ['Не оставляй всё на последнюю ночь: начни с первого маленького шага.', 'Закрывай одно дело, прежде чем открыть новое.'],
        team: 'Быстро адаптируется к переменам и находит неожиданные выходы.',
      },
      kk: {
        about: 'Таңдау еркіндігі болып, жоспарды жол-жөнекей өзгертуге болғанда саған ыңғайлы. Жаңаға оңай бейімделіп, күтпеген шешімдер табасың. Дедлайн саған қуат береді. Бұл жалқаулық емес: ең жақсысы табылғанша нұсқаларды ашық ұстайсың.',
        shows: ['Бірнеше істі қатар бастайсың.', 'Ең жақсы идеялар дедлайнға жақын келеді.', 'Қатаң кесте жалықтыратын сияқты.'],
        study: ['Бір үлкен мерзімнің орнына өзіңе шағын аралық мерзімдер қой.', 'Жалықпау үшін пәндер мен сабақ форматын ауыстырып отыр.', 'Импровизация керек жобаларды таңда: хакатон, дебат, іс-шаралар.'],
        watch: ['Бәрін соңғы түнге қалдырма: бірінші кішкентай қадамнан баста.', 'Жаңа іс ашпас бұрын біреуін аяқта.'],
        team: 'Өзгерістерге тез бейімделіп, күтпеген шешімдер табады.',
      },
      en: {
        about: 'You are comfortable when you have freedom of choice and can change the plan on the way. You adapt to new things easily and often find unexpected solutions. A deadline switches on your energy. It is not laziness — you keep options open until the best one appears.',
        shows: ['You start several things at once.', 'Your best ideas come close to the deadline.', 'A strict schedule feels boring.'],
        study: ['Set yourself small checkpoints instead of one big deadline.', 'Switch subjects and formats so you do not get bored.', 'Choose projects that need improvisation: hackathons, debates, events.'],
        watch: ['Do not leave everything for the last night — start with one small step.', 'Close one thing before opening another.'],
        team: 'Adapts to change quickly and finds unexpected ways out.',
      },
    },
  },
};

export const MBTI_UI: Record<Lang, Record<'about' | 'shows' | 'study' | 'watch' | 'team' | 'scale' | 'opposite' | 'yours' | 'builder' | 'builderHint', string>> = {
  ru: { about: 'Что значит эта буква', shows: 'Как это проявляется', study: 'Как тебе лучше учиться', watch: 'На что обратить внимание', team: 'В команде', scale: 'Шкала', opposite: 'Противоположная буква', yours: 'Твоя буква', builder: 'Собери свой тип', builderHint: 'Выбери по одной букве на каждой шкале — ниже появится объяснение твоего сочетания.' },
  kk: { about: 'Бұл әріп нені білдіреді', shows: 'Қалай көрінеді', study: 'Саған қалай оқыған жақсы', watch: 'Неге назар аудару керек', team: 'Командада', scale: 'Шкала', opposite: 'Қарама-қарсы әріп', yours: 'Сенің әрпің', builder: 'Өз типіңді құрастыр', builderHint: 'Әр шкаладан бір әріп таңда — төменде сенің үйлесіміңнің түсіндірмесі шығады.' },
  en: { about: 'What this letter means', shows: 'How it shows up', study: 'How you learn best', watch: 'Watch out for', team: 'In a team', scale: 'Scale', opposite: 'Opposite letter', yours: 'Your letter', builder: 'Build your type', builderHint: 'Pick one letter on each scale — the explanation of your combination appears below.' },
};

export const ALL_LETTERS: readonly Letter[] = ['E', 'I', 'S', 'N', 'T', 'F', 'J', 'P'];
export const letterSlug = (l: Letter) => l.toLowerCase();
export const oppositeOf = (l: Letter): Letter => {
  const s = SCALES[LETTERS[l].axis]!;
  return s.letters[0] === l ? s.letters[1] : s.letters[0];
};
