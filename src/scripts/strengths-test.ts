// Client controller for /strengths: intro → test → results.
import bank from '@/data/strengths/questions.json';
import { calculateScores, countAnswered, overlap, rankThemes, type Answer, type Pair, type RankedTheme } from '@/lib/strengths/scoring.ts';
import { parseTop5 } from '@/lib/strengths/parse.ts';
import { DOMAINS, getDomain, getTheme, themesOf } from '@/lib/strengths/themes.ts';
import { formatDate, getProfile, isConfigured, supabase, type AttemptRow, type Profile } from '@/lib/supabase.ts';

const PAIRS = bank.pairs as Pair[];
const C_OTHER = bank.scoring.cOther;
const TOTAL = PAIRS.length;
const STORAGE_KEY = 'dls-compass:strengths:v1';
const LEGACY_STORAGE_KEY = 'gallup_copy_state_v1';
const AUTO_ADVANCE_MS = 260;
const ENGINE_VERSION = bank.scoring.version;

type Screen = 'intro' | 'test' | 'results';

interface State {
  current: number;
  answers: Answer[];
  official: string[];
}

const state: State = { current: 0, answers: Array<Answer>(TOTAL).fill(null), official: [] };
let advanceTimer: number | undefined;
/** Id of the DB row for the result currently on screen (prevents double saves). */
let savedAttemptId: string | null = null;
/** True when showing a stored attempt (own or a student's) instead of the live test. */
let viewingStored = false;

// ---------- helpers ----------
const $ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) => root.querySelector<T>(sel);
const $$ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) => [...root.querySelectorAll<T>(sel)];
const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] ?? c);

function show(screen: Screen) {
  for (const el of $$('[data-screen]')) el.hidden = el.dataset['screen'] !== screen;
  const status = $('[data-header-status]');
  if (status) status.textContent = screen === 'test' ? 'Идёт тест' : screen === 'results' ? 'Результат готов' : `${TOTAL} пар`;
  window.scrollTo({ top: 0 });
}

// ---------- persistence ----------
function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ current: state.current, answers: state.answers, ts: Date.now() }));
  } catch {
    /* private mode / quota — the test still works, just without autosave */
  }
}

function load(): Pick<State, 'current' | 'answers'> | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY) ?? localStorage.getItem(LEGACY_STORAGE_KEY);
    if (!raw) return null;
    const s = JSON.parse(raw) as { current?: unknown; answers?: unknown };
    if (!Array.isArray(s.answers) || s.answers.length !== TOTAL) return null;
    const answers = s.answers.map((a): Answer => (typeof a === 'number' && a >= 1 && a <= 5 ? (a as Answer) : null));
    const current = typeof s.current === 'number' ? Math.min(Math.max(0, s.current), TOTAL - 1) : 0;
    return { current, answers };
  } catch {
    return null;
  }
}

function clear() {
  try {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(LEGACY_STORAGE_KEY);
  } catch {
    /* ignore */
  }
  state.current = 0;
  state.answers = Array<Answer>(TOTAL).fill(null);
  state.official = [];
  savedAttemptId = null;
}

// ---------- intro ----------
function renderIntro() {
  const saved = load();
  const done = saved ? countAnswered(saved.answers) : 0;
  const label = $('[data-start-label]');
  const reset = $<HTMLButtonElement>('[data-action="reset"]');
  if (label) label.textContent = done > 0 ? `Продолжить с вопроса ${(saved?.current ?? 0) + 1}` : 'Начать тест';
  if (reset) reset.hidden = done === 0;
}

// ---------- test ----------
function start() {
  const saved = load();
  if (saved) {
    state.current = saved.current;
    state.answers = saved.answers;
  }
  show('test');
  renderQuestion();
}

function renderQuestion() {
  const q = PAIRS[state.current];
  if (!q) return;
  const ans = state.answers[state.current] ?? null;

  $('[data-q-current]')!.textContent = String(state.current + 1);
  // replay the enter animation when the question changes
  const duel = $('[data-duel]');
  if (duel && duel.dataset['q'] !== String(state.current)) {
    duel.dataset['q'] = String(state.current);
    duel.classList.remove('q-anim');
    void duel.offsetWidth;
    duel.classList.add('q-anim');
  }
  for (const card of $$('[data-side]')) {
    const side = card.dataset['side'] as 'left' | 'right';
    $('[data-text]', card)!.textContent = q[side].text;
    const chosen = ans != null && (side === 'left' ? ans <= 2 : ans >= 4);
    card.dataset['chosen'] = String(chosen);
  }
  for (const btn of $$('[data-scale] [data-val]')) {
    btn.setAttribute('aria-checked', String(Number(btn.dataset['val']) === ans));
  }

  const pct = Math.round((countAnswered(state.answers) / TOTAL) * 100);
  $('[data-progress-pct]')!.textContent = `${pct}%`;
  $('[data-progress-fill]')!.style.width = `${pct}%`;
  $('[data-progressbar]')?.setAttribute('aria-valuenow', String(pct));

  const isLast = state.current === TOTAL - 1;
  $<HTMLButtonElement>('[data-action="finish"]')!.hidden = !isLast;
  $<HTMLButtonElement>('[data-action="next"]')!.hidden = isLast;
  $<HTMLButtonElement>('[data-action="prev"]')!.disabled = state.current === 0;
}

function answer(val: Exclude<Answer, null>) {
  state.answers[state.current] = val;
  savedAttemptId = null;
  save();
  renderQuestion();
  window.clearTimeout(advanceTimer);
  advanceTimer = window.setTimeout(() => {
    if (state.current < TOTAL - 1) go(1);
    else finish();
  }, AUTO_ADVANCE_MS);
}

function go(delta: 1 | -1) {
  window.clearTimeout(advanceTimer);
  const next = state.current + delta;
  if (next < 0 || next >= TOTAL) return;
  state.current = next;
  save();
  renderQuestion();
}

function finish() {
  const answered = countAnswered(state.answers);
  if (answered < TOTAL * 0.9) {
    const ok = window.confirm(`Ты ответил на ${answered} из ${TOTAL}. Результат будет менее точным. Всё равно показать?`);
    if (!ok) return;
  }
  viewingStored = false;
  renderResults();
  show('results');
  void saveAttempt();
}

// ---------- persistence in the platform (Supabase) ----------
function saveStatus(kind: 'info' | 'ok' | 'bad' | 'login', html: string) {
  const colors = { info: 'bg-paper text-ink', ok: 'bg-strat-soft text-ok', bad: 'bg-infl-soft text-bad', login: 'bg-brand-50 text-ink' } as const;
  $('[data-save-status]')!.innerHTML = `<div class="inline-flex flex-wrap items-center gap-3 rounded-xl px-4 py-3 text-sm ${colors[kind]}">${html}</div>`;
}

async function saveAttempt() {
  if (!isConfigured() || savedAttemptId) return;
  const profile = await getProfile();
  if (!profile) {
    saveStatus('login', 'Результат пока сохранён только на этом устройстве.' +
      ' <a class="font-semibold text-brand hover:underline" href="/login?next=%2Fstrengths%3Fsave%3D1">Войти и сохранить в кабинет →</a>');
    return;
  }
  saveStatus('info', 'Сохраняем в кабинет…');
  const ranks = currentRanks();
  const { data, error } = await supabase()
    .from('strengths_attempts')
    .insert({
      user_id: profile.id,
      engine_version: ENGINE_VERSION,
      answers: state.answers,
      answered_count: countAnswered(state.answers),
      ranking: ranks.map((r) => r.theme),
      scores: Object.fromEntries(ranks.map((r) => [r.theme, Number(r.score.toFixed(5))])),
    })
    .select('id')
    .single();
  if (error || !data) {
    console.error(error);
    saveStatus('bad', 'Не удалось сохранить в кабинет. Проверь интернет и обнови страницу — ответы не потеряются.');
    return;
  }
  savedAttemptId = (data as { id: string }).id;
  history.replaceState(null, '', `/strengths?attempt=${savedAttemptId}`);
  saveStatus('ok', 'Сохранено в <a class="font-semibold underline" href="/me">твой кабинет</a>.');
}

async function openStoredAttempt(id: string) {
  if (!isConfigured()) return false;
  const profile = await getProfile();
  if (!profile) {
    location.replace(`/login?next=${encodeURIComponent(location.pathname + location.search)}`);
    return true;
  }
  const { data, error } = await supabase()
    .from('strengths_attempts')
    .select('id, user_id, answers, created_at, profiles(full_name, grade)')
    .eq('id', id)
    .maybeSingle();
  if (error || !data) {
    saveStatus('bad', 'Результат не найден или нет доступа.');
    return false;
  }
  const row = data as unknown as Pick<AttemptRow, 'id' | 'user_id' | 'answers' | 'created_at'> & {
    profiles: Pick<Profile, 'full_name' | 'grade'> | null;
  };
  state.answers = row.answers.map((a) => (a == null ? null : (a as Answer)));
  savedAttemptId = row.id;
  viewingStored = true;
  renderResults();

  const own = row.user_id === profile.id;
  if (!own) {
    const who = row.profiles?.full_name || 'Ученик';
    $('[data-results-eyebrow]')!.textContent = `Результат ученика${row.profiles?.grade ? ` · ${row.profiles.grade}` : ''}`;
    $('[data-results-title]')!.textContent = who;
  }
  for (const el of $$('[data-own-only]')) el.hidden = !own;
  saveStatus('info', `Попытка от ${formatDate(row.created_at)}. <a class="font-semibold text-brand hover:underline" href="${own ? '/me' : '/admin'}">${own ? '← В кабинет' : '← К списку учеников'}</a>`);
  show('results');
  return true;
}

async function saveOfficial() {
  if (!isConfigured() || state.official.length !== 5) return;
  const profile = await getProfile();
  if (!profile?.email) return;
  // Requires the student to be in the school roster; silently skip otherwise.
  const { error } = await supabase()
    .from('gallup_reports')
    .upsert({ email: profile.email, top5: state.official }, { onConflict: 'email' });
  if (error) console.warn(error.message);
}

async function prefillStudent() {
  const input = $<HTMLInputElement>('[data-student]');
  if (!input || input.value || !isConfigured()) return;
  const profile = await getProfile();
  if (profile?.full_name) input.value = [profile.full_name, profile.grade].filter(Boolean).join(', ');
}

// ---------- results ----------
function currentRanks(): RankedTheme[] {
  return rankThemes(calculateScores(PAIRS, state.answers, C_OTHER));
}

function renderResults() {
  const ranks = currentRanks();
  const rankOf = new Map(ranks.map((r) => [r.theme, r.rank]));
  const answered = countAnswered(state.answers);
  $('[data-answered-note]')!.textContent = `Отвечено ${answered} из ${TOTAL} вопросов.`;

  // Mosaic
  const mosaic = $('[data-mosaic]')!;
  mosaic.innerHTML = DOMAINS.map((d) => {
    const tiles = themesOf(d.id)
      .sort((a, b) => rankOf.get(a.name)! - rankOf.get(b.name)!)
      .map((t) => {
        const rank = rankOf.get(t.name)!;
        const o = 1 - ((rank - 1) / 33) * 0.85;
        return `<div class="tile" style="--o:${o.toFixed(2)};--delay:${((rank - 1) * 0.03).toFixed(2)}s" title="${t.name} — место ${rank}"
          ${o < 0.5 ? 'data-light' : ''} ${rank <= 5 ? 'data-top' : ''}><span>${t.name}</span>${rank <= 5 ? `<b>${rank}</b>` : ''}</div>`;
      })
      .join('');
    return `<div class="d-${d.id} flex flex-col gap-1.5 sm:gap-2"><p class="mb-1 truncate text-[10px] font-semibold uppercase tracking-wide" style="color:var(--dc)">${d.name}</p>${tiles}</div>`;
  }).join('');
  mosaic.classList.remove('reveal');
  void mosaic.offsetWidth;
  mosaic.classList.add('reveal');

  // Top-5
  $('[data-top5]')!.innerHTML = ranks
    .slice(0, 5)
    .map((r) => {
      const t = getTheme(r.theme)!;
      const d = getDomain(t.domain);
      return `<li class="card pop-in d-${t.domain} relative overflow-hidden p-5" style="--i:${r.rank - 1}">
        <span class="absolute inset-x-0 top-0 h-1" style="background:var(--dc)"></span>
        <div class="flex items-center justify-between">
          <span class="font-display text-3xl font-bold" style="color:var(--dc)">${r.rank}</span>
          <span class="rounded-full px-2 py-0.5 text-[11px] font-semibold" style="background:var(--dc-soft);color:var(--dc)">${esc(d.name)}</span>
        </div>
        <h3 class="mt-4 text-lg font-semibold [overflow-wrap:anywhere] lg:text-base xl:text-lg">${esc(t.name)}</h3>
        <p class="mt-3 text-sm leading-relaxed text-ink/80">${esc(t.description)}</p>
      </li>`;
    })
    .join('');

  // Domains: how many themes of each domain are in the top-10
  const top10 = new Set(ranks.slice(0, 10).map((r) => r.theme));
  $('[data-domains]')!.innerHTML = DOMAINS.map((d) => {
    const themes = themesOf(d.id);
    const inTop = themes.filter((t) => top10.has(t.name)).sort((a, b) => rankOf.get(a.name)! - rankOf.get(b.name)!);
    const pips = themes.map((_, i) => `<i class="h-1.5 flex-1 rounded-full" style="background:var(--dc);opacity:${i < inTop.length ? 1 : 0.15}"></i>`).join('');
    return `<div class="card pop-in d-${d.id} p-5" style="--i:${DOMAINS.indexOf(d)}">
      <p class="text-sm font-semibold" style="color:var(--dc)">${esc(d.name)}</p>
      <p class="mt-2 font-display text-3xl font-bold">${inTop.length}<span class="ml-1.5 font-sans text-sm font-medium text-muted">из ${themes.length} в топ-10</span></p>
      <div class="mt-3 flex gap-1">${pips}</div>
      <p class="mt-3 text-sm text-muted">${inTop.length ? inTop.map((t) => esc(t.name)).join(', ') : 'Нет тем в топ-10'}</p>
    </div>`;
  }).join('');

  // Ladder
  $('[data-ladder]')!.innerHTML = ranks
    .map((r) => {
      const t = getTheme(r.theme)!;
      return `<li class="d-${t.domain} flex items-center gap-3 border-b border-line py-2.5 text-sm ${r.rank <= 5 ? 'font-semibold' : ''}">
        <span class="w-6 text-right tabular-nums text-muted">${r.rank}</span>
        <span class="h-2.5 w-2.5 shrink-0 rounded-full" style="background:var(--dc)"></span>
        <span>${esc(t.name)}</span><span class="ml-auto truncate text-xs text-muted">${esc(getDomain(t.domain).name)}</span>
      </li>`;
    })
    .join('');

  syncOfficialUI();
}

// ---------- official top-5 (optional) ----------
function setOfficial(list: string[]) {
  state.official = list.slice(0, 5);
  syncOfficialUI();
}

function syncOfficialUI(unmatched: string[] = []) {
  for (const chip of $$<HTMLButtonElement>('[data-chip]')) {
    const i = state.official.indexOf(chip.dataset['chip']!);
    chip.setAttribute('aria-pressed', String(i >= 0));
    chip.textContent = i >= 0 ? `${i + 1}. ${chip.dataset['chip']}` : chip.dataset['chip']!;
  }
  const n = state.official.length;
  const preview = $('[data-top5-preview]')!;
  let html =
    n === 0
      ? 'Введи 5 тем через запятую — здесь появится то, что распознано.'
      : n < 5
        ? `<span class="text-warn">Распознано ${n} из 5:</span> <b class="text-ink">${state.official.map(esc).join(', ')}</b>`
        : `<span class="text-ok">Распознаны все 5:</span> <b class="text-ink">${state.official.map(esc).join(', ')}</b>`;
  if (unmatched.length) {
    html += `<br><span class="text-bad">Не распознано: ${unmatched.map((u) => `«${esc(u)}»`).join(', ')}. Названия пишутся на английском, как в отчёте.</span>`;
  }
  preview.innerHTML = html;
  $('[data-meta]')!.hidden = n !== 5;
}

function radioValue(name: string): string {
  return $<HTMLInputElement>(`input[name="${name}"]:checked`)?.value ?? 'unknown';
}

function buildPayload() {
  const ranks = currentRanks();
  return {
    source: 'dls-compass',
    timestamp: new Date().toISOString(),
    user_name: ($<HTMLInputElement>('[data-student]')?.value ?? '').trim().slice(0, 80),
    answers_count: countAnswered(state.answers),
    predicted_top5: ranks.slice(0, 5).map((r) => ({ theme: r.theme, score: Number(r.score.toFixed(4)) })),
    gallup_top5: state.official.map((theme, i) => ({ theme, rank: i + 1 })),
    gallup_meta: state.official.length === 5
      ? { gallup_date: radioValue('gallup-date'), gallup_confidence: radioValue('gallup-confidence') }
      : {},
    all_ranks: ranks.map((r) => ({ theme: r.theme, rank: r.rank, score: Number(r.score.toFixed(4)) })),
  };
}

function status(kind: 'info' | 'ok' | 'bad', html: string) {
  const colors = { info: 'bg-paper text-ink', ok: 'bg-strat-soft text-ok', bad: 'bg-infl-soft text-bad' } as const;
  $('[data-submit-status]')!.innerHTML = `<div class="rounded-xl px-4 py-3 text-sm ${colors[kind]}">${html}</div>`;
}

async function submit(btn: HTMLButtonElement) {
  const payload = buildPayload();
  if (payload.gallup_top5.length > 0 && payload.gallup_top5.length < 5) {
    status('bad', 'Нужно указать все 5 тем из официального отчёта — или очистить поле.');
    return;
  }
  btn.disabled = true;
  status('info', 'Отправляем…');
  void saveOfficial();
  try {
    const res = await fetch('/api/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
    if (!res.ok || !data.ok) throw new Error(data.error ?? `HTTP ${res.status}`);
    let note = 'Результат отправлен. Спасибо!';
    if (payload.gallup_top5.length === 5) {
      const match = overlap(payload.predicted_top5.map((t) => t.theme), state.official);
      note += ` Совпало с официальным отчётом: <b>${match} из 5</b>.`;
    }
    status('ok', note);
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'неизвестная ошибка';
    status('bad', `Не удалось отправить (${esc(msg)}). Скачай JSON и передай его career developer'у.`);
  } finally {
    btn.disabled = false;
  }
}

function download() {
  const blob = new Blob([JSON.stringify(buildPayload(), null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = Object.assign(document.createElement('a'), { href: url, download: `strengths-${new Date().toISOString().slice(0, 10)}.json` });
  a.click();
  URL.revokeObjectURL(url);
}

// ---------- wiring ----------
async function route() {
  const params = new URLSearchParams(location.search);
  const attempt = params.get('attempt');
  if (attempt && (await openStoredAttempt(attempt))) return;
  // Returning from /login with a finished test: show and save it.
  if (params.get('save') === '1') {
    const saved = load();
    if (saved && countAnswered(saved.answers) > 0) {
      state.answers = saved.answers;
      state.current = saved.current;
      history.replaceState(null, '', '/strengths');
      renderResults();
      show('results');
      void saveAttempt();
      return;
    }
  }
}

function init() {
  renderIntro();
  void route();
  void prefillStudent();

  document.addEventListener('click', (e) => {
    const target = e.target as Element;
    const action = target.closest<HTMLButtonElement>('[data-action]');
    if (action) {
      switch (action.dataset['action']) {
        case 'start': start(); break;
        case 'reset':
          if (window.confirm('Начать тест заново? Текущие ответы будут удалены.')) { clear(); start(); }
          break;
        case 'prev': go(-1); break;
        case 'next': go(1); break;
        case 'finish': finish(); break;
        case 'submit': void submit(action); break;
        case 'download': download(); break;
        case 'restart':
          if (viewingStored) { location.href = '/strengths'; break; }
          if (window.confirm('Пройти тест заново? Текущие ответы будут удалены.')) {
            clear(); history.replaceState(null, '', '/strengths'); renderIntro(); show('intro');
          }
          break;
      }
      return;
    }
    const side = target.closest<HTMLElement>('[data-side]');
    if (side) return answer(side.dataset['side'] === 'left' ? 1 : 5);
    const val = target.closest<HTMLElement>('[data-scale] [data-val]');
    if (val) return answer(Number(val.dataset['val']) as Exclude<Answer, null>);
    const chip = target.closest<HTMLElement>('[data-chip]');
    if (chip) {
      const name = chip.dataset['chip']!;
      const list = state.official.includes(name) ? state.official.filter((t) => t !== name) : [...state.official, name];
      if (list.length > 5) return;
      setOfficial(list);
      const input = $<HTMLTextAreaElement>('[data-top5-input]');
      if (input) input.value = state.official.join(', ');
    }
  });

  $<HTMLTextAreaElement>('[data-top5-input]')?.addEventListener('input', (e) => {
    const { matched, unmatched } = parseTop5((e.target as HTMLTextAreaElement).value);
    state.official = matched;
    syncOfficialUI(unmatched);
  });

  document.addEventListener('keydown', (e) => {
    if ($('[data-screen="test"]')?.hidden) return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const k = e.key.toLowerCase();
    if (k >= '1' && k <= '5') answer(Number(k) as Exclude<Answer, null>);
    else if (k === 'a' || k === 'ф') answer(1);
    else if (k === 'd' || k === 'в') answer(5);
    else if (e.key === 'ArrowLeft') go(-1);
    else if (e.key === 'ArrowRight') go(1);
  });
}

init();
