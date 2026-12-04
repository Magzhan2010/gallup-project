// Server-only helpers for admin endpoints.
// The endpoints act *as the signed-in admin*: we forward their Supabase access
// token, so every write still goes through Row Level Security. No service key.
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { PUBLIC_SUPABASE_ANON_KEY, PUBLIC_SUPABASE_URL } from 'astro:env/client';
import { DLS_API_KEY, DLS_API_URL, SUPABASE_SERVICE_ROLE_KEY } from 'astro:env/server';

export const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  });

export class HttpError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

/**
 * Supabase client with the secret (service role) key — bypasses RLS.
 * Used ONLY to create auth accounts and reset passwords, after requireAdmin().
 */
export function serviceClient(): SupabaseClient {
  if (!SUPABASE_SERVICE_ROLE_KEY) {
    throw new HttpError(500, 'Не задан SUPABASE_SERVICE_ROLE_KEY в Vercel. Добавь секретный ключ Supabase (Project Settings → API Keys → secret / service_role) в Environment Variables для Production и сделай Redeploy.');
  }
  if (!PUBLIC_SUPABASE_URL) throw new HttpError(500, 'Supabase не настроен');
  return createClient(PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
}

/** Readable temporary password, e.g. "dls-7km4-p9xq" (no 0/o/1/l/i). */
export function tempPassword(): string {
  const abc = 'abcdefghjkmnpqrstuvwxyz23456789';
  let chars = '';
  while (chars.length < 8) {
    const bytes = new Uint8Array(16);
    crypto.getRandomValues(bytes);
    // Rejection sampling keeps every character equally likely.
    for (const b of bytes) if (b < 248 && chars.length < 8) chars += abc[b % abc.length];
  }
  return `dls-${chars.slice(0, 4)}-${chars.slice(4)}`;
}

/** Supabase client bound to the signed-in caller (any role). RLS applies to every query. */
export async function requireUser(request: Request): Promise<{ db: SupabaseClient; userId: string }> {
  const token = request.headers.get('authorization')?.replace(/^Bearer\s+/i, '');
  if (!token) throw new HttpError(401, 'Нужен вход в аккаунт');
  if (!PUBLIC_SUPABASE_URL || !PUBLIC_SUPABASE_ANON_KEY) throw new HttpError(500, 'Supabase не настроен');
  const db = createClient(PUBLIC_SUPABASE_URL, PUBLIC_SUPABASE_ANON_KEY, {
    global: { headers: { Authorization: `Bearer ${token}` } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data, error } = await db.auth.getUser(token);
  if (error || !data.user) throw new HttpError(401, 'Сессия истекла, войдите снова');
  return { db, userId: data.user.id };
}

/** Returns a Supabase client bound to the caller, after checking they are an admin. */
export async function requireAdmin(request: Request): Promise<SupabaseClient> {
  const token = request.headers.get('authorization')?.replace(/^Bearer\s+/i, '');
  if (!token) throw new HttpError(401, 'Нужен вход в аккаунт');
  if (!PUBLIC_SUPABASE_URL || !PUBLIC_SUPABASE_ANON_KEY) throw new HttpError(500, 'Supabase не настроен');

  const db = createClient(PUBLIC_SUPABASE_URL, PUBLIC_SUPABASE_ANON_KEY, {
    global: { headers: { Authorization: `Bearer ${token}` } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: userRes, error } = await db.auth.getUser(token);
  if (error || !userRes.user) throw new HttpError(401, 'Сессия истекла, войдите снова');

  const { data: profile } = await db.from('profiles').select('role').eq('id', userRes.user.id).single();
  if ((profile as { role?: string } | null)?.role !== 'admin') throw new HttpError(403, 'Только для администратора');
  return db;
}

// ---------------------------------------------------------------------------
// DLS Student Data API
// ---------------------------------------------------------------------------
export interface DlsStudent {
  id: string;
  name: string;
  class: number;
  email: string;
  mentor?: string;
  englishLevel?: string;
  photoUrl?: string | null;
  arrivalDate?: string;
  overallScore?: number;
  overall?: Record<string, number>;
  academic?: { average?: number; participation?: number };
  reading?: { score?: number; league?: string; level?: string; pagesPerWeek?: number; genres?: string };
  leadership?: { score?: number; league?: string; service?: number; tutoring?: number; initiatives?: number };
  careerDev?: { score?: number; essay?: number; internships?: number; skills?: number; selfAwareness?: number };
  sport?: { overall?: number; achievements?: string };
  behaviorBreakdown?: { score?: number; violations?: number };
  psychometry?: {
    mbti?: string;
    mbtiTitle?: string;
    mbtiFile?: string;
    intelligences?: Record<string, number>;
    gallup?: unknown;
  };
}

export async function fetchDlsStudents(fields: string[]): Promise<DlsStudent[]> {
  if (!DLS_API_KEY) throw new HttpError(500, 'DLS_API_KEY не задан в настройках Vercel (Production)');
  const url = `${DLS_API_URL.replace(/\/$/, '')}/students?fields=${fields.join(',')}`;
  let res: Response;
  try {
    res = await fetch(url, { headers: { 'X-API-Key': DLS_API_KEY, Accept: 'application/json' }, signal: AbortSignal.timeout(20_000) });
  } catch (e) {
    console.error('[dls] request failed', e);
    throw new HttpError(504, `DLS API не ответил: ${e instanceof Error ? e.message : 'нет соединения'}`);
  }
  if (!res.ok) {
    const body = (await res.json().catch(() => null)) as { error?: { code?: string; message?: string } } | null;
    const code = body?.error?.code ?? '';
    const detail = body?.error?.message ?? '';
    console.error('[dls] error', res.status, code, detail);
    if (res.status === 401) throw new HttpError(502, 'DLS API отклонил ключ (401). Проверь DLS_API_KEY в Vercel и сделай Redeploy.');
    throw new HttpError(502, `DLS API ответил ${res.status}${code ? ` (${code})` : ''}${detail ? `: ${detail}` : ''}`);
  }
  const body = (await res.json()) as { data?: DlsStudent[] };
  const all = body.data ?? [];
  const valid = all.filter((s) => typeof s.email === 'string' && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(s.email.trim()));
  console.log(`[dls] students: ${all.length}, with email: ${valid.length}`);
  return valid;
}

export const emailOf = (s: DlsStudent) => s.email.trim().toLowerCase();

const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? Math.round(v * 10) / 10 : undefined);
const str = (v: unknown) => (typeof v === 'string' && v.trim() ? v.trim().slice(0, 80) : undefined);
const clean = <T extends Record<string, unknown>>(o: T) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined));

/** Compact summary of school indicators kept in members.dls_stats. */
export function dlsStats(s: DlsStudent): Record<string, unknown> | null {
  if (typeof s.overallScore !== 'number' && !s.overall) return null;
  const overall = Object.fromEntries(
    ['academ', 'sport', 'behavior', 'leadership', 'careerDev', 'reading'].map((k) => [k, num(s.overall?.[k]) ?? 0]),
  );
  return clean({
    overallScore: num(s.overallScore),
    overall,
    academic: clean({ average: num(s.academic?.average), participation: num(s.academic?.participation) }),
    reading: clean({ score: num(s.reading?.score), league: str(s.reading?.league), level: str(s.reading?.level), pagesPerWeek: num(s.reading?.pagesPerWeek), genres: str(s.reading?.genres) }),
    leadership: clean({ score: num(s.leadership?.score), league: str(s.leadership?.league), service: num(s.leadership?.service), tutoring: num(s.leadership?.tutoring), initiatives: num(s.leadership?.initiatives) }),
    careerDev: clean({ score: num(s.careerDev?.score), essay: num(s.careerDev?.essay), internships: num(s.careerDev?.internships), skills: num(s.careerDev?.skills), selfAwareness: num(s.careerDev?.selfAwareness) }),
    sport: clean({ overall: num(s.sport?.overall), achievements: str(s.sport?.achievements) }),
    behavior: clean({ score: num(s.behaviorBreakdown?.score), violations: num(s.behaviorBreakdown?.violations) }),
  });
}

export function errorResponse(e: unknown): Response {
  if (e instanceof HttpError) {
    console.warn(`[admin] ${e.status} ${e.message}`);
    return json({ ok: false, error: e.message }, e.status);
  }
  console.error(e);
  return json({ ok: false, error: 'Внутренняя ошибка сервера' }, 500);
}
