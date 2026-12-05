import { readFileSync } from 'node:fs';
import bank from '../src/data/strengths/questions.json' with { type: 'json' };
import { MIN_COMPLETED_ANSWERS } from '../src/lib/strengths/completion.ts';
import { calculateScores, countAnswered, overlap, rankThemes } from '../src/lib/strengths/scoring.ts';
import { THEME_NAMES } from '../src/lib/strengths/themes.ts';

const path = process.argv[2];
if (!path) {
  console.error('Usage: node research/validate-strengths.mjs research/private/holdout.json');
  process.exit(1);
}

const { people } = JSON.parse(readFileSync(path, 'utf8'));
if (!Array.isArray(people) || !people.length) throw new Error('Expected a nonempty people array.');

let totalHits = 0;
let totalRho = 0;
for (const [index, person] of people.entries()) {
  const { answers, gallup_ranking: official } = person ?? {};
  if (!Array.isArray(answers) || answers.length !== bank.pairs.length
    || !answers.every((answer) => answer === null || [1, 2, 3, 4, 5].includes(answer))
    || countAnswered(answers) < MIN_COMPLETED_ANSWERS) {
    throw new Error(`Row ${index + 1}: invalid or incomplete answers.`);
  }
  if (!Array.isArray(official) || official.length !== THEME_NAMES.length
    || new Set(official).size !== THEME_NAMES.length || !official.every((theme) => THEME_NAMES.includes(theme))) {
    throw new Error(`Row ${index + 1}: expected a full official ranking of 34 distinct themes.`);
  }

  const predicted = rankThemes(calculateScores(bank.pairs, answers, bank.scoring.cOther));
  const officialRank = new Map(official.map((theme, i) => [theme, i + 1]));
  const size = predicted.length;
  // Use the same deterministic tie-breaking as the published app ranking.
  const squaredRankError = predicted.reduce((sum, item) => sum + (item.rank - officialRank.get(item.theme)) ** 2, 0);
  totalRho += 1 - (6 * squaredRankError) / (size * (size ** 2 - 1));
  totalHits += overlap(predicted.slice(0, 5).map((item) => item.theme), official.slice(0, 5));
}

console.log(JSON.stringify({
  participants: people.length,
  meanSpearman: Number((totalRho / people.length).toFixed(3)),
  meanTop5Overlap: Number((totalHits / people.length).toFixed(2)),
}, null, 2));
