// POST /api/admin/accounts — student logins, created by the school.
//   { action: 'create', emails: string[] } → creates accounts with temporary passwords
//   { action: 'reset', email: string }     → new temporary password for one student
// Only admins. Members are read with the admin's own token (RLS limits them to
// the admin's school); the secret key is used only for the auth calls themselves.
// Temporary passwords are returned once in the response and stored nowhere else.
// On first sign-in the student must set their own password (must_change_password).
import type { APIRoute } from 'astro';
import { errorResponse, HttpError, json, requireAdmin, serviceClient, tempPassword } from '@/lib/server/admin';

export const prerender = false;

interface Result { email: string; name: string; grade: string | null; status: 'created' | 'exists' | 'reset' | 'error'; password?: string; error?: string }
type MemberLite = { email: string; full_name: string; grade: string | null; role: string };

const MAX_BATCH = 20;

async function pool<T, R>(items: T[], size: number, fn: (t: T) => Promise<R>): Promise<R[]> {
  const out: R[] = new Array(items.length);
  let next = 0;
  await Promise.all(Array.from({ length: Math.min(size, items.length) }, async () => {
    while (next < items.length) { const i = next++; out[i] = await fn(items[i]!); }
  }));
  return out;
}

export const POST: APIRoute = async ({ request }) => {
  try {
    const db = await requireAdmin(request);
    const body = (await request.json().catch(() => ({}))) as { action?: string; emails?: unknown; email?: unknown };
    const svc = serviceClient();
    const headers = { 'Cache-Control': 'no-store' };

    if (body.action === 'reset') {
      const email = String(body.email ?? '').trim().toLowerCase();
      const { data: m } = await db.from('members').select('email, full_name, grade, role').eq('email', email).maybeSingle();
      const member = m as MemberLite | null;
      if (!member) throw new HttpError(404, 'Ученик не найден');
      if (member.role === 'admin') throw new HttpError(403, 'Пароль администратора так не сбрасывается');
      const { data: p } = await db.from('profiles').select('id').eq('email', email).maybeSingle();
      const id = (p as { id: string } | null)?.id;
      if (!id) throw new HttpError(404, 'У ученика ещё нет аккаунта — сначала создай его');
      const { data: u } = await svc.auth.admin.getUserById(id);
      const password = tempPassword();
      const { error } = await svc.auth.admin.updateUserById(id, {
        password,
        user_metadata: { ...(u?.user?.user_metadata ?? {}), must_change_password: true },
      });
      if (error) throw new HttpError(502, `Не удалось сбросить пароль: ${error.message}`);
      console.log('[accounts] password reset', email);
      const result: Result = { email, name: member.full_name, grade: member.grade, status: 'reset', password };
      return new Response(JSON.stringify({ ok: true, results: [result] }), { headers: { ...headers, 'Content-Type': 'application/json' } });
    }

    if (body.action !== 'create' || !Array.isArray(body.emails)) throw new HttpError(400, 'Неверный запрос');
    const emails = [...new Set(body.emails.map((e) => String(e).trim().toLowerCase()).filter(Boolean))];
    if (!emails.length) return json({ ok: true, results: [] });
    if (emails.length > MAX_BATCH) throw new HttpError(400, `Не больше ${MAX_BATCH} за раз`);

    const [{ data: ms }, { data: ps }] = await Promise.all([
      db.from('members').select('email, full_name, grade, role').in('email', emails),
      db.from('profiles').select('email').in('email', emails),
    ]);
    const members = (ms as MemberLite[] | null) ?? [];
    const hasAccount = new Set(((ps as { email: string }[] | null) ?? []).map((p) => p.email));

    const results = await pool(members, 5, async (m): Promise<Result> => {
      const base = { email: m.email, name: m.full_name, grade: m.grade };
      if (hasAccount.has(m.email)) return { ...base, status: 'exists' };
      if (m.role === 'admin') return { ...base, status: 'error', error: 'администратор создаётся вручную' };
      const password = tempPassword();
      const { error } = await svc.auth.admin.createUser({
        email: m.email,
        password,
        email_confirm: true,
        user_metadata: { full_name: m.full_name, must_change_password: true },
      });
      if (error) {
        const exists = /already|registered|exists/i.test(error.message);
        return exists ? { ...base, status: 'exists' } : { ...base, status: 'error', error: error.message };
      }
      return { ...base, status: 'created', password };
    });
    const missing = emails.filter((e) => !members.some((m) => m.email === e));
    for (const e of missing) results.push({ email: e, name: '', grade: null, status: 'error', error: 'нет в списке школы' });
    console.log(`[accounts] created ${results.filter((r) => r.status === 'created').length}, exists ${results.filter((r) => r.status === 'exists').length}, errors ${results.filter((r) => r.status === 'error').length}`);
    return new Response(JSON.stringify({ ok: true, results }), { headers: { ...headers, 'Content-Type': 'application/json' } });
  } catch (e) {
    return errorResponse(e);
  }
};

export const ALL: APIRoute = () => json({ ok: false, error: 'Method not allowed' }, 405);
