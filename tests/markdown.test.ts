import { test } from 'node:test';
import assert from 'node:assert/strict';
import { plainText, readingMinutes, renderMarkdown } from '../src/lib/markdown.ts';
import { opportunityFit } from '../src/lib/opportunities.ts';

test('markdown: headings, lists, quotes, inline', () => {
  const html = renderMarkdown('## Title\n\nHello **bold** and *it*.\n\n- a\n- b\n\n1. one\n2. two\n\n> quote');
  assert.match(html, /<h3>Title<\/h3>/);
  assert.match(html, /<p>Hello <strong>bold<\/strong> and <em>it<\/em>.<\/p>/);
  assert.match(html, /<ul><li>a<\/li><li>b<\/li><\/ul>/);
  assert.match(html, /<ol><li>one<\/li><li>two<\/li><\/ol>/);
  assert.match(html, /<blockquote>quote<\/blockquote>/);
});

test('markdown: escapes HTML and blocks unsafe links', () => {
  const html = renderMarkdown('<script>alert(1)</script> [x](javascript:alert(1)) [ok](https://dls.edu.kz)');
  assert.ok(!html.includes('<script>'));
  assert.ok(html.includes('&lt;script&gt;'));
  assert.ok(!html.includes('href="javascript'));
  assert.match(html, /<a href="https:\/\/dls.edu.kz"/);
});

test('markdown: attribute injection through link text is escaped', () => {
  const html = renderMarkdown('[a" onclick="x](https://e.com)');
  assert.ok(!html.includes('onclick="x"'));
});

test('reading time and plain text', () => {
  assert.equal(readingMinutes('word'), 1);
  assert.equal(readingMinutes(Array(900).fill('слово').join(' ')), 5);
  assert.equal(plainText('## Hi **there** [link](https://x.y)'), 'Hi there link');
});

test('opportunity fit uses career fields and grade range', () => {
  const opp = { fields: ['tech', 'science'], grades: '9-11' };
  assert.equal(opportunityFit(opp, ['tech', 'business'], '10').fits, true);
  assert.equal(opportunityFit(opp, ['arts'], '10').fits, false);
  assert.equal(opportunityFit(opp, ['tech'], '7').gradeOk, false);
  assert.equal(opportunityFit({ fields: [], grades: null }, ['tech'], '10').gradeOk, true);
});
