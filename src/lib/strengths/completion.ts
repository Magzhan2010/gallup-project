import bank from '../../data/strengths/questions.json' with { type: 'json' };

export const MIN_COMPLETED_ANSWERS = Math.ceil(bank.pairs.length * 0.9);
