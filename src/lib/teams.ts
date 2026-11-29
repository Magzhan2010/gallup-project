// Pure helpers for teacher pages (no network) — unit-tested.
import type { MbtiRow } from './supabase.ts';
import { getTheme, type DomainId } from './strengths/themes.ts';

export function leadingDomain(ranking: string[]): DomainId | null {
  const counts = new Map<DomainId, number>();
  for (const name of ranking.slice(0, 10)) {
    const d = getTheme(name)?.domain;
    if (d) counts.set(d, (counts.get(d) ?? 0) + 1);
  }
  let best: DomainId | null = null;
  for (const [d, n] of counts) if (!best || n > (counts.get(best) ?? 0)) best = d;
  return best;
}

/** Split students into balanced teams: spread leading domains and MBTI temperaments. */
export function buildTeams<T extends { leading: DomainId | null; mbti: MbtiRow | null; name: string }>(students: T[], teamCount: number): T[][] {
  const n = Math.max(1, Math.min(teamCount, students.length || 1));
  const teams: T[][] = Array.from({ length: n }, () => []);
  const order: (DomainId | null)[] = ['executing', 'influencing', 'relationship', 'strategic', null];
  const sorted = [...students].sort(
    (a, b) => order.indexOf(a.leading) - order.indexOf(b.leading) || (a.mbti?.type ?? 'Z').localeCompare(b.mbti?.type ?? 'Z') || a.name.localeCompare(b.name),
  );
  // Snake draft keeps team sizes equal and mixes the groups.
  sorted.forEach((s, i) => {
    const round = Math.floor(i / n);
    const idx = round % 2 === 0 ? i % n : n - 1 - (i % n);
    teams[idx]!.push(s);
  });
  return teams;
}
