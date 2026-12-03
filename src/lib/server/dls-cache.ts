// Live DLS data, fetched the same way DLS TV does it:
// - at most once every 55 minutes during the day;
// - not at all at night (20:00–07:00, Qyzylorda time) — the evening list is kept;
// - if the school site does not answer, the last good list is kept.
// The list lives in the function's memory; after a cold start the database copy
// (members.dls_stats, refreshed by the admin sync) is used until the next fetch.
import { fetchDlsStudents, type DlsStudent } from './admin.ts';

const TTL_MS = 55 * 60 * 1000;
const TZ_OFFSET_H = 5; // Asia/Qyzylorda, UTC+5
const LIVE_FIELDS = [
  'id', 'name', 'class', 'email', 'mentor', 'englishLevel', 'photoUrl', 'arrivalDate',
  'overallScore', 'overall', 'academic', 'reading', 'sport', 'leadership', 'careerDev', 'behaviorBreakdown', 'psychometry',
];

interface Roster { at: number; byEmail: Map<string, DlsStudent> }
let cache: Roster | null = null;
let inflight: Promise<Roster | null> | null = null;

export function isNight(now = new Date()): boolean {
  const h = (now.getUTCHours() + TZ_OFFSET_H) % 24;
  return h >= 20 || h < 7;
}

async function refresh(): Promise<Roster | null> {
  try {
    const list = await fetchDlsStudents(LIVE_FIELDS);
    if (!list.length) return cache;
    cache = { at: Date.now(), byEmail: new Map(list.map((s) => [s.email.trim().toLowerCase(), s])) };
    return cache;
  } catch (e) {
    console.error('[dls-cache] refresh failed, keeping last list', e instanceof Error ? e.message : e);
    return cache;
  } finally {
    inflight = null;
  }
}

/** Current roster: cached, refreshed when older than 55 min (daytime only). */
export async function dlsRoster(): Promise<{ roster: Roster | null; source: 'live' | 'cache' | 'none' }> {
  const fresh = cache && Date.now() - cache.at < TTL_MS;
  if (fresh || (cache && isNight())) return { roster: cache, source: 'cache' };
  if (isNight()) return { roster: null, source: 'none' };
  const before = cache?.at;
  inflight ??= refresh();
  const roster = await inflight;
  return { roster, source: roster && roster.at !== before ? 'live' : roster ? 'cache' : 'none' };
}
