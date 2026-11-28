// Strengths scoring engine, v3.
// A faithful port of the legacy web/app.js `calculateScores` — verified by
// tests/scoring.test.ts against fixtures produced by the legacy code.
//
// Answer scale: 1 = strongly left, 5 = strongly right, 3 = neutral, null = skipped.
// 1. Each statement adds to the theme it describes (+1) or subtracts from a theme
//    whose opposite it describes (−1).
// 2. Non-ipsative: the chosen side gets the full intensity, the other side only a
//    penalty of `cOther` × intensity.
// 3. Every pair has its own weight `w` (agreement with real reports, see research/build_v3.py).
// 4. A theme's score is the weighted mean over its statements.

import { THEME_NAMES } from './themes.ts';

export type Answer = 1 | 2 | 3 | 4 | 5 | null;

export interface Side {
  text: string;
  themes: Record<string, number>;
}

export interface Pair {
  id: number;
  w?: number;
  left: Side;
  right: Side;
}

export interface ScoringConfig {
  version: number;
  cOther: number;
}

export interface RankedTheme {
  theme: string;
  score: number;
  rank: number;
}

export const DEFAULT_C_OTHER = 0.5;

export function calculateScores(
  pairs: readonly Pair[],
  answers: readonly Answer[],
  cOther: number = DEFAULT_C_OTHER,
): Record<string, number> {
  const sum: Record<string, number> = {};
  const denom: Record<string, number> = {};
  for (const t of THEME_NAMES) {
    sum[t] = 0;
    denom[t] = 0;
  }

  const add = (themes: Record<string, number>, amount: number) => {
    for (const [t, k] of Object.entries(themes)) sum[t] = (sum[t] ?? 0) + k * amount;
  };

  pairs.forEach((q, i) => {
    const w = q.w ?? 1;
    for (const side of [q.left, q.right]) {
      for (const [t, k] of Object.entries(side.themes)) denom[t] = (denom[t] ?? 0) + Math.abs(k) * w;
    }
    const a = answers[i];
    if (a == null) return;
    const x = a - 3; // +2 = strongly right, −2 = strongly left
    if (x > 0) {
      add(q.right.themes, w * x);
      add(q.left.themes, -cOther * w * x);
    } else if (x < 0) {
      add(q.left.themes, -w * x);
      add(q.right.themes, cOther * w * x);
    }
  });

  const scores: Record<string, number> = {};
  for (const t of Object.keys(sum)) scores[t] = denom[t]! > 0 ? sum[t]! / denom[t]! : 0;
  return scores;
}

/** Sort themes by score (desc). Ties keep the canonical theme order. */
export function rankThemes(scores: Record<string, number>): RankedTheme[] {
  return Object.entries(scores)
    .sort((a, b) => b[1] - a[1])
    .map(([theme, score], i) => ({ theme, score, rank: i + 1 }));
}

export function countAnswered(answers: readonly Answer[]): number {
  return answers.filter((a) => a != null).length;
}

/** Number of shared themes between two top-N lists. */
export function overlap(a: readonly string[], b: readonly string[]): number {
  const set = new Set(b);
  return a.filter((t) => set.has(t)).length;
}
