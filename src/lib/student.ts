// Loads everything about one student. Row Level Security decides what the
// caller may see: students get their own data, staff get their school.
import {
  signedUrls,
  supabase,
  type Application,
  type GallupReportRow,
  type GardnerRow,
  type Goal,
  type MbtiRow,
  type MemberRow,
  type MentorNote,
  type PortfolioItem,
  type Profile,
} from './supabase.ts';
import { badges, completeness, type Badge, type BadgeInput } from './badges.ts';
import { careerMatches, type CareerMatch } from './career.ts';
import { MIN_COMPLETED_ANSWERS } from './strengths/completion.ts';

export interface Attempt { id: string; created_at: string; answered_count: number; ranking: string[] }

export interface StudentData {
  email: string;
  member: MemberRow | null;
  profile: Profile | null;
  photoUrl: string | null;
  attempts: Attempt[];
  ranking: string[];
  mbti: MbtiRow | null;
  gardner: GardnerRow | null;
  official: GallupReportRow | null;
  portfolio: PortfolioItem[];
  goals: Goal[];
  applications: Application[];
  notes: MentorNote[];
  badgeInput: BadgeInput;
  badges: Badge[];
  completeness: number;
  career: CareerMatch[];
}

export async function loadStudent(email: string): Promise<StudentData> {
  const db = supabase();
  const [member, profile, mbti, gardner, official, portfolio, goals, applications, notes] = await Promise.all([
    db.from('members').select('email, full_name, grade, role, mentor, english_level, photo_path, position, dls_stats, synced_at').eq('email', email).maybeSingle(),
    db.from('profiles').select('id, email, full_name, grade, role, school_id').eq('email', email).maybeSingle(),
    db.from('mbti_results').select('email, type, title, file_url, scores, taken_on').eq('email', email).maybeSingle(),
    db.from('gardner_results').select('email, scores, taken_on').eq('email', email).maybeSingle(),
    db.from('gallup_reports').select('email, top5, report_url, file_path, dls_url, updated_at').eq('email', email).maybeSingle(),
    db.from('portfolio_items').select('*').eq('email', email).order('happened_on', { ascending: false, nullsFirst: false }),
    db.from('goals').select('*').eq('email', email).order('created_at', { ascending: false }),
    db.from('applications').select('*').eq('email', email).order('deadline', { ascending: true, nullsFirst: false }),
    db.from('mentor_notes').select('*').eq('email', email).order('created_at', { ascending: false }),
  ]);

  const prof = (profile.data as Profile | null) ?? null;
  let attempts: Attempt[] = [];
  if (prof) {
    const res = await db
      .from('strengths_attempts')
      .select('id, created_at, answered_count, ranking')
      .eq('user_id', prof.id)
      .gte('answered_count', MIN_COMPLETED_ANSWERS)
      .order('created_at', { ascending: false })
      .limit(20);
    attempts = (res.data as Attempt[] | null) ?? [];
  }

  const m = (member.data as MemberRow | null) ?? null;
  let photoUrl: string | null = null;
  if (m?.photo_path) photoUrl = (await signedUrls('photos', [m.photo_path])).get(m.photo_path) ?? null;

  const off = (official.data as GallupReportRow | null) ?? null;
  const items = (portfolio.data as PortfolioItem[] | null) ?? [];
  const goalList = (goals.data as Goal[] | null) ?? [];
  const apps = (applications.data as Application[] | null) ?? [];
  const mb = (mbti.data as MbtiRow | null) ?? null;
  const gd = (gardner.data as GardnerRow | null) ?? null;
  // Prefer the official top-5 for career suggestions when there is no full ranking yet.
  const ranking = attempts[0]?.ranking ?? off?.top5 ?? [];
  const stats = m?.dls_stats ?? null;

  const badgeInput: BadgeInput = {
    attempts: attempts.length,
    hasMbti: Boolean(mb),
    hasGardner: Boolean(gd),
    hasOfficialGallup: Boolean(off && (off.top5?.length || off.dls_url || off.report_url || off.file_path)),
    portfolio: items.length,
    verifiedPortfolio: items.filter((i) => i.verified).length,
    goalsDone: goalList.filter((g) => g.status === 'done').length,
    goals: goalList.length,
    applications: apps.length,
    applicationsSubmitted: apps.filter((a) => ['submitted', 'accepted', 'waitlist', 'rejected'].includes(a.status)).length,
    overallScore: stats?.overallScore ?? null,
    readingScore: stats?.reading?.score ?? null,
    leadershipScore: stats?.leadership?.score ?? null,
  };

  return {
    email,
    member: m,
    profile: prof,
    photoUrl,
    attempts,
    ranking,
    mbti: mb,
    gardner: gd,
    official: off,
    portfolio: items,
    goals: goalList,
    applications: apps,
    notes: (notes.data as MentorNote[] | null) ?? [],
    badgeInput,
    badges: badges(badgeInput),
    completeness: completeness(badgeInput),
    career: careerMatches({ ranking, mbti: mb?.type ?? null, gardner: gd?.scores ?? null }, 14),
  };
}

/** Light data for the cabinet sidebar on pages that do not need everything. */
export interface PersonLite {
  email: string;
  name: string;
  role: string;
  position: string | null;
  grade: string | null;
  mentor: string | null;
  english: string | null;
  photoUrl: string | null;
  mbti: { type: string; title: string | null } | null;
  overall: number | null;
}

export async function loadPerson(email: string, fallbackName = ''): Promise<PersonLite> {
  const db = supabase();
  const [member, mbti] = await Promise.all([
    db.from('members').select('email, full_name, grade, role, mentor, english_level, photo_path, position, dls_stats').eq('email', email).maybeSingle(),
    db.from('mbti_results').select('type, title').eq('email', email).maybeSingle(),
  ]);
  const m = (member.data as MemberRow | null) ?? null;
  const photoUrl = m?.photo_path ? (await signedUrls('photos', [m.photo_path])).get(m.photo_path) ?? null : null;
  return {
    email,
    name: m?.full_name || fallbackName || email,
    role: m?.role ?? 'student',
    position: m?.position ?? null,
    grade: m?.grade ?? null,
    mentor: m?.mentor ?? null,
    english: m?.english_level ?? null,
    photoUrl,
    mbti: (mbti.data as { type: string; title: string | null } | null) ?? null,
    overall: m?.dls_stats?.overallScore ?? null,
  };
}

export function personFromStudent(d: StudentData): PersonLite {
  const m = d.member;
  return {
    email: d.email,
    name: m?.full_name || d.profile?.full_name || d.email,
    role: m?.role ?? d.profile?.role ?? 'student',
    position: m?.position ?? null,
    grade: m?.grade ?? d.profile?.grade ?? null,
    mentor: m?.mentor ?? null,
    english: m?.english_level ?? null,
    photoUrl: d.photoUrl,
    mbti: d.mbti ? { type: d.mbti.type, title: d.mbti.title ?? null } : null,
    overall: m?.dls_stats?.overallScore ?? null,
  };
}
