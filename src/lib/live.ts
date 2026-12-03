// Fresh DLS indicators from /api/dls/student (cached server-side, see dls-cache.ts).
import { accessToken, type DlsStats } from './supabase.ts';
import type { StudentData } from './student.ts';

export interface LiveDls {
  source: 'live' | 'cache' | 'none';
  night: boolean;
  updatedAt?: string;
  photoUrl?: string | null;
  mentor?: string | null;
  englishLevel?: string | null;
  grade?: string | null;
  stats?: DlsStats | null;
}

export async function fetchLive(email: string, timeoutMs = 8000): Promise<LiveDls | null> {
  try {
    const token = await accessToken();
    if (!token) return null;
    const res = await fetch(`/api/dls/student?email=${encodeURIComponent(email)}`, {
      headers: { Authorization: `Bearer ${token}` },
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (!res.ok) return null;
    const body = (await res.json()) as LiveDls & { ok?: boolean };
    return body.ok ? body : null;
  } catch {
    return null;
  }
}

/** Overlay live values on data loaded from the database. */
export function applyLive(d: StudentData, live: LiveDls | null): void {
  if (!live || live.source === 'none' || !d.member) return;
  if (live.stats) d.member.dls_stats = live.stats;
  if (live.photoUrl) d.photoUrl = live.photoUrl;
  if (live.mentor) d.member.mentor = live.mentor;
  if (live.englishLevel) d.member.english_level = live.englishLevel;
}

/** "обновлено 12 мин назад" */
export function liveLabel(live: LiveDls | null, fallback: string | null | undefined): string {
  const at = live?.updatedAt ?? fallback;
  if (!at) return 'Данные DLS ещё не загружены';
  const min = Math.max(0, Math.round((Date.now() - new Date(at).getTime()) / 60000));
  const ago = min < 1 ? 'только что' : min < 60 ? `${min} мин назад` : min < 1440 ? `${Math.round(min / 60)} ч назад` : new Date(at).toLocaleDateString('ru-RU');
  return `Данные DLS: ${ago}${live?.night ? ' · ночью не обновляются' : ''}`;
}
