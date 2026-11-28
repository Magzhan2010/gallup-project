export type UserRole = 'student' | 'mentor' | 'admin';

export interface UserProfile {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
  avatar_url?: string;
  created_at: string;
}

export type DomainKey = 'Executing' | 'Influencing' | 'Relationship Building' | 'Strategic Thinking';

export interface ThemeResult {
  theme: string;
  score: number;
  rank: number;
}

export interface GallupResult {
  id: string;
  user_id: string;
  answers: (number | null)[];
  top5: ThemeResult[];
  all_ranks: ThemeResult[];
  created_at: string;
}

export interface GallupTop5Entry {
  theme: string;
  rank: number;
}
