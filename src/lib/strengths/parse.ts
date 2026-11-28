// Parsing a "top-5" list that a student copies from their official report.

import { THEME_NAMES } from './themes.ts';

const canonical = new Map(THEME_NAMES.map((t) => [key(t), t]));

function key(s: string): string {
  return s.toLowerCase().replace(/[^a-z]/g, '');
}

export interface ParsedTop5 {
  matched: string[];
  unmatched: string[];
}

/**
 * Accepts "Strategic, Achiever, Context…", numbered lists ("1. Strategic"),
 * new lines, semicolons and different capitalisation ("self-assurance").
 */
export function parseTop5(text: string): ParsedTop5 {
  const tokens = text
    .split(/[\s,;|]+/)
    .map((t) => t.replace(/^\d+[.):-]?\s*/, '').trim())
    .filter(Boolean);

  const matched: string[] = [];
  const unmatched: string[] = [];
  for (const tok of tokens) {
    if (matched.length >= 5) break;
    const hit = canonical.get(key(tok));
    if (hit) {
      if (!matched.includes(hit)) matched.push(hit);
    } else {
      unmatched.push(tok);
    }
  }
  return { matched, unmatched };
}
