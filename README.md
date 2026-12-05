# DLS Compass

Платформа развития учеников **Divergents Leadership School**: сильные стороны, портфолио, цели и путь к поступлению.

Developed by **Zhenis Magzhan** — Career Developer of Divergents Leadership School.

## Стек

- [Astro 5](https://astro.build) + TypeScript (strictest)
- Tailwind CSS 3
- Supabase — Postgres, вход по email + паролю, Row Level Security
- Vercel (статические страницы + serverless `/api/submit`)

## Запуск

```bash
npm ci
npm run dev        # http://localhost:4321
npm test           # тесты движка оценки (Node 22.18+)
npm run check      # проверка типов Astro/TS
npm run build
```

Используй Node.js 22.18 или новее в ветке 22.x. Переменные окружения перечислены в `.env.example`.
Перед развёртыванием примени миграции из `supabase/migrations/` к проекту Supabase.

## Структура

```
src/
  config/site.ts            название продукта, школа, автор — меняется в одном месте
  layouts/  components/     общий каркас, шапка, футер, иконки
  pages/
    index.astro             лендинг платформы
    strengths.astro         модуль «Сильные стороны» (тест + результат, ?attempt=<id>)
    tests/                  раздел «Тесты»: Gallup, MBTI, Gardner (описание + ссылки)
    login.astro  me.astro   вход и личный кабинет
    admin.astro             кабинет учителя: ученики и результаты всех тестов
    admin/import.astro      импорт списка учеников, MBTI и Gardner (только admin)
    api/submit.ts           уведомление наставника в Telegram после входа
  lib/strengths/            движок оценки (scoring v3), темы и домены, парсер топ-5
  data/strengths/           банк из 200 пар с весами (генерируется research/build_v3.py)
  scripts/                  клиентская логика страниц
tests/                      node:test — совпадение с прежним движком, домены, парсер
research/                   офлайн-подбор весов (Python, numpy + scipy)
  build_v3.py  relabel_v3.py  data/pairs_original.json
  private/                  личные данные учеников — в .gitignore, не коммитить
```

## Аккаунты и роли

- Самостоятельной регистрации нет: аккаунты создаёт школа (Supabase → Authentication → Users → Add user, «Auto Confirm»).
- Список школы — таблица `members` (по email). Имя, класс и роль из неё автоматически переносятся в профиль,
  в том числе если ученика добавили в список раньше, чем создали аккаунт.
- Роли: `student` (по умолчанию), `teacher`, `admin`. Менять — через `/admin/import` (колонка role) или `members.role`.
- Ученик видит только свои данные; учитель и админ — всех учеников своей школы (`/admin`); писать данные может только админ.
- MBTI и Gardner — таблицы `mbti_results` и `gardner_results`, загружаются на `/admin/import` (CSV или вставка из Excel).

## Синхронизация с DLS Student API

- Кнопка «Обновить из базы DLS» на `/admin` (только admin) вызывает `/api/admin/sync` и `/api/admin/sync-photos`.
- Подтягиваются: имя, класс, email, ментор, уровень английского, MBTI (+ название), 9 интеллектов Гарднера,
  ссылка на официальный Gallup, фото (копируются в приватный bucket `photos`, т.к. ссылки API живут ~12 ч).
- Ключ API — только в переменной окружения Vercel `DLS_API_KEY` (Sensitive). В браузер он не попадает.
- Эндпоинты работают от имени вошедшего администратора (его токен), поэтому все записи проходят через RLS.

## Профиль ученика (демо всех модулей)

| Страница | Что внутри |
|---|---|
| `/me` | обзор: фото, балл DLS, заполненность профиля, значки, Gallup, MBTI, Gardner, показатели DLS, карьерная карта, цели, вузы, портфолио, официальный Gallup, заметки ментора |
| `/me/portfolio` | достижения с файлами и ссылками; учитель подтверждает |
| `/me/goals` | цели-канбан с шагами и подсказками под профиль |
| `/me/admissions` | шорт-лист вузов, дедлайны, чек-лист заявки |
| `/me/career` | карьерная карта: 14 направлений по Gallup + MBTI + Gardner (`src/lib/career.ts`) |
| `/me/report` | одностраничный отчёт для родителей (печать / PDF), учитель — `?email=` |
| `/admin/student?email=` | полный профиль ученика для учителя + заметки/встречи + подтверждение портфолио |
| `/admin/teams` | сбалансированные команды по доменам и MBTI |
| `/admin/analytics` | распределения по школе или классу |

| `/articles` | статьи: база знаний школы, ученики пишут, учитель модерирует (`?tab=review`) |
| `/articles/write` | редактор Markdown с предпросмотром и автосохранением черновика |
| `/talents`, `/talents/<талант>` | энциклопедия 34 талантов (RU/KZ/EN) |
| `/mbti`, `/mbti/<буква>` | MBTI по буквам: 4 шкалы, 8 букв, конструктор типа (RU/KZ/EN) |
| `/gardner`, `/gardner/<интеллект>` | 9 интеллектов Гарднера (RU/KZ/EN) |
| `/opportunities` | олимпиады, летние школы, стажировки; «Подходит мне» по карьерной карте и классу |

Профиль связан со списком школы через `profiles.email` — он может отличаться от логина
(так аккаунт сотрудника привязан к его ученической записи).

## Официальный Gallup

Ученик в кабинете (`/me#gallup`) добавляет топ-5, PDF/фото отчёта (bucket `gallup-reports`) или ссылку.
Ссылка из базы школы (`dls_url`) ставится только синхронизацией и учеником не меняется.
- Схема и политики: `supabase/migrations/`.

## Пересчёт весов теста

```bash
cd research
python build_v3.py --check   # только оценка leave-one-out
python build_v3.py           # оценка + запись src/data/strengths/questions.json
```

Новых людей с официальным отчётом добавлять в `research/private/labeled_people.json`.
Текущая точность (leave-one-out, 11 человек): Spearman ρ = 0.61, топ-5 — 2.7 из 5.

### Независимая проверка

Текущая оценка получена с перекрёстной проверкой на исходных 11 участниках.
Для независимой проверки набери новую группу с официальными отчётами, исключи участников из исходной выборки и зафиксируй версию модели до просмотра результатов.

Сохрани обезличенные данные в `research/private/holdout.json` с массивом `people`.
В каждой записи нужны только `answers` (200 значений от 1 до 5 или `null`, минимум 180 ответов) и `gallup_ranking` (все 34 темы официального отчёта в порядке ранга).
Запусти `node research/validate-strengths.mjs research/private/holdout.json` на Node.js 22.18+.
Скрипт использует опубликованные веса и выводит только размер группы и средние метрики.
