// Server-only helpers for admin endpoints.
// The endpoints act *as the signed-in admin*: we forward their Supabase access
// token, so every write still goes through Row Level Security. No service key.
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { PUBLIC_SUPABASE_ANON_KEY, PUBLIC_SUPABASE_URL } from 'astro:env/client';
import { DLS_API_KEY, DLS_API_URL } from 'astro:env/server';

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
  psychometry?: {
    mbti?: string;
    mbtiTitle?: string;
    mbtiFile?: string;
    intelligences?: Record<string, number>;
    gallup?: unknown;
  };
}

export async function fetchDlsStudents(fields: string[]): Promise<DlsStudent[]> {
  if (!DLS_API_KEY) throw new HttpError(500, 'DLS_API_KEY не задан в настройках Vercel');
  const url = `${DLS_API_URL.replace(/\/$/, '')}/students?fields=${fields.join(',')}`;
  const res = await fetch(url, { headers: { 'X-API-Key': DLS_API_KEY, Accept: 'application/json' } });
  if (res.status === 401) throw new HttpError(502, 'DLS API отклонил ключ (401)');
  if (!res.ok) throw new HttpError(502, `DLS API ответил ${res.status}`);
  const body = (await res.json()) as { data?: DlsStudent[] };
  return (body.data ?? []).filter((s) => typeof s.email === 'string' && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(s.email.trim()));
}

export const emailOf = (s: DlsStudent) => s.email.trim().toLowerCase();

export function errorResponse(e: unknown): Response {
  if (e instanceof HttpError) return json({ ok: false, error: e.message }, e.status);
  console.error(e);
  return json({ ok: false, error: 'Внутренняя ошибка сервера' }, 500);
}
