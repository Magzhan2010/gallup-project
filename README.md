# DLS Compass

Платформа развития учеников **Divergents Leadership School**: сильные стороны, портфолио, цели и путь к поступлению.

Developed by **Zhenis Magzhan** — Career Developer of Divergents Leadership School.

## Стек

- [Astro 5](https://astro.build) + TypeScript (strictest)
- Tailwind CSS 3
- Vercel (статические страницы + serverless `/api/submit`)

## Запуск

```bash
npm install
npm run dev        # http://localhost:4321
npm test           # тесты движка оценки (Node ≥ 22.18)
npm run check      # проверка типов Astro/TS
npm run build
```

Переменные окружения — см. `.env.example` (в Vercel: Settings → Environment Variables).

## Структура

```
src/
  config/site.ts            название продукта, школа, автор — меняется в одном месте
  layouts/  components/     общий каркас, шапка, футер, иконки
  pages/
    index.astro             лендинг платформы
    strengths.astro         модуль «Сильные стороны» (тест + результат)
    api/submit.ts           приём результата → Telegram
  lib/strengths/            движок оценки (scoring v3), темы и домены, парсер топ-5
  data/strengths/           банк из 200 пар с весами (генерируется research/build_v3.py)
  scripts/                  клиентская логика страниц
tests/                      node:test — совпадение с прежним движком, домены, парсер
research/                   офлайн-подбор весов (Python, numpy + scipy)
  build_v3.py  relabel_v3.py  data/pairs_original.json
  private/                  личные данные учеников — в .gitignore, не коммитить
```

## Пересчёт весов теста

```bash
cd research
python build_v3.py --check   # только оценка leave-one-out
python build_v3.py           # оценка + запись src/data/strengths/questions.json
```

Новых людей с официальным отчётом добавлять в `research/private/labeled_people.json`.
Текущая точность (leave-one-out, 11 человек): Spearman ρ = 0.61, топ-5 — 2.7 из 5.
