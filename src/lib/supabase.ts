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
}

export interface MbtiRow {
  email: string;
  type: string;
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
  if (roles && !roles.includes(profile.role)) {
    location.replace('/me');
    return null;
  }
  return profile;
}

/** Only allow same-site relative redirects after login. */
export function safeNext(raw: string | null): string {
  return raw && raw.startsWith('/') && !raw.startsWith('//') ? raw : '/me';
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

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' });
}
