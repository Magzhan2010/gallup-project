// POST /api/submit — receives a strengths result and forwards it to the
// career developer's Telegram chat. Runs as a Vercel serverless function.
// Secrets: TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID (Vercel → Settings → Environment Variables).
import type { APIRoute } from 'astro';
import { getSecret } from 'astro:env/server';
import { THEME_NAMES } from '@/lib/strengths/themes.ts';

export const prerender = false;

const KNOWN = new Set(THEME_NAMES);
const MAX_LEN = 4000;

interface RankItem { theme: string; rank?: number; score?: number }
interface Payload {
  timestamp: string;
  user_name: string;
  answers_count: number;
  predicted_top5: RankItem[];
  gallup_top5: RankItem[];
  gallup_meta: { gallup_date?: string; gallup_confidence?: string };
  all_ranks: RankItem[];
}

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

const isRankList = (v: unknown, max: number): v is RankItem[] =>
  Array.isArray(v) && v.length <= max && v.every((x) => x && typeof x === 'object' && KNOWN.has((x as RankItem).theme));

function validate(raw: unknown): Payload | null {
  if (!raw || typeof raw !== 'object') return null;
  const p = raw as Record<string, unknown>;
  if (typeof p['answers_count'] !== 'number' || p['answers_count'] < 0 || p['answers_count'] > 200) return null;
  if (!isRankList(p['predicted_top5'], 5) || !isRankList(p['all_ranks'], 34)) return null;
  const gallup = p['gallup_top5'] ?? [];
  if (!isRankList(gallup, 5)) return null;
  const meta = (p['gallup_meta'] && typeof p['gallup_meta'] === 'object' ? p['gallup_meta'] : {}) as Payload['gallup_meta'];
  return {
    timestamp: typeof p['timestamp'] === 'string' ? p['timestamp'] : new Date().toISOString(),
    user_name: typeof p['user_name'] === 'string' ? p['user_name'].slice(0, 80) : '',
    answers_count: p['answers_count'],
    predicted_top5: p['predicted_top5'],
    gallup_top5: gallup,
    gallup_meta: meta,
    all_ranks: p['all_ranks'],
  };
}

export const POST: APIRoute = async ({ request }) => {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return json({ ok: false, error: 'Invalid JSON' }, 400);
  }
  const payload = validate(body);
  if (!payload) return json({ ok: false, error: 'Malformed payload' }, 400);

  const token = getSecret('TELEGRAM_BOT_TOKEN');
  const chatId = getSecret('TELEGRAM_CHAT_ID');
  if (!token || !chatId) {
    console.error('TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID is not set');
    return json({ ok: false, error: 'Server is not configured' }, 500);
  }

  for (const text of split(format(payload))) {
    try {
      const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chat_id: chatId, text, parse_mode: 'HTML', disable_web_page_preview: true }),
      });
      const tg = (await res.json()) as { ok: boolean; description?: string };
      if (!tg.ok) return json({ ok: false, error: tg.description ?? `HTTP ${res.status}` }, 502);
    } catch (e) {
      return json({ ok: false, error: e instanceof Error ? e.message : 'Network error' }, 502);
    }
  }
  return json({ ok: true });
};

export const ALL: APIRoute = () => json({ ok: false, error: 'Method not allowed' }, 405);

// ---------- message formatting ----------
const esc = (s: unknown) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function split(text: string): string[] {
  if (text.length <= MAX_LEN) return [text];
  const cut = text.indexOf('📋');
  return cut > 0 ? [text.slice(0, cut).trim(), text.slice(cut).trim()] : [text.slice(0, MAX_LEN), text.slice(MAX_LEN)];
}

function format(p: Payload): string {
  const dateLabels: Record<string, string> = { lt3m: '🟢 <3 мес', '3to6m': '🟡 3-6 мес', '6to12m': '🟠 6-12 мес', gt1y: '🔴 >1 года', unknown: '⚪ неизв.' };
  const confLabels: Record<string, string> = { pdf: '🟢 отчёт', good: '🟡 помню', rough: '🟠 примерно', guess: '🔴 угадывает' };
  const when = new Date(p.timestamp).toLocaleString('ru-RU', { timeZone: 'Asia/Almaty' });
  const hasOfficial = p.gallup_top5.length > 0;
  const lines: string[] = [
    '🧭 <b>DLS Compass — тест сильных сторон</b>',
    `📅 ${when}`,
    p.user_name ? `👤 <b>${esc(p.user_name)}</b>` : '👤 без имени',
    `✅ Ответов: <b>${p.answers_count}/200</b>`,
  ];
  if (hasOfficial) {
    lines.push(`🏷 Давность: ${dateLabels[p.gallup_meta.gallup_date ?? ''] ?? '⚪ —'} | Уверенность: ${confLabels[p.gallup_meta.gallup_confidence ?? ''] ?? '⚪ —'}`);
  }
  lines.push('', '📊 <b>Топ-5 по тесту:</b>');
  p.predicted_top5.forEach((t, i) => lines.push(`  ${i + 1}. ${esc(t.theme)} <i>(${t.score ?? ''})</i>`));
  lines.push('');

  if (hasOfficial) {
    lines.push('🎓 <b>Официальный топ-5:</b>');
    p.gallup_top5.forEach((t, i) => lines.push(`  ${i + 1}. ${esc(t.theme)}`));
    const official = new Set(p.gallup_top5.map((t) => t.theme));
    const match = p.predicted_top5.filter((t) => official.has(t.theme)).length;
    lines.push('', `${match >= 4 ? '🟢' : match >= 2 ? '🟡' : '🔴'} <b>Совпадение топ-5: ${match}/5</b>`, '');
    lines.push('📋 <b>Полный ранг vs официальный:</b>', '<pre>Rank  Theme                 Off   Δ');
    for (const t of p.all_ranks) {
      const off = p.gallup_top5.find((g) => g.theme === t.theme)?.rank;
      const delta = off != null && t.rank != null ? t.rank - off : null;
      lines.push(
        `${String(t.rank ?? '').padStart(2)}   ${esc(t.theme).padEnd(22)}  ${off != null ? String(off).padStart(2) : ' -'}   ${delta != null ? (delta > 0 ? `+${delta}` : String(delta)).padStart(3) : '  -'}`,
      );
    }
    lines.push('</pre>');
  } else {
    lines.push('📋 <b>Полный ранг:</b>', '<pre>Rank  Theme                 Score');
    for (const t of p.all_ranks) lines.push(`${String(t.rank ?? '').padStart(2)}   ${esc(t.theme).padEnd(22)}  ${String(t.score ?? '').padStart(7)}`);
    lines.push('</pre>');
  }
  return lines.join('\n');
}
