// HTML renderers for profile sections. Shared by /me, /admin/student and /me/report.
// Every value coming from data goes through esc().
import type { StudentData } from './student.ts';
import { formatDate, initials, roleLabel, type Application, type DlsStats, type Goal, type MentorNote, type PortfolioItem } from './supabase.ts';
import { DOMAINS, getTheme } from './strengths/themes.ts';
import { MBTI_AXES, mbtiGroup, rankGardner } from './assessments.ts';
import { domainCounts, talentGridHtml } from './talent-grid.ts';
import { TALENT_SHORT, talentSlug, tri } from '../data/talents/short.ts';

export const esc = (s: unknown): string =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] ?? c);

const safeUrl = (u: string | null | undefined) => (u && /^https?:\/\//.test(u) ? esc(u) : '#');

export function empty(text: string, href?: string, cta?: string): string {
  return `<div class="flex flex-col items-start gap-3 rounded-2xl border border-dashed border-line bg-white/60 p-6 text-sm text-muted">
    <p>${text}</p>${href ? `<a href="${href}" class="btn btn-ghost px-4 py-2 text-sm">${cta ?? 'Открыть'}</a>` : ''}</div>`;
}

export function sectionHead(title: string, link?: { href: string; label: string }): string {
  return `<div class="flex items-end justify-between gap-4"><h2 class="text-2xl font-semibold">${title}</h2>${
    link ? `<a href="${link.href}" class="text-sm font-semibold text-brand hover:underline">${link.label} →</a>` : ''
  }</div>`;
}

// ---------------------------------------------------------------------------
// Header
// ---------------------------------------------------------------------------
function ring(value: number, label: string, color = '#2F60DA'): string {
  const v = Math.max(0, Math.min(100, value));
  const c = 2 * Math.PI * 34;
  return `<div class="flex flex-col items-center gap-1.5">
    <div class="relative h-20 w-20">
      <svg viewBox="0 0 80 80" class="absolute inset-0 h-full w-full -rotate-90" aria-hidden="true">
        <circle cx="40" cy="40" r="34" fill="none" stroke="#E3E7F0" stroke-width="7"/>
        <circle class="ring-fill" cx="40" cy="40" r="34" fill="none" stroke="${color}" stroke-width="7" stroke-linecap="round" stroke-dasharray="${c.toFixed(1)}" style="--full:${c.toFixed(1)};--off:${(c * (1 - v / 100)).toFixed(1)}"/>
      </svg>
      <span class="absolute inset-0 grid place-items-center font-display text-xl font-bold">${Math.round(value)}</span>
    </div>
    <span class="text-xs font-medium text-muted">${label}</span></div>`;
}

export function headerHtml(d: StudentData, opts: { own: boolean }): string {
  const m = d.member;
  const name = m?.full_name || d.profile?.full_name || 'Без имени';
  const role = roleLabel(m?.role ?? d.profile?.role ?? 'student', m?.position, m?.grade ?? d.profile?.grade);
  const avatar = d.photoUrl
    ? `<img src="${esc(d.photoUrl)}" alt="" class="h-full w-full object-cover" />`
    : `<span class="font-display text-3xl font-bold text-white">${esc(initials(name))}</span>`;
  const meta = [
    m?.grade ? `${esc(m.grade)} класс` : '',
    m?.mentor ? `Ментор: ${esc(m.mentor)}` : '',
    m?.english_level ? `English: ${esc(m.english_level)}` : '',
  ].filter(Boolean);
  const overall = d.member?.dls_stats?.overallScore;
  return `<section class="card relative overflow-hidden p-6 sm:p-8">
    <div class="blob -right-16 -top-24 h-72 w-72 bg-brand/15"></div>
    <div class="relative flex flex-col gap-6 md:flex-row md:items-center">
      <div class="grid h-28 w-28 shrink-0 place-items-center overflow-hidden rounded-3xl bg-ink ring-4 ring-brand-50">${avatar}</div>
      <div class="min-w-0 flex-1">
        <p class="eyebrow">${esc(role)}</p>
        <h1 class="mt-1 text-3xl font-bold sm:text-4xl">${esc(name)}</h1>
        <p class="mt-2 text-muted">${meta.join(' · ') || 'Divergents Leadership School'}</p>
        ${d.mbti ? `<div class="mt-4 flex flex-wrap gap-2">
          <span class="rounded-full px-3 py-1 text-xs font-bold text-white" style="background:${mbtiGroup(d.mbti.type).color}">${esc(d.mbti.type)}${d.mbti.title ? ` · ${esc(d.mbti.title)}` : ''}</span>
          ${d.ranking.slice(0, 3).map((t) => { const th = getTheme(t); return `<span class="d-${th?.domain ?? 'strategic'} rounded-full px-3 py-1 text-xs font-semibold" style="background:var(--dc-soft);color:var(--dc)">${esc(t)}</span>`; }).join('')}
        </div>` : ''}
      </div>
      <div class="flex gap-5">
        ${typeof overall === 'number' ? ring(overall, 'Балл DLS') : ''}
        ${ring(d.completeness, 'Профиль', '#2F9E6A')}
      </div>
    </div>
    ${opts.own ? '' : `<p class="relative mt-5 text-xs text-muted">${esc(d.email)}</p>`}
  </section>`;
}

// ---------------------------------------------------------------------------
// Badges
// ---------------------------------------------------------------------------
export function badgesHtml(d: StudentData): string {
  const earned = d.badges.filter((b) => b.earned).length;
  return `<div class="flex items-center justify-between"><h2 class="text-2xl font-semibold">Значки</h2><span class="text-sm font-semibold text-muted">${earned} из ${d.badges.length}</span></div>
  <ul class="mt-5 grid grid-cols-3 gap-3 sm:grid-cols-5 lg:grid-cols-7">${d.badges
    .map((b, i) => `<li class="pop-in group relative flex flex-col items-center gap-2 rounded-2xl border p-3 text-center ${b.earned ? 'border-line bg-white shadow-card' : 'border-dashed border-line bg-paper/60 opacity-50 grayscale'}" style="--i:${i}" title="${esc(b.hint)}">
      <span class="text-3xl transition group-hover:scale-110">${b.emoji}</span>
      <span class="text-[11px] font-semibold leading-tight">${esc(b.name)}</span></li>`)
    .join('')}</ul>`;
}

// ---------------------------------------------------------------------------
// Strengths
// ---------------------------------------------------------------------------
export function strengthsHtml(d: StudentData, opts: { linkBase?: string } = {}): string {
  if (!d.ranking.length) return empty('Тест сильных сторон ещё не пройден.', '/strengths', 'Пройти тест');
  const top = d.ranking.slice(0, 5);
  const fromOfficial = !d.attempts.length && d.official?.top5?.length;
  const counts = domainCounts(d.ranking, Math.min(10, d.ranking.length));
  const domains = DOMAINS.map((dm) => `<div class="d-${dm.id} flex items-center gap-3 rounded-xl px-3 py-2" style="background:var(--dc-soft)">
      <span class="font-display text-xl font-bold" style="color:var(--dc)">${counts[dm.id]}</span>
      <span class="text-xs font-semibold leading-tight">${dm.name}</span></div>`).join('');
  const source = fromOfficial
    ? 'По официальному топ-5 Gallup — остальные места появятся после теста на сайте.'
    : d.attempts[0] ? `Тест на сайте · ${formatDate(d.attempts[0].created_at)}${opts.linkBase !== undefined ? ` · <a class="font-semibold text-brand" href="/strengths?attempt=${d.attempts[0].id}">весь результат</a>` : ''}` : '';
  return `<div class="space-y-6">
    <ol class="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">${top.map((name, i) => {
      const t = getTheme(name);
      if (!t) return '';
      const sh = TALENT_SHORT[t.name];
      return `<li class="pop-in d-${t.domain}" style="--i:${i}"><a href="/talents/${talentSlug(t.name)}" class="card relative block h-full overflow-hidden p-4 transition hover:-translate-y-1 hover:shadow-lift">
        <span class="absolute inset-x-0 top-0 h-1" style="background:var(--dc)"></span>
        <span class="font-display text-2xl font-bold" style="color:var(--dc)">${i + 1}</span>
        <p class="mt-2 font-semibold [overflow-wrap:anywhere]">${esc(t.name)}</p>
        ${sh ? `<p class="mt-1 text-[11px] font-semibold" style="color:var(--dc)">${tri({ ru: sh.ru.label, kk: sh.kk.label, en: sh.en.label }, esc)}</p>
        <p class="mt-2 text-xs leading-relaxed text-muted">${tri({ ru: sh.ru.tagline, kk: sh.kk.tagline, en: sh.en.tagline }, esc)}</p>` : ''}</a></li>`;
    }).join('')}</ol>
    ${talentGridHtml({ ranking: d.ranking, highlight: Math.min(10, d.ranking.length) })}
    <div class="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
      <div class="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:w-[640px]">${domains}</div>
      <p class="text-xs text-muted">${source} Число — сколько талантов домена в топ-10.</p>
    </div></div>`;
}

// ---------------------------------------------------------------------------
// MBTI & Gardner
// ---------------------------------------------------------------------------
export function mbtiHtml(d: StudentData): string {
  if (!d.mbti) return empty('Результат MBTI пока не внесён.', '/tests/mbti', 'Как пройти');
  const type = d.mbti.type.slice(0, 4);
  const g = mbtiGroup(type);
  const letters = MBTI_AXES.map((ax, i) => {
    const k = ax.letters[0] === type[i] ? 0 : 1;
    return `<li class="flex gap-3"><span class="grid h-8 w-8 shrink-0 place-items-center rounded-lg font-display font-bold text-white" style="background:${g.color}">${ax.letters[k]}</span>
      <span><span class="block text-sm font-semibold">${ax.names[k]}</span><span class="block text-xs text-muted">${ax.explain[k]}</span></span></li>`;
  }).join('');
  return `<div class="card h-full p-6">
    <p class="font-display text-5xl font-bold tracking-tight" style="color:${g.color}">${esc(d.mbti.type)}</p>
    <p class="mt-1 text-sm font-semibold text-muted">${d.mbti.title ? `${esc(d.mbti.title)} · ` : ''}${g.name}</p>
    <ul class="mt-5 space-y-3">${letters}</ul></div>`;
}

export function gardnerHtml(d: StudentData): string {
  if (!d.gardner) return empty('Результат теста Гарднера пока не внесён.', '/tests/gardner', 'Как пройти');
  const ranked = rankGardner(d.gardner.scores);
  const max = Math.max(1, ...ranked.map(([, v]) => v));
  return `<div class="card h-full p-6">
    <p class="text-sm text-muted">Ведущие: ${ranked.slice(0, 2).map(([it]) => `<b class="text-ink">${it.name}</b>`).join(', ')}</p>
    <ul class="mt-5 space-y-3">${ranked.map(([it, v], i) => `<li>
      <div class="flex items-baseline justify-between gap-3 text-sm"><span class="font-semibold">${it.name} <span class="font-normal text-muted">· ${it.short}</span></span><span class="tabular-nums text-muted">${Math.round(v)}</span></div>
      <div class="mt-1.5 h-2 overflow-hidden rounded-full bg-paper"><div class="bar h-full rounded-full" style="--w:${(v / max) * 100}%;background:${it.color};--i:${i}"></div></div></li>`).join('')}</ul></div>`;
}

// ---------------------------------------------------------------------------
// DLS indicators
// ---------------------------------------------------------------------------
const DLS_LABELS: [keyof NonNullable<DlsStats['overall']>, string, string][] = [
  ['academ', 'Академия', '#2F60DA'],
  ['reading', 'Чтение', '#7A4BC4'],
  ['leadership', 'Лидерство', '#E0702A'],
  ['careerDev', 'Карьера', '#2F9E6A'],
  ['sport', 'Спорт', '#1497B0'],
  ['behavior', 'Поведение', '#5D6A88'],
];

export function dlsHtml(d: StudentData): string {
  const s = d.member?.dls_stats;
  if (!s?.overall) return empty('Показатели DLS появятся после синхронизации с базой школы.');
  const tiles = DLS_LABELS.map(([k, label, color], i) => {
    const v = Number(s.overall?.[k] ?? 0);
    return `<div class="card pop-in p-5" style="--i:${i}">
      <p class="text-sm font-semibold" style="color:${color}">${label}</p>
      <p class="mt-1 font-display text-3xl font-bold">${Math.round(v)}</p>
      <div class="mt-3 h-1.5 overflow-hidden rounded-full bg-paper"><div class="bar h-full rounded-full" style="--w:${Math.min(100, v)}%;background:${color};--i:${i}"></div></div></div>`;
  }).join('');
  const facts = [
    s.reading?.league ? `Лига чтения: <b>${esc(s.reading.league)}</b>${s.reading.level ? ` (${esc(s.reading.level)})` : ''}` : '',
    s.reading?.pagesPerWeek ? `Страниц в неделю: <b>${Math.round(s.reading.pagesPerWeek)}</b>` : '',
    s.leadership?.league ? `Лига лидерства: <b>${esc(s.leadership.league)}</b>` : '',
    typeof s.behavior?.violations === 'number' ? `Нарушений: <b>${s.behavior.violations}</b>` : '',
  ].filter(Boolean);
  return `<div class="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">${tiles}</div>
    ${facts.length ? `<p class="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted">${facts.map((f) => `<span>${f}</span>`).join('')}</p>` : ''}`;
}

// ---------------------------------------------------------------------------
// Career map
// ---------------------------------------------------------------------------
export function careerHtml(d: StudentData, limit = 3): string {
  if (!d.ranking.length && !d.mbti && !d.gardner) {
    return empty('Карьерная карта строится по результатам тестов. Пройди тест сильных сторон — и здесь появятся направления.', '/strengths', 'Пройти тест');
  }
  return `<div class="grid gap-4 ${limit >= 3 ? 'md:grid-cols-3' : 'md:grid-cols-2'}">${d.career.slice(0, limit).map((m, i) => `
    <article class="card spotlight pop-in p-6" style="--i:${i}">
      <div class="flex items-start justify-between"><span class="text-4xl">${m.field.emoji}</span><span class="rounded-full bg-brand-50 px-2.5 py-1 text-xs font-bold text-brand">${m.percent}%</span></div>
      <h3 class="mt-4 text-lg font-semibold">${esc(m.field.name)}</h3>
      <p class="mt-1 text-sm text-muted">${esc(m.field.description)}</p>
      ${m.reasons.length ? `<ul class="mt-4 space-y-1 text-xs text-ink/80">${m.reasons.map((r) => `<li>• ${esc(r)}</li>`).join('')}</ul>` : ''}
      <p class="mt-4 text-xs text-muted"><b class="text-ink">Специальности:</b> ${m.field.majors.map(esc).join(', ')}</p>
    </article>`).join('')}</div>`;
}

// ---------------------------------------------------------------------------
// Portfolio, goals, applications, notes
// ---------------------------------------------------------------------------
export const KIND_LABEL: Record<PortfolioItem['kind'], [string, string]> = {
  olympiad: ['🏆', 'Олимпиада'], project: ['🛠️', 'Проект'], certificate: ['📜', 'Сертификат'], volunteering: ['🤝', 'Волонтёрство'],
  award: ['🥇', 'Награда'], internship: ['💼', 'Стажировка'], sport: ['🏅', 'Спорт'], other: ['⭐', 'Другое'],
};

export function portfolioCard(it: PortfolioItem, fileUrl?: string, actions = ''): string {
  const [emoji, label] = KIND_LABEL[it.kind];
  return `<article class="card group flex flex-col p-5" data-item="${esc(it.id)}">
    <div class="flex items-start justify-between gap-3">
      <span class="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-paper text-2xl">${emoji}</span>
      ${it.verified ? '<span class="badge badge-live">✓ Подтверждено</span>' : '<span class="badge badge-soon">Не подтверждено</span>'}
    </div>
    <p class="mt-4 text-xs font-semibold uppercase tracking-wide text-muted">${label}${it.happened_on ? ` · ${formatDate(it.happened_on)}` : ''}</p>
    <h3 class="mt-1 font-semibold">${esc(it.title)}</h3>
    ${it.org ? `<p class="text-sm text-muted">${esc(it.org)}</p>` : ''}
    ${it.description ? `<p class="mt-2 text-sm text-ink/80">${esc(it.description)}</p>` : ''}
    <div class="mt-auto flex flex-wrap items-center gap-2 pt-4 text-sm">
      ${it.url ? `<a class="font-semibold text-brand hover:underline" href="${safeUrl(it.url)}" target="_blank" rel="noopener noreferrer">Ссылка ↗</a>` : ''}
      ${fileUrl ? `<a class="font-semibold text-brand hover:underline" href="${esc(fileUrl)}" target="_blank" rel="noopener">Файл ↗</a>` : ''}
      <span class="ml-auto flex gap-2">${actions}</span>
    </div></article>`;
}

export const GOAL_AREA: Record<Goal['area'], string> = {
  academic: '📘 Учёба', career: '🧭 Карьера', personal: '🌱 Личное', leadership: '🦁 Лидерство', sport: '🏅 Спорт', reading: '📚 Чтение',
};
export const GOAL_STATUS: Record<Goal['status'], [string, string]> = {
  todo: ['Запланировано', 'bg-paper text-muted'], doing: ['В процессе', 'bg-brand-50 text-brand'], done: ['Готово', 'bg-strat-soft text-ok'],
};

export function goalProgress(g: Goal): number {
  if (g.status === 'done') return 100;
  if (!g.steps.length) return g.status === 'doing' ? 30 : 0;
  return Math.round((g.steps.filter((s) => s.done).length / g.steps.length) * 100);
}

export function goalsPreview(goals: Goal[], limit = 3): string {
  if (!goals.length) return empty('Целей пока нет.', '/me/goals', 'Поставить цель');
  return `<ul class="space-y-3">${goals.slice(0, limit).map((g) => {
    const p = goalProgress(g);
    const [st, cls] = GOAL_STATUS[g.status];
    return `<li class="card p-4"><div class="flex items-center justify-between gap-3"><p class="font-semibold">${esc(g.title)}</p><span class="rounded-full px-2.5 py-0.5 text-xs font-semibold ${cls}">${st}</span></div>
      <p class="mt-1 text-xs text-muted">${GOAL_AREA[g.area]}${g.due_on ? ` · до ${formatDate(g.due_on)}` : ''}</p>
      <div class="mt-3 h-1.5 overflow-hidden rounded-full bg-paper"><div class="bar h-full rounded-full bg-strat" style="--w:${p}%"></div></div></li>`;
  }).join('')}</ul>`;
}

export const APP_STATUS: Record<Application['status'], [string, string]> = {
  planning: ['Планирую', 'bg-paper text-muted'], preparing: ['Готовлю', 'bg-brand-50 text-brand'], submitted: ['Отправлено', 'bg-exec-soft text-exec'],
  accepted: ['Принят 🎉', 'bg-strat-soft text-ok'], waitlist: ['Лист ожидания', 'bg-infl-soft text-warn'], rejected: ['Отказ', 'bg-paper text-bad'],
};

export function daysLeft(date: string | null): number | null {
  if (!date) return null;
  return Math.ceil((new Date(date).getTime() - Date.now()) / 86400000);
}

export function applicationsPreview(apps: Application[], limit = 4): string {
  if (!apps.length) return empty('Университетов в списке пока нет.', '/me/admissions', 'Добавить вуз');
  return `<ul class="card divide-y divide-line">${apps.slice(0, limit).map((a) => {
    const left = daysLeft(a.deadline);
    const [st, cls] = APP_STATUS[a.status];
    return `<li class="flex flex-wrap items-center gap-x-4 gap-y-1 px-5 py-4"><span class="min-w-0 flex-1"><span class="block font-semibold">${esc(a.university)}</span>
      <span class="block text-xs text-muted">${[a.program, a.country].filter(Boolean).map(esc).join(' · ')}</span></span>
      ${a.deadline ? `<span class="text-xs ${left !== null && left <= 14 && left >= 0 ? 'font-bold text-bad' : 'text-muted'}">${formatDate(a.deadline)}${left !== null && left >= 0 ? ` · ${left} дн.` : ''}</span>` : ''}
      <span class="rounded-full px-2.5 py-0.5 text-xs font-semibold ${cls}">${st}</span></li>`;
  }).join('')}</ul>`;
}

const NOTE_KIND: Record<MentorNote['kind'], string> = { note: '📝 Заметка', meeting: '🤝 Встреча', recommendation: '💡 Рекомендация' };

export function notesHtml(notes: MentorNote[], opts: { myId?: string } = {}): string {
  if (!notes.length) return empty('Заметок ментора пока нет.');
  return `<ul class="space-y-3">${notes.map((n) => `<li class="card p-5">
    <div class="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted"><span class="font-semibold text-ink">${NOTE_KIND[n.kind]}</span><span>${esc(n.author_name || 'Учитель')}</span><span>${formatDate(n.created_at)}</span>
    ${opts.myId && n.author_id === opts.myId ? `<button type="button" class="ml-auto font-semibold text-bad hover:underline" data-delete-note="${esc(n.id)}">Удалить</button>` : ''}</div>
    <p class="mt-2 whitespace-pre-line text-[15px]">${esc(n.body)}</p></li>`).join('')}</ul>`;
}

export function officialHtml(d: StudentData, bare = false): string {
  const o = d.official;
  if (!o || !(o.top5?.length || o.dls_url || o.report_url || o.file_path)) return empty('Официальный отчёт Gallup не добавлен.');
  return `<div class="${bare ? '' : 'card p-5 '}space-y-3">${o.top5?.length ? `<div class="flex flex-wrap gap-1.5">${o.top5.map((n, i) => {
    const t = getTheme(n);
    return `<span class="d-${t?.domain ?? 'strategic'} rounded-lg px-2.5 py-1 text-sm font-semibold" style="background:var(--dc-soft);color:var(--dc)">${i + 1}. ${esc(n)}</span>`;
  }).join('')}</div>` : ''}
    <div class="flex flex-wrap gap-2 text-sm">${o.dls_url ? `<a class="btn btn-ghost px-4 py-2 text-sm" href="${safeUrl(o.dls_url)}" target="_blank" rel="noopener noreferrer">Отчёт из базы школы ↗</a>` : ''}
    ${o.report_url ? `<a class="btn btn-ghost px-4 py-2 text-sm" href="${safeUrl(o.report_url)}" target="_blank" rel="noopener noreferrer">Отчёт по ссылке ↗</a>` : ''}</div></div>`;
}

/** Animate bars and rings once content is on screen. */
export function animateIn(): void {
  requestAnimationFrame(() => requestAnimationFrame(() => document.body.classList.add('bars-in')));
}
