import { test } from 'node:test';
import assert from 'node:assert/strict';
import { careerMatches, hasCareerInput, CAREER_FIELDS } from '../src/lib/career.ts';
import { badges, completeness } from '../src/lib/badges.ts';
import { getTheme } from '../src/lib/strengths/themes.ts';
import { getIntelligence } from '../src/lib/assessments.ts';

test('career fields reference only known themes and intelligences', () => {
  for (const f of CAREER_FIELDS) {
    for (const t of f.themes) assert.ok(getTheme(t), `${f.id}: ${t}`);
    for (const i of f.intelligences) assert.ok(getIntelligence(i), `${f.id}: ${i}`);
  }
});

test('analytical profile points to tech / science, people profile to psychology', () => {
  const tech = careerMatches({
    ranking: ['Analytical', 'Learner', 'Intellection', 'Strategic', 'Input', 'Focus'],
    mbti: 'INTJ',
    gardner: { logical: 90, spatial: 70, interpersonal: 30 },
  });
  assert.ok(['tech', 'science'].includes(tech[0]!.field.id), tech[0]!.field.id);
  assert.equal(tech[0]!.percent, 100);
  assert.ok(tech[0]!.reasons.length > 0);

  const people = careerMatches({
    ranking: ['Empathy', 'Developer', 'Includer', 'Relator', 'Positivity'],
    mbti: 'ENFJ',
    gardner: { interpersonal: 95, intrapersonal: 80, logical: 30 },
  });
  assert.equal(people[0]!.field.id, 'psychology');
});

test('no data → no input flag', () => {
  assert.equal(hasCareerInput({}), false);
  assert.equal(hasCareerInput({ mbti: 'ISFP' }), true);
});

test('badges and completeness', () => {
  const x = { attempts: 1, hasMbti: true, hasGardner: false, hasOfficialGallup: false, portfolio: 3, verifiedPortfolio: 0, goalsDone: 0, goals: 1, applications: 0, applicationsSubmitted: 0 };
  const b = badges(x);
  assert.ok(b.find((y) => y.id === 'portfolio')!.earned);
  assert.ok(!b.find((y) => y.id === 'gardner')!.earned);
  assert.equal(completeness(x), 67);
});

import { buildTeams } from '../src/lib/teams.ts';

test('buildTeams spreads domains and keeps sizes balanced', () => {
  const doms = ['executing', 'influencing', 'relationship', 'strategic'] as const;
  const students = Array.from({ length: 16 }, (_, i) => ({ name: `S${i}`, leading: doms[i % 4]!, mbti: null }));
  const teams = buildTeams(students, 4);
  assert.deepEqual(teams.map((t) => t.length), [4, 4, 4, 4]);
  for (const t of teams) assert.equal(new Set(t.map((s) => s.leading)).size, 4);
});
