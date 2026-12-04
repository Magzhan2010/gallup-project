// Compact renderers for the student cabinet (/me and the teacher's student page).
// Layout: a narrow sidebar with the person card + a dashboard of panels.
// Every value from data goes through esc().
import type { PersonLite, StudentData } from './student.ts';
import { formatDate, initials, roleLabel, type Application, type DlsStats, type Goal, type MentorNote, type PortfolioItem } from './supabase.ts';
import { getTheme } from './strengths/themes.ts';
import { mbtiGroup, rankGardner, MBTI_AXES } from './assessments.ts';
import { talentGridHtml } from './talent-grid.ts';
import { TALENT_SHORT, talentSlug, tri } from '../data/talents/short.ts';
import { APP_STATUS, GOAL_AREA, GOAL_STATUS, KIND_LABEL, daysLeft, esc, goalProgress } from './views.ts';

const safeUrl = (u: string | null | undefined) => (u && /^https?:\/\//.test(u) ? esc(u) : '#');

/** Card with a title row; body is plain HTML. */
export function panel(title: string, body: string, opts: { link?: { href: string; label: string }; id?: string; cls?: string; icon?: string; aside?: string } = {}): string {
  return `<section class="card flex flex-col p-5 sm:p-6 ${opts.cls ?? ''}"${opts.id ? ` id="${opts.id}"` : ''}>
    <header class="mb-4 flex items-center justify-between gap-3">
      <h2 class="flex items-center gap-2 text-[17px] font-semibold">${opts.icon ? `<span aria-hidden="true">${opts.icon}</span>` : ''}${title}</h2>
      ${opts.aside ?? ''}${opts.link ? `<a href="${opts.link.href}" class="shrink-0 text-sm font-semibold text-brand hover:underline">${opts.link.label} →</a>` : ''}
    </header>
    <div class="min-w-0 flex-1">${body}</div>
  </section>`;
}

export const muted = (text: string, href?: string, cta?: string) =>
  `<div class="flex h-full flex-col items-start justify-center gap-3 rounded-xl bg-paper/70 p-4 text-sm text-muted"><p>${text}</p>${href ? `<a href="${href}" class="font-semibold text-brand hover:underline">${cta ?? 'Открыть'} →</a>` : ''}</div>`;

// ---------------------------------------------------------------------------
// Sidebar person card
// ---------------------------------------------------------------------------
function miniRing(value: number, label: string, color: string): string {
  const v = Math.max(0, Math.min(100, value));
  const c = 2 * Math.PI * 22;
  return `<div class="flex items-center gap-2.5">
    <div class="relative h-14 w-14 shrink-0">
      <svg viewBox="0 0 52 52" class="absolute inset-0 h-full w-full -rotate-90" aria-hidden="true">
        <circle cx="26" cy="26" r="22" fill="none" stroke="#E3E7F0" stroke-width="5"/>
        <circle class="ring-fill" cx="26" cy="26" r="22" fill="none" stroke="${color}" stroke-width="5" stroke-linecap="round" stroke-dasharray="${c.toFixed(1)}" style="--full:${c.toFixed(1)};--off:${(c * (1 - v / 100)).toFixed(1)}"/>
      </svg>
      <span class="absolute inset-0 grid place-items-center font-display text-base font-bold">${Math.round(value)}</span>
    </div>
    <span class="text-xs font-semibold leading-tight text-muted">${label}</span></div>`;
}

export function personCardHtml(p: PersonLite, extra: { completeness?: number; top?: string[]; showEmail?: boolean } = {}): string {
  const avatar = p.photoUrl
    ? `<img src="${esc(p.photoUrl)}" alt="" class="h-full w-full object-cover" loading="lazy" />`
    : `<span class="font-display text-2xl font-bold text-white">${esc(initials(p.name))}</span>`;
  const facts = [
    p.grade ? ['Класс', `${esc(p.grade)}`] : null,
    p.mentor ? ['Ментор', esc(p.mentor)] : null,
    p.english ? ['English', esc(p.english)] : null,
  ].filter(Boolean) as [string, string][];
  const g = p.mbti ? mbtiGroup(p.mbti.type) : null;
  return `<div class="flex items-center gap-4 lg:flex-col lg:items-start">
      <div class="grid h-16 w-16 shrink-0 place-items-center overflow-hidden rounded-2xl bg-ink lg:h-20 lg:w-20">${avatar}</div>
      <div class="min-w-0">
        <p class="text-[11px] font-semibold uppercase tracking-[0.12em] text-brand">${esc(roleLabel(p.role as 'student', p.position, p.grade))}</p>
        <p class="mt-0.5 font-display text-lg font-bold leading-tight [overflow-wrap:anywhere]">${esc(p.name)}</p>
        ${extra.showEmail ? `<p class="mt-0.5 truncate text-xs text-muted">${esc(p.email)}</p>` : ''}
      </div>
    </div>
    ${facts.length ? `<dl class="mt-4 hidden space-y-1.5 text-sm lg:block">${facts.map(([k, v]) => `<div class="flex justify-between gap-3"><dt class="text-muted">${k}</dt><dd class="text-right font-medium">${v}</dd></div>`).join('')}</dl>` : ''}
    ${(p.mbti || extra.top?.length) ? `<div class="mt-4 hidden flex-wrap gap-1.5 lg:flex">
      ${p.mbti && g ? `<span class="rounded-full px-2.5 py-1 text-xs font-bold text-white" style="background:${g.color}" title="${esc(p.mbti.title ?? '')}">${esc(p.mbti.type)}</span>` : ''}
      ${(extra.top ?? []).slice(0, 3).map((t) => { const th = getTheme(t); return `<a href="/talents/${talentSlug(t)}" class="d-${th?.domain ?? 'strategic'} rounded-full px-2.5 py-1 text-xs font-semibold" style="background:var(--dc-soft);color:var(--dc)">${esc(t)}</a>`; }).join('')}
    </div>` : ''}
    <div class="mt-4 hidden grid-cols-2 gap-2 border-t border-line pt-4 lg:grid">
      ${typeof p.overall === 'number' ? miniRing(p.overall, 'Балл<br>DLS', '#2F60DA') : ''}
      ${typeof extra.completeness === 'number' ? miniRing(extra.completeness, 'Профиль<br>заполнен', '#2F9E6A') : ''}
    </div>`;
}

export function badgesStrip(d: StudentData): string {
  const earned = d.badges.filter((b) => b.earned);
  return `<div class="flex items-center justify-between text-sm"><span class="font-semibold">Значки</span><span class="text-muted">${earned.length} / ${d.badges.length}</span></div>
    <ul class="mt-3 flex flex-wrap gap-1.5">${d.badges.map((b) => `<li title="${esc(b.name)} — ${esc(b.hint)}" class="grid h-9 w-9 place-items-center rounded-xl text-lg ${b.earned ? 'bg-paper' : 'bg-paper/50 opacity-35 grayscale'}">${b.emoji}</li>`).join('')}</ul>`;
}

// ---------------------------------------------------------------------------
// KPI strip — like the DLS TV screen
// ---------------------------------------------------------------------------
const DIRECTIONS: [keyof NonNullable<DlsStats['overall']>, string, string, string][] = [
  ['academ', 'Академика', '📘', '#2F60DA'],
  ['reading', 'Чтение', '📚', '#7A4BC4'],
  ['sport', 'Спорт', '🏅', '#1497B0'],
  ['leadership', 'Лидерство', '🦁', '#E0702A'],
  ['careerDev', 'Карьера', '🧭', '#2F9E6A'],
  ['behavior', 'Поведение', '🤝', '#5D6A88'],
];

export function kpiHtml(stats: DlsStats | null | undefined): string {
  if (!stats?.overall && typeof stats?.overallScore !== 'number') {
    return `<div class="card p-5 text-sm text-muted">Показатели DLS появятся после загрузки из базы школы.</div>`;
  }
  const overall = stats.overallScore ?? 0;
  const tiles = DIRECTIONS.map(([k, label, icon, color], i) => {
    const v = Number(stats.overall?.[k] ?? 0);
    const emptyVal = !v;
    return `<div class="card pop-in flex flex-col justify-between p-4" style="--i:${i + 1}">
      <p class="flex items-center gap-1.5 text-xs font-semibold" style="color:${color}"><span aria-hidden="true">${icon}</span>${label}</p>
      <p class="mt-2 font-display text-2xl font-bold ${emptyVal ? 'text-muted/60' : ''}">${emptyVal ? '—' : Math.round(v)}</p>
      <div class="mt-2 h-1.5 overflow-hidden rounded-full bg-paper"><div class="bar h-full rounded-full" style="--w:${Math.min(100, v)}%;background:${color};--i:${i}"></div></div></div>`;
  }).join('');
  return `<div class="grid grid-cols-2 gap-3 sm:grid-cols-4 xl:grid-cols-7">
    <div class="pop-in col-span-2 flex items-center justify-between gap-4 rounded-2xl bg-ink p-5 text-white sm:col-span-4 xl:col-span-1 xl:flex-col xl:items-start" style="--i:0">
      <p class="text-xs font-semibold uppercase tracking-[0.12em] text-white/60">Балл DLS</p>
      <p class="font-display text-4xl font-bold">${Math.round(overall)}<span class="text-base font-semibold text-white/50">/100</span></p>
    </div>${tiles}</div>`;
}

export function dlsDetailsBody(stats: DlsStats | null | undefined): string {
  if (!stats) return muted('Подробности появятся после загрузки из базы школы.');
  const n = (v: number | undefined) => (typeof v === 'number' ? String(Math.round(v * 10) / 10) : '');
  const rows: [string, string][] = ([
    ['Средний балл', n(stats.academic?.average)],
    ['Участие на уроках', n(stats.academic?.participation)],
    ['Лига чтения', [stats.reading?.league, stats.reading?.level].filter(Boolean).join(' · ')],
    ['Страниц в неделю', n(stats.reading?.pagesPerWeek)],
    ['Жанры', stats.reading?.genres ?? ''],
    ['Лига лидерства', stats.leadership?.league ?? ''],
    ['Служение / тьюторство / инициативы', [stats.leadership?.service, stats.leadership?.tutoring, stats.leadership?.initiatives].some((x) => typeof x === 'number') ? [stats.leadership?.service, stats.leadership?.tutoring, stats.leadership?.initiatives].map((x) => n(x) || '0').join(' / ') : ''],
    ['Эссе / стажировки / навыки', [stats.careerDev?.essay, stats.careerDev?.internships, stats.careerDev?.skills].some((x) => typeof x === 'number') ? [stats.careerDev?.essay, stats.careerDev?.internships, stats.careerDev?.skills].map((x) => n(x) || '0').join(' / ') : ''],
    ['Спорт', stats.sport?.achievements ?? ''],
    ['Замечаний', typeof stats.behavior?.violations === 'number' ? String(stats.behavior.violations) : ''],
  ] as [string, string][]).filter(([, v]) => v !== '');
  if (!rows.length) return muted('В начале года многие показатели ещё не заполнены.');
  return `<dl class="divide-y divide-line text-sm">${rows.map(([k, v]) => `<div class="flex justify-between gap-4 py-2.5"><dt class="text-muted">${k}</dt><dd class="text-right font-semibold">${esc(v)}</dd></div>`).join('')}</dl>`;
}

// ---------------------------------------------------------------------------
// Talents, MBTI, Gardner, career
// ---------------------------------------------------------------------------
export function talentsBody(d: StudentData): string {
  if (!d.ranking.length) return muted('Пройди тест сильных сторон или загрузи официальный отчёт Gallup — здесь появятся твои таланты.', '/strengths', 'Пройти тест');
  const top = d.ranking.slice(0, 5);
  const list = top.map((name, i) => {
    const t = getTheme(name);
    const sh = TALENT_SHORT[name];
    return `<li><a href="/talents/${talentSlug(name)}" class="d-${t?.domain ?? 'strategic'} group flex items-center gap-3 rounded-xl p-2.5 transition hover:bg-paper">
      <span class="grid h-9 w-9 shrink-0 place-items-center rounded-lg font-display font-bold text-white" style="background:var(--dc)">${i + 1}</span>
      <span class="min-w-0"><span class="block font-semibold group-hover:text-brand">${esc(name)}</span>
      ${sh ? `<span class="block truncate text-xs text-muted">${tri({ ru: sh.ru.tagline, kk: sh.kk.tagline, en: sh.en.tagline }, esc)}</span>` : ''}</span></a></li>`;
  }).join('');
  return `<ol class="grid gap-1 md:grid-cols-2 xl:grid-cols-1 2xl:grid-cols-2">${list}</ol>
    <details class="group mt-4 rounded-xl border border-line">
      <summary class="flex cursor-pointer list-none items-center justify-between px-4 py-3 text-sm font-semibold [&::-webkit-details-marker]:hidden">Все 34 таланта<span class="text-muted transition group-open:rotate-180">▾</span></summary>
      <div class="border-t border-line p-3">${talentGridHtml({ ranking: d.ranking, highlight: Math.min(10, d.ranking.length) })}</div>
    </details>`;
}

export function mbtiBody(d: StudentData): string {
  if (!d.mbti) return muted('Результат MBTI пока не внесён.', '/tests/mbti', 'Как пройти');
  const type = d.mbti.type.slice(0, 4);
  const g = mbtiGroup(type);
  const letters = MBTI_AXES.map((ax, i) => {
    const k = ax.letters[0] === type[i] ? 0 : 1;
    return `<li><a href="/mbti/${ax.letters[k].toLowerCase()}" class="flex items-center gap-2.5 rounded-lg p-1 transition hover:bg-paper"><span class="grid h-7 w-7 shrink-0 place-items-center rounded-lg font-display text-sm font-bold text-white" style="background:${g.color}">${ax.letters[k]}</span><span class="text-sm">${ax.names[k]}</span></a></li>`;
  }).join('');
  return `<div class="flex items-baseline gap-3"><p class="font-display text-4xl font-bold tracking-tight" style="color:${g.color}">${esc(d.mbti.type)}</p>
    <p class="text-sm font-semibold text-muted">${d.mbti.title ? `${esc(d.mbti.title)} · ` : ''}${g.name}</p></div>
    <ul class="mt-4 grid grid-cols-2 gap-2">${letters}</ul>`;
}

export function gardnerBody(d: StudentData): string {
  if (!d.gardner) return muted('Результат теста Гарднера пока не внесён.', '/tests/gardner', 'Как пройти');
  const ranked = rankGardner(d.gardner.scores);
  const max = Math.max(1, ...ranked.map(([, v]) => v));
  const row = ([it, v]: (typeof ranked)[number], i: number) => `<li><a href="/gardner/${it.id}" class="block rounded-lg p-1 transition hover:bg-paper">
      <div class="flex items-baseline justify-between gap-3 text-sm"><span class="font-medium">${it.name}</span><span class="tabular-nums text-muted">${Math.round(v)}</span></div>
      <div class="mt-1 h-1.5 overflow-hidden rounded-full bg-paper"><div class="bar h-full rounded-full" style="--w:${(v / max) * 100}%;background:${it.color};--i:${i}"></div></div></a></li>`;
  return `<ul class="space-y-2.5">${ranked.slice(0, 3).map(row).join('')}</ul>
    ${ranked.length > 3 ? `<details class="group mt-3"><summary class="cursor-pointer list-none text-sm font-semibold text-brand [&::-webkit-details-marker]:hidden">Ещё ${ranked.length - 3} →</summary>
      <ul class="mt-3 space-y-2.5">${ranked.slice(3).map((r, i) => row(r, i + 3)).join('')}</ul></details>` : ''}`;
}

export function careerBody(d: StudentData, limit = 3): string {
  if (!d.ranking.length && !d.mbti && !d.gardner) return muted('Карьерная карта строится по результатам тестов.', '/strengths', 'Пройти тест');
  return `<ul class="space-y-3">${d.career.slice(0, limit).map((m, i) => `<li class="flex items-center gap-3">
      <span class="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-paper text-xl">${m.field.emoji}</span>
      <span class="min-w-0 flex-1"><span class="flex items-baseline justify-between gap-2"><span class="truncate font-semibold">${esc(m.field.name)}</span><span class="text-xs font-bold text-brand">${m.percent}%</span></span>
      <span class="mt-1 block h-1.5 overflow-hidden rounded-full bg-paper"><span class="bar block h-full rounded-full bg-brand" style="--w:${m.percent}%;--i:${i}"></span></span>
      <span class="mt-1 block truncate text-xs text-muted">${m.field.majors.slice(0, 3).map(esc).join(', ')}</span></span></li>`).join('')}</ul>`;
}

// ---------------------------------------------------------------------------
// Goals, admissions, portfolio, notes
// ---------------------------------------------------------------------------
export function goalsBody(goals: Goal[], limit = 4, own = true): string {
  if (!goals.length) return muted('Целей пока нет.', own ? '/me/goals' : undefined, 'Поставить цель');
  return `<ul class="space-y-3">${goals.slice(0, limit).map((g) => {
    const p = goalProgress(g);
    const [st, cls] = GOAL_STATUS[g.status];
    return `<li><div class="flex items-center justify-between gap-3"><p class="truncate text-sm font-semibold">${esc(g.title)}</p><span class="shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold ${cls}">${st}</span></div>
      <p class="mt-0.5 text-xs text-muted">${GOAL_AREA[g.area]}${g.due_on ? ` · до ${formatDate(g.due_on)}` : ''}</p>
      <div class="mt-1.5 h-1.5 overflow-hidden rounded-full bg-paper"><div class="bar h-full rounded-full bg-strat" style="--w:${p}%"></div></div></li>`;
  }).join('')}</ul>`;
}

export function appsBody(apps: Application[], limit = 5, own = true): string {
  if (!apps.length) return muted('Университетов в списке пока нет.', own ? '/me/admissions' : undefined, 'Добавить вуз');
  return `<ul class="divide-y divide-line">${apps.slice(0, limit).map((a) => {
    const left = daysLeft(a.deadline);
    const [st, cls] = APP_STATUS[a.status];
    return `<li class="flex items-center gap-3 py-2.5"><span class="min-w-0 flex-1"><span class="block truncate text-sm font-semibold">${esc(a.university)}</span>
      <span class="block truncate text-xs ${left !== null && left >= 0 && left <= 14 ? 'font-semibold text-bad' : 'text-muted'}">${a.deadline ? `${formatDate(a.deadline)}${left !== null && left >= 0 ? ` · ${left} дн.` : ''}` : [a.program, a.country].filter(Boolean).map(esc).join(' · ')}</span></span>
      <span class="shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold ${cls}">${st}</span></li>`;
  }).join('')}</ul>`;
}

export function portfolioBody(items: PortfolioItem[], files: Map<string, string>, opts: { limit?: number; own?: boolean; actions?: (i: PortfolioItem) => string } = {}): string {
  const { limit = 6, own = true, actions } = opts;
  if (!items.length) return muted('Портфолио пока пустое. Добавь олимпиады, проекты, сертификаты и волонтёрство.', own ? '/me/portfolio' : undefined, 'Добавить достижение');
  return `<ul class="divide-y divide-line">${items.slice(0, limit).map((it) => {
    const [emoji, label] = KIND_LABEL[it.kind];
    const file = it.file_path ? files.get(it.file_path) : undefined;
    return `<li class="flex items-center gap-3 py-2.5">
      <span class="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-paper text-xl">${emoji}</span>
      <span class="min-w-0 flex-1"><span class="block truncate text-sm font-semibold">${esc(it.title)}</span>
      <span class="block truncate text-xs text-muted">${label}${it.org ? ` · ${esc(it.org)}` : ''}${it.happened_on ? ` · ${formatDate(it.happened_on)}` : ''}</span></span>
      <span class="flex shrink-0 items-center gap-2 text-xs">
        ${it.url ? `<a class="font-semibold text-brand hover:underline" href="${safeUrl(it.url)}" target="_blank" rel="noopener noreferrer">Ссылка</a>` : ''}
        ${file ? `<a class="font-semibold text-brand hover:underline" href="${esc(file)}" target="_blank" rel="noopener">Файл</a>` : ''}
        ${it.verified ? '<span class="rounded-full bg-strat-soft px-2 py-0.5 font-semibold text-ok" title="Подтверждено учителем">✓</span>' : ''}
        ${actions ? actions(it) : ''}
      </span></li>`;
  }).join('')}</ul>`;
}

const NOTE_ICON: Record<MentorNote['kind'], string> = { note: '📝', meeting: '🤝', recommendation: '💡' };

export function notesBody(notes: MentorNote[], opts: { myId?: string; limit?: number } = {}): string {
  if (!notes.length) return muted('Заметок ментора пока нет. Здесь появятся итоги встреч и рекомендации.');
  return `<ul class="space-y-3">${notes.slice(0, opts.limit ?? 20).map((n) => `<li class="rounded-xl bg-paper/70 p-3.5">
    <div class="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-muted"><span aria-hidden="true">${NOTE_ICON[n.kind]}</span><span class="font-semibold text-ink">${esc(n.author_name || 'Учитель')}</span><span>· ${formatDate(n.created_at)}</span>
    ${opts.myId && n.author_id === opts.myId ? `<button type="button" class="ml-auto font-semibold text-bad hover:underline" data-delete-note="${esc(n.id)}">Удалить</button>` : ''}</div>
    <p class="mt-1.5 whitespace-pre-line text-sm">${esc(n.body)}</p></li>`).join('')}</ul>`;
}
