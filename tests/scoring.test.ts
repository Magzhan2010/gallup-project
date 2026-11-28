// Run: npm test   (Node ≥ 22.18 runs TypeScript natively)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { calculateScores, rankThemes, type Answer, type Pair } from '../src/lib/strengths/scoring.ts';
import { parseTop5 } from '../src/lib/strengths/parse.ts';
import { DOMAINS, THEMES, themesOf } from '../src/lib/strengths/themes.ts';

const bank = JSON.parse(readFileSync(new URL('../src/data/strengths/questions.json', import.meta.url), 'utf8')) as {
  scoring: { cOther: number };
  pairs: Pair[];
};
const legacy = JSON.parse(readFileSync(new URL('./fixtures/legacy-scoring.json', import.meta.url), 'utf8')) as {
  cases: { name: string; answers: Answer[]; scores: Record<string, number>; ranking: string[] }[];
};

test('question bank: 200 pairs, only known themes', () => {
  assert.equal(bank.pairs.length, 200);
  const known = new Set(THEMES.map((t) => t.name));
  for (const p of bank.pairs) {
    for (const t of [...Object.keys(p.left.themes), ...Object.keys(p.right.themes)]) {
      assert.ok(known.has(t), `unknown theme ${t} in pair ${p.id}`);
    }
  }
});

for (const c of legacy.cases) {
  test(`same result as legacy engine: ${c.name}`, () => {
    const scores = calculateScores(bank.pairs, c.answers, bank.scoring.cOther);
    for (const [t, v] of Object.entries(c.scores)) {
      assert.ok(Math.abs(scores[t]! - v) < 1e-12, `${t}: ${scores[t]} ≠ ${v}`);
    }
    assert.deepEqual(rankThemes(scores).map((r) => r.theme), c.ranking);
  });
}

test('domains: 34 themes split 9 / 8 / 9 / 8', () => {
  assert.equal(THEMES.length, 34);
  assert.deepEqual(DOMAINS.map((d) => themesOf(d.id).length), [9, 8, 9, 8]);
  assert.equal(THEMES.find((t) => t.name === 'Activator')?.domain, 'influencing');
  assert.equal(THEMES.find((t) => t.name === 'Adaptability')?.domain, 'relationship');
});

test('parseTop5 handles lists, numbering and casing', () => {
  assert.deepEqual(parseTop5('Strategic, Achiever, Context, Deliberative, Discipline').matched,
    ['Strategic', 'Achiever', 'Context', 'Deliberative', 'Discipline']);
  assert.deepEqual(parseTop5('1. self-assurance\n2) WOO\n3 Input').matched, ['Self-Assurance', 'Woo', 'Input']);
  const r = parseTop5('Top Learner Futurist');
  assert.deepEqual(r.matched, ['Learner']);
  assert.deepEqual(r.unmatched, ['Top', 'Futurist']);
});
