import { test } from 'node:test';
import assert from 'node:assert/strict';
import { THEMES } from '../src/lib/strengths/themes.ts';
import { domainColumns, domainCounts, talentGridHtml } from '../src/lib/talent-grid.ts';
import { TALENT_SHORT, talentSlug } from '../src/data/talents/short.ts';
import { EN } from '../src/data/talents/en.ts';
import { RU } from '../src/data/talents/ru.ts';
import { KK } from '../src/data/talents/kk.ts';

test('every talent has complete texts in all three languages', () => {
  for (const t of THEMES) {
    const s = TALENT_SHORT[t.name];
    assert.ok(s, `short: ${t.name}`);
    for (const lang of ['ru', 'kk', 'en'] as const) {
      assert.ok(s[lang].label && s[lang].tagline, `short ${lang}: ${t.name}`);
    }
    for (const [lang, data] of [['en', EN], ['ru', RU], ['kk', KK]] as const) {
      const l = data[t.name];
      assert.ok(l, `${lang}: ${t.name}`);
      assert.ok(l.about.length > 120, `${lang} about: ${t.name}`);
      assert.equal(l.shows.length, 3, `${lang} shows: ${t.name}`);
      assert.equal(l.actions.length, 4, `${lang} actions: ${t.name}`);
      assert.equal(l.watch.length, 2, `${lang} watch: ${t.name}`);
      assert.ok(l.team.length > 10, `${lang} team: ${t.name}`);
    }
  }
  assert.equal(Object.keys(EN).length, 34);
  assert.equal(Object.keys(RU).length, 34);
  assert.equal(Object.keys(KK).length, 34);
});

test('slugs are unique and url-safe', () => {
  const slugs = THEMES.map((t) => talentSlug(t.name));
  assert.equal(new Set(slugs).size, 34);
  assert.ok(slugs.every((s) => /^[a-z-]+$/.test(s)));
  assert.equal(talentSlug('Self-Assurance'), 'self-assurance');
});

test('grid columns follow the Gallup layout (column-major, alphabetical)', () => {
  const cols = domainColumns();
  const ex = cols.find((c) => c.domain === 'executing')!;
  assert.deepEqual(ex.left.map((t) => t.name), ['Achiever', 'Arranger', 'Belief', 'Consistency', 'Deliberative']);
  assert.deepEqual(ex.right.map((t) => t.name), ['Discipline', 'Focus', 'Responsibility', 'Restorative']);
  const st = cols.find((c) => c.domain === 'strategic')!;
  assert.deepEqual(st.right.map((t) => t.name), ['Input', 'Intellection', 'Learner', 'Strategic']);
  assert.equal(cols.reduce((n, c) => n + c.left.length + c.right.length, 0), 34);
});

test('grid highlights the top N and shows ranks', () => {
  const ranking = THEMES.map((t) => t.name);
  const html = talentGridHtml({ ranking, highlight: 10 });
  assert.equal((html.match(/is-top/g) ?? []).length, 10);
  assert.equal((html.match(/class="tg-rank"/g) ?? []).length, 34);
  assert.match(html, /href="\/talents\/achiever"/);
  const plain = talentGridHtml({ link: false });
  assert.ok(!plain.includes('href='));
  assert.ok(!plain.includes('tg-rank'));
});

test('domain counts in top 10', () => {
  const counts = domainCounts(['Achiever', 'Discipline', 'Focus', 'Woo', 'Learner']);
  assert.deepEqual(counts, { executing: 3, influencing: 1, relationship: 0, strategic: 1 });
});

import { ALL_LETTERS, LETTERS, SCALES, oppositeOf } from '../src/data/mbti.ts';
import { GARDNER } from '../src/data/gardner.ts';
import { INTELLIGENCES } from '../src/lib/assessments.ts';

test('MBTI: 8 letters on 4 scales, complete in three languages', () => {
  assert.equal(ALL_LETTERS.length, 8);
  assert.equal(SCALES.length, 4);
  for (const l of ALL_LETTERS) {
    const L = LETTERS[l];
    assert.equal(oppositeOf(oppositeOf(l)), l);
    assert.ok(SCALES[L.axis]!.letters.includes(l), `scale of ${l}`);
    for (const lang of ['ru', 'kk', 'en'] as const) {
      assert.ok(L.label[lang] && L.tagline[lang], `${l} ${lang} short`);
      const c = L.long[lang];
      assert.ok(c.about.length > 120, `${l} ${lang} about`);
      assert.equal(c.shows.length, 3);
      assert.equal(c.study.length, 3);
      assert.equal(c.watch.length, 2);
      assert.ok(c.team.length > 10);
    }
  }
});

test('Gardner: 9 intelligences, complete in three languages', () => {
  assert.equal(INTELLIGENCES.length, 9);
  for (const it of INTELLIGENCES) {
    const g = GARDNER[it.id];
    assert.ok(g, it.id);
    for (const lang of ['ru', 'kk', 'en'] as const) {
      assert.ok(g.label[lang] && g.tagline[lang], `${it.id} ${lang} short`);
      const c = g.long[lang];
      assert.ok(c.about.length > 120, `${it.id} ${lang} about`);
      assert.equal(c.shows.length, 3);
      assert.equal(c.learn.length, 4);
      assert.equal(c.watch.length, 2);
      assert.ok(c.careers.split(', ').length >= 4, `${it.id} ${lang} careers`);
    }
  }
});
