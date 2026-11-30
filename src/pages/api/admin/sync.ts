// POST /api/admin/sync — pull students and psychometry from the DLS Student API
// into the roster (members), mbti_results, gardner_results and gallup_reports.
// Roles are never changed by the sync; new people are added as students.
import type { APIRoute } from 'astro';
import { normalizeMbti, DLS_INTELLIGENCE_KEYS } from '@/lib/assessments';
import { dlsStats, emailOf, errorResponse, fetchDlsStudents, json, requireAdmin } from '@/lib/server/admin';

export const prerender = false;

const httpUrl = (v: unknown): string | null =>
  typeof v === 'string' && /^https?:\/\/\S+$/.test(v.trim()) ? v.trim() : null;

export const POST: APIRoute = async ({ request }) => {
  try {
    const db = await requireAdmin(request);
    const students = await fetchDlsStudents([
      'id', 'name', 'class', 'email', 'mentor', 'englishLevel', 'psychometry',
      'overallScore', 'overall', 'academic', 'reading', 'sport', 'leadership', 'careerDev', 'behaviorBreakdown',
    ]);
    const now = new Date().toISOString();
    if (!students.length) return json({ ok: false, error: 'DLS API вернул 0 учеников с почтой — проверь ключ и доступ к таблице.' }, 502);

    const members = students.map((s) => ({
      email: emailOf(s),
      full_name: String(s.name ?? '').trim().slice(0, 120),
      grade: s.class ? String(s.class) : null,
      dls_id: String(s.id),
      mentor: s.mentor?.trim() || null,
      english_level: s.englishLevel?.trim() || null,
      dls_stats: dlsStats(s),
      synced_at: now,
    }));
    const m = await db.from('members').upsert(members, { onConflict: 'email' });
    if (m.error) return json({ ok: false, error: `members: ${m.error.message}` }, 500);

    const mbti = students.flatMap((s) => {
      const type = normalizeMbti(s.psychometry?.mbti ?? '');
      if (!type) return [];
      return [{
        email: emailOf(s),
        type,
        title: s.psychometry?.mbtiTitle?.trim() || null,
        file_url: httpUrl(s.psychometry?.mbtiFile),
      }];
    });
    if (mbti.length) {
      const r = await db.from('mbti_results').upsert(mbti, { onConflict: 'email' });
      if (r.error) return json({ ok: false, error: `mbti: ${r.error.message}` }, 500);
    }

    const gardner = students.flatMap((s) => {
      const raw = s.psychometry?.intelligences ?? {};
      const scores: Record<string, number> = {};
      for (const [k, v] of Object.entries(raw)) {
        const id = DLS_INTELLIGENCE_KEYS[k.toLowerCase()];
        const n = Number(v);
        if (id && Number.isFinite(n)) scores[id] = n;
      }
      // all zeros = not taken yet
      if (!Object.values(scores).some((v) => v > 0)) return [];
      return [{ email: emailOf(s), scores }];
    });
    if (gardner.length) {
      const r = await db.from('gardner_results').upsert(gardner, { onConflict: 'email' });
      if (r.error) return json({ ok: false, error: `gardner: ${r.error.message}` }, 500);
    }

    const gallup = students.flatMap((s) => {
      const url = httpUrl(s.psychometry?.gallup);
      return url ? [{ email: emailOf(s), dls_url: url }] : [];
    });
    if (gallup.length) {
      const r = await db.from('gallup_reports').upsert(gallup, { onConflict: 'email' });
      if (r.error) return json({ ok: false, error: `gallup: ${r.error.message}` }, 500);
    }

    console.log(`[sync] members ${members.length}, mbti ${mbti.length}, gardner ${gardner.length}, gallup ${gallup.length}`);
    return json({ ok: true, students: members.length, mbti: mbti.length, gardner: gardner.length, gallup: gallup.length, at: now });
  } catch (e) {
    return errorResponse(e);
  }
};

export const ALL: APIRoute = () => json({ ok: false, error: 'Method not allowed' }, 405);
