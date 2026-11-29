// POST /api/admin/sync-photos?offset=0&limit=16 — copy student portraits from the
// DLS API (signed links that expire in ~12 h) into the private "photos" bucket.
// Called in batches by the admin page so each request stays short.
import type { APIRoute } from 'astro';
import { emailOf, errorResponse, fetchDlsStudents, json, requireAdmin } from '@/lib/server/admin';

export const prerender = false;

const MAX_BYTES = 2 * 1024 * 1024;
const TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);

export const POST: APIRoute = async ({ request, url }) => {
  try {
    const db = await requireAdmin(request);
    const offset = Math.max(0, Number(url.searchParams.get('offset') ?? 0) || 0);
    const limit = Math.min(24, Math.max(1, Number(url.searchParams.get('limit') ?? 16) || 16));

    const all = (await fetchDlsStudents(['email', 'photoUrl'])).sort((a, b) => emailOf(a).localeCompare(emailOf(b)));
    const batch = all.slice(offset, offset + limit);

    const results = await Promise.all(
      batch.map(async (s) => {
        const email = emailOf(s);
        if (!s.photoUrl) return { email, ok: false, reason: 'нет фото' };
        try {
          const img = await fetch(s.photoUrl);
          if (!img.ok) return { email, ok: false, reason: `фото ${img.status}` };
          const type = (img.headers.get('content-type') ?? 'image/jpeg').split(';')[0]!.trim();
          if (!TYPES.has(type)) return { email, ok: false, reason: `тип ${type}` };
          const bytes = new Uint8Array(await img.arrayBuffer());
          if (bytes.byteLength > MAX_BYTES) return { email, ok: false, reason: 'слишком большое' };

          const path = `${email}.jpg`;
          const up = await db.storage.from('photos').upload(path, bytes, { contentType: type, upsert: true, cacheControl: '3600' });
          if (up.error) return { email, ok: false, reason: up.error.message };
          await db.from('members').update({ photo_path: path }).eq('email', email);
          return { email, ok: true };
        } catch (e) {
          return { email, ok: false, reason: e instanceof Error ? e.message : 'ошибка' };
        }
      }),
    );

    const next = offset + batch.length < all.length ? offset + batch.length : null;
    return json({
      ok: true,
      total: all.length,
      done: Math.min(offset + batch.length, all.length),
      next,
      saved: results.filter((r) => r.ok).length,
      failed: results.filter((r) => !r.ok),
    });
  } catch (e) {
    return errorResponse(e);
  }
};

export const ALL: APIRoute = () => json({ ok: false, error: 'Method not allowed' }, 405);
