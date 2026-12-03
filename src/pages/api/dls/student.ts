// GET /api/dls/student?email=… — fresh school indicators and photo for one student.
// The caller must be signed in; the members row is read with *their* token, so
// Row Level Security decides access (a student sees only themselves, staff their school).
import type { APIRoute } from 'astro';
import { dlsStats, errorResponse, HttpError, json, requireUser } from '@/lib/server/admin';
import { dlsRoster, isNight } from '@/lib/server/dls-cache';

export const prerender = false;

export const GET: APIRoute = async ({ request, url }) => {
  try {
    const email = (url.searchParams.get('email') ?? '').trim().toLowerCase();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) throw new HttpError(400, 'Неверная почта');
    const { db } = await requireUser(request);
    const { data: member } = await db.from('members').select('email').eq('email', email).maybeSingle();
    if (!member) throw new HttpError(404, 'Нет доступа к этому ученику');

    const { roster, source } = await dlsRoster();
    const s = roster?.byEmail.get(email);
    const headers = { 'Cache-Control': 'private, no-store' };
    if (!s) return new Response(JSON.stringify({ ok: true, source: 'none', night: isNight() }), { status: 200, headers: { ...headers, 'Content-Type': 'application/json' } });

    const photo = typeof s.photoUrl === 'string' && s.photoUrl.startsWith('https://') ? s.photoUrl : null;
    return new Response(JSON.stringify({
      ok: true,
      source,
      night: isNight(),
      updatedAt: new Date(roster!.at).toISOString(),
      photoUrl: photo,
      mentor: s.mentor?.trim() || null,
      englishLevel: s.englishLevel?.trim() || null,
      grade: s.class ? String(s.class) : null,
      stats: dlsStats(s),
    }), { status: 200, headers: { ...headers, 'Content-Type': 'application/json' } });
  } catch (e) {
    return errorResponse(e);
  }
};

export const ALL: APIRoute = () => json({ ok: false, error: 'Method not allowed' }, 405);
