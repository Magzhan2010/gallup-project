// School-wide data for teacher pages (list, teams, analytics). RLS limits it to staff.
import { supabase, type GardnerRow, type MbtiRow, type MemberRow, type Profile } from './supabase.ts';
import type { DomainId } from './strengths/themes.ts';
import { MIN_COMPLETED_ANSWERS } from './strengths/completion.ts';
import { leadingDomain } from './teams.ts';

export { buildTeams, leadingDomain } from './teams.ts';

export interface RosterStudent {
  email: string;
  name: string;
  grade: string;
  hasAccount: boolean;
  ranking: string[];
  leading: DomainId | null;
  mbti: MbtiRow | null;
  gardner: GardnerRow | null;
  overall: number | null;
}

export async function loadRoster(): Promise<RosterStudent[]> {
  const db = supabase();
  const [members, profiles, attempts, mbti, gardner, official] = await Promise.all([
    db.from('members').select('email, full_name, grade, role, dls_stats'),
    db.from('profiles').select('id, email'),
    db.from('strengths_attempts').select('user_id, created_at, ranking').gte('answered_count', MIN_COMPLETED_ANSWERS).order('created_at', { ascending: false }),
    db.from('mbti_results').select('email, type, title'),
    db.from('gardner_results').select('email, scores'),
    db.from('gallup_reports').select('email, top5'),
  ]);
  const idToEmail = new Map(((profiles.data ?? []) as Pick<Profile, 'id' | 'email'>[]).map((p) => [p.id, p.email ?? '']));
  const rankingByEmail = new Map<string, string[]>();
  for (const a of (attempts.data ?? []) as { user_id: string; ranking: string[] }[]) {
    const e = idToEmail.get(a.user_id);
    if (e && !rankingByEmail.has(e)) rankingByEmail.set(e, a.ranking);
  }
  for (const o of (official.data ?? []) as { email: string; top5: string[] | null }[]) {
    if (o.top5?.length && !rankingByEmail.has(o.email)) rankingByEmail.set(o.email, o.top5);
  }
  const accountEmails = new Set(idToEmail.values());
  const mb = new Map(((mbti.data ?? []) as MbtiRow[]).map((m) => [m.email, m]));
  const gd = new Map(((gardner.data ?? []) as GardnerRow[]).map((g) => [g.email, g]));

  return ((members.data ?? []) as MemberRow[])
    .filter((m) => m.role === 'student' || Boolean(m.grade))
    .map((m) => {
      const ranking = rankingByEmail.get(m.email) ?? [];
      return {
        email: m.email,
        name: m.full_name,
        grade: m.grade ?? '',
        hasAccount: accountEmails.has(m.email),
        ranking,
        leading: leadingDomain(ranking),
        mbti: mb.get(m.email) ?? null,
        gardner: gd.get(m.email) ?? null,
        overall: m.dls_stats?.overallScore ?? null,
      };
    })
    .sort((a, b) => a.grade.localeCompare(b.grade, 'ru', { numeric: true }) || a.name.localeCompare(b.name, 'ru'));
}
