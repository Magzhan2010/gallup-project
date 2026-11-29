import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DLS_INTELLIGENCE_KEYS, INTELLIGENCES, mbtiGroup, normalizeMbti, rankGardner } from '../src/lib/assessments.ts';

test('normalizeMbti accepts common spellings', () => {
  assert.equal(normalizeMbti('isfp'), 'ISFP');
  assert.equal(normalizeMbti(' INTJ-A '), 'INTJ-A');
  assert.equal(normalizeMbti('ENFPt'), 'ENFP-T');
  assert.equal(normalizeMbti('XXXX'), null);
  assert.equal(normalizeMbti(''), null);
});

test('mbtiGroup splits 16 types into 4 temperaments', () => {
  assert.equal(mbtiGroup('INTJ').id, 'nt');
  assert.equal(mbtiGroup('ENFP').id, 'nf');
  assert.equal(mbtiGroup('ISTJ').id, 'sj');
  assert.equal(mbtiGroup('ESTP').id, 'sp');
});

test('every DLS intelligence key maps to a known intelligence (9 total)', () => {
  assert.equal(INTELLIGENCES.length, 9);
  const ids = new Set(INTELLIGENCES.map((i) => i.id));
  const dlsKeys = ['bodily', 'existential', 'interpersonal', 'intrapersonal', 'linguistic', 'logical', 'musical', 'naturalistic', 'visual'];
  for (const k of dlsKeys) assert.ok(ids.has(DLS_INTELLIGENCE_KEYS[k]!), k);
});

test('rankGardner sorts by score', () => {
  const r = rankGardner({ logical: 30, intrapersonal: 77, interpersonal: 60 });
  assert.deepEqual(r.slice(0, 2).map(([i]) => i.id), ['intrapersonal', 'interpersonal']);
});
