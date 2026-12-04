// Browser Supabase client. The anon key is public by design — all access
// control is enforced in Postgres by Row Level Security (supabase/migrations).
import { createClient, type Session, type SupabaseClient } from '@supabase/supabase-js';
import { PUBLIC_SUPABASE_ANON_KEY, PUBLIC_SUPABASE_URL } from 'astro:env/client';

export type Role = 'student' | 'teacher' | 'admin';

export interface Profile {
  id: string;
  email: string | null;
  full_name: string;
  grade: string | null;
  role: Role;
  school_id: string;
}

export interface MemberRow {
  email: string;
  full_name: string;
  grade: string | null;
  role: Role;
  mentor?: string | null;
  english_level?: string | null;
  photo_path?: string | null;
  synced_at?: string | null;
  position?: string | null;
  dls_stats?: DlsStats | null;
}

export interface DlsStats {
  overallScore?: number;
  overall?: Partial<Record<'academ' | 'sport' | 'behavior' | 'leadership' | 'careerDev' | 'reading', number>>;
  academic?: { average?: number; participation?: number };
  reading?: { score?: number; league?: string; level?: string; pagesPerWeek?: number; genres?: string };
  leadership?: { score?: number; league?: string; service?: number; tutoring?: number; initiatives?: number };
  careerDev?: { score?: number; essay?: number; internships?: number; skills?: number; selfAwareness?: number };
  sport?: { overall?: number; achievements?: string };
  behavior?: { score?: number; violations?: number };
}

export type PortfolioKind = 'olympiad' | 'project' | 'certificate' | 'volunteering' | 'award' | 'internship' | 'sport' | 'other';

export interface PortfolioItem {
  id: string;
  email: string;
  kind: PortfolioKind;
  title: string;
  org: string | null;
  happened_on: string | null;
  description: string | null;
  url: string | null;
  file_path: string | null;
  verified: boolean;
  created_at: string;
}

export interface GoalStep { text: string; done: boolean }
export interface Goal {
  id: string;
  email: string;
  title: string;
  area: 'academic' | 'career' | 'personal' | 'leadership' | 'sport' | 'reading';
  due_on: string | null;
  status: 'todo' | 'doing' | 'done';
  steps: GoalStep[];
  created_at: string;
}

export interface Application {
  id: string;
  email: string;
  university: string;
  country: string | null;
  program: string | null;
  deadline: string | null;
  status: 'planning' | 'preparing' | 'submitted' | 'accepted' | 'waitlist' | 'rejected';
  checklist: GoalStep[];
  notes: string | null;
}

export interface MentorNote {
  id: string;
  email: string;
  author_id: string;
  author_name: string;
  kind: 'note' | 'meeting' | 'recommendation';
  body: string;
  created_at: string;
}

export interface Article {
  id: string;
  author_id: string | null;
  author_name: string;
  title: string;
  summary: string;
  body: string;
  category: import('./opportunities.ts').ArticleCategory;
  status: 'draft' | 'pending' | 'published' | 'rejected';
  review_note: string | null;
  published_at: string | null;
  created_at: string;
  updated_at: string;
  article_likes?: { count: number }[];
}

export interface Opportunity {
  id: string;
  title: string;
  kind: import('./opportunities.ts').OpportunityKind;
  org: string | null;
  url: string | null;
  deadline: string | null;
  starts_on: string | null;
  format: 'online' | 'offline' | 'hybrid';
  location: string | null;
  grades: string | null;
  fields: string[];
  description: string | null;
  created_at: string;
}

export interface OpportunitySave {
  opportunity_id: string;
  user_id: string;
  status: 'saved' | 'applied' | 'done';
}

export interface GallupReportRow {
  email: string;
  top5: string[] | null;
  report_url: string | null;
  file_path: string | null;
  dls_url: string | null;
  updated_at: string;
}

export interface MbtiRow {
  email: string;
  type: string;
  title?: string | null;
  file_url?: string | null;
  scores: Record<string, number> | null;
  taken_on: string | null;
}

export interface GardnerRow {
  email: string;
  scores: Record<string, number>;
  taken_on: string | null;
}

export interface AttemptRow {
  id: string;
  user_id: string;
  engine_version: number;
  answers: (number | null)[];
  answered_count: number;
  ranking: string[];
  scores: Record<string, number>;
  created_at: string;
}

let client: SupabaseClient | null = null;

export function isConfigured(): boolean {
  return Boolean(PUBLIC_SUPABASE_URL && PUBLIC_SUPABASE_ANON_KEY);
}

export function supabase(): SupabaseClient {
  if (!client) {
    if (!isConfigured()) throw new Error('Supabase is not configured');
    client = createClient(PUBLIC_SUPABASE_URL!, PUBLIC_SUPABASE_ANON_KEY!, {
      auth: { persistSession: true, autoRefreshToken: true, storageKey: 'dls-compass-auth' },
    });
  }
  return client;
}

export async function getSession(): Promise<Session | null> {
  if (!isConfigured()) return null;
  const { data } = await supabase().auth.getSession();
  return data.session;
}

let profileCache: Promise<Profile | null> | null = null;

export function getProfile(): Promise<Profile | null> {
  profileCache ??= (async () => {
    const session = await getSession();
    if (!session) return null;
    const { data, error } = await supabase()
      .from('profiles')
      .select('id, email, full_name, grade, role, school_id')
      .eq('id', session.user.id)
      .single();
    if (error) {
      console.error(error);
      return null;
    }
    return data as Profile;
  })();
  return profileCache;
}

export async function signIn(email: string, password: string): Promise<string | null> {
  const { error } = await supabase().auth.signInWithPassword({ email, password });
  if (!error) {
    profileCache = null;
    return null;
  }
  if (/invalid login credentials/i.test(error.message)) return 'Неверный email или пароль.';
  if (/email not confirmed/i.test(error.message)) return 'Email ещё не подтверждён. Обратись к администратору школы.';
  if (/rate limit|too many/i.test(error.message)) return 'Слишком много попыток. Подожди минуту и попробуй снова.';
  return `Не удалось войти: ${error.message}`;
}

export async function signOut(): Promise<void> {
  await supabase().auth.signOut();
  profileCache = null;
}

/** Redirects to /login when there is no session. Returns the profile otherwise. */
export async function requireProfile(roles?: Role[]): Promise<Profile | null> {
  const profile = await getProfile();
  if (!profile) {
    const next = encodeURIComponent(location.pathname + location.search);
    location.replace(`/login?next=${next}`);
    return null;
  }
  // Accounts created by the school start with a temporary password.
  const session = await getSession();
  if (session?.user.user_metadata?.['must_change_password'] === true && location.pathname !== '/account/password') {
    location.replace(`/account/password?next=${encodeURIComponent(location.pathname + location.search)}`);
    return null;
  }
  if (roles && !roles.includes(profile.role)) {
    location.replace('/me');
    return null;
  }
  return profile;
}

/** Set a new password; clears the "change on first sign-in" flag. */
export async function changePassword(password: string): Promise<string | null> {
  const { error } = await supabase().auth.updateUser({ password, data: { must_change_password: false } });
  return error ? error.message : null;
}

/** Only allow same-site relative redirects after login. */
export function safeNext(raw: string | null): string {
  return raw && raw.startsWith('/') && !raw.startsWith('//') ? raw : '/me';
}

/** "Ученик · Career Developer", "Учитель", … */
export function roleLabel(role: Role, position?: string | null, grade?: string | null): string {
  const base = grade && role !== 'teacher' ? 'Ученик' : ROLE_LABEL[role];
  return [base, position].filter(Boolean).join(' · ');
}

export const ROLE_LABEL: Record<Role, string> = {
  student: 'Ученик',
  teacher: 'Учитель',
  admin: 'Администратор',
};

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return ((parts[0]?.[0] ?? '') + (parts[1]?.[0] ?? '')).toUpperCase() || '•';
}

/** Access token of the current session, for calling our own admin API. */
export async function accessToken(): Promise<string | null> {
  return (await getSession())?.access_token ?? null;
}

/** Short-lived signed URLs for private files, keyed by path. */
export async function signedUrls(bucket: string, paths: string[], expiresIn = 3600): Promise<Map<string, string>> {
  const out = new Map<string, string>();
  const unique = [...new Set(paths.filter(Boolean))];
  if (!unique.length) return out;
  const { data, error } = await supabase().storage.from(bucket).createSignedUrls(unique, expiresIn);
  if (error) {
    console.error(error);
    return out;
  }
  for (const item of (data ?? []) as { path: string | null; signedUrl: string | null }[]) {
    if (item.path && item.signedUrl) out.set(item.path, item.signedUrl);
  }
  return out;
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' });
}
