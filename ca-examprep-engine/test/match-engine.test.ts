import { gradeDescriptiveAnswer, ModelAnswer } from '../src/grading/match-engine';
import { levenshtein, fuzzyWordEquals, phraseInTokens } from '../src/grading/similarity';
import { processText } from '../src/grading/normalize';

function assert(cond: boolean, msg: string) {
  if (!cond) {
    console.error(`FAIL: ${msg}`);
    process.exitCode = 1;
  } else {
    console.log(`PASS: ${msg}`);
  }
}

// ---- similarity primitives ----
assert(levenshtein('accounting', 'accounting') === 0, 'levenshtein identical strings = 0');
assert(levenshtein('accounting', 'acounting') === 1, 'levenshtein catches 1-letter deletion typo');
assert(fuzzyWordEquals('deferred', 'deffered'), 'fuzzy match tolerates a 2-edit typo in a long word');
assert(!fuzzyWordEquals('22', '23'), 'numbers never fuzzy-match each other (22 vs 23)');
assert(!fuzzyWordEquals('tax', 'tan'), 'short words require exact match (tax vs tan)');
assert(
  phraseInTokens(processText('as per as 22 the timing difference must be recognised'), processText('AS 22')),
  'phrase match finds "AS 22" inside a longer sentence'
);

// ---- descriptive grading: numeric working question (Deferred Tax) ----
const deferredTaxModel: ModelAnswer = {
  keywords: [
    { term: 'AS 22', weight: 3, synonyms: ['Accounting Standard 22'] },
    { term: 'timing difference', weight: 3 },
    { term: 'deferred tax liability', weight: 2, synonyms: ['DTL'] },
    { term: 'matching concept', weight: 1 },
  ],
  steps: [
    { id: 's1', label: 'Identify the timing difference between book profit and taxable profit', signature: ['timing difference'] },
    { id: 's2', label: 'Compute the timing difference amount', signature: ['compute', 'calculate'] },
    { id: 's3', label: 'Apply the applicable tax rate', signature: ['tax rate', 'apply rate'] },
    { id: 's4', label: 'Arrive at the deferred tax liability figure', signature: ['deferred tax liability', 'dtl'] },
  ],
  finalAnswer: { type: 'numeric', value: '45000', tolerance: 1 },
  weights: { keywords: 0.4, steps: 0.4, finalAnswer: 0.2 },
};

// Strong answer: covers concept, working, and the right final figure -> should land "excellent"
const strongAnswer = `
  As per AS 22, we first identify the timing difference between book profit and
  taxable profit arising from depreciation. We then calculate the timing
  difference as Rs 1,50,000 and apply the applicable tax rate of 30% to arrive
  at the deferred tax liability of Rs 45,000. This follows the matching concept
  of recognising tax effects in the same period as the related income.
`;
const strongResult = gradeDescriptiveAnswer(deferredTaxModel, strongAnswer);
console.log('Strong answer result:', strongResult);
assert(strongResult.totalScore >= 85, `strong answer scores >=85 (got ${strongResult.totalScore})`);
assert(strongResult.suggestedBand === 'excellent', `strong answer band is excellent (got ${strongResult.suggestedBand})`);
assert(strongResult.finalAnswerScore === 100, 'strong answer final numeric figure matched exactly');

// Weak answer: right topic area, wrong number, missing steps -> should land "partial" or "weak"
const weakAnswer = `
  Deferred tax liability arises because of AS 22. The final answer is Rs 50,000.
`;
const weakResult = gradeDescriptiveAnswer(deferredTaxModel, weakAnswer);
console.log('Weak answer result:', weakResult);
assert(weakResult.totalScore < 60, `weak answer scores below 60 (got ${weakResult.totalScore})`);
assert(weakResult.finalAnswerScore === 0, 'weak answer wrong final figure (50000 vs 45000) scores 0 on final answer');
assert(weakResult.missingKeywords.includes('timing difference'), 'weak answer correctly flags "timing difference" as missing');

// Empty answer -> should be near-zero, not crash
const emptyResult = gradeDescriptiveAnswer(deferredTaxModel, '');
console.log('Empty answer result:', emptyResult);
assert(emptyResult.totalScore === 0, `empty answer scores 0 (got ${emptyResult.totalScore})`);

// ---- descriptive grading: text-type final answer (law question) ----
const contractModel: ModelAnswer = {
  keywords: [
    { term: 'free consent', weight: 2 },
    { term: 'coercion', weight: 2, synonyms: ['undue influence'] },
    { term: 'voidable', weight: 2 },
  ],
  steps: [
    { id: 's1', label: 'State that consent must be free under Section 14', signature: ['free consent', 'section 14'] },
    { id: 's2', label: 'Identify the vitiating factor present in the facts', signature: ['coercion', 'undue influence', 'fraud', 'misrepresentation'] },
  ],
  finalAnswer: { type: 'text', value: 'voidable at the option of the party', altValues: ['voidable contract'] },
  weights: { keywords: 0.5, steps: 0.3, finalAnswer: 0.2 },
};
const contractAnswer = `
  Under Section 14, consent must be free. Here coercion was used to obtain
  agreement, so the contract is voidable at the option of the aggrieved party.
`;
const contractResult = gradeDescriptiveAnswer(contractModel, contractAnswer);
console.log('Contract law answer result:', contractResult);
assert(contractResult.totalScore >= 70, `contract-law answer scores well (got ${contractResult.totalScore})`);
assert(contractResult.finalAnswerScore === 100, 'contract-law final text answer matched');

// ---- OCR-noise tolerance check ----
const ocrNoisyAnswer = strongAnswer.replace(/deferred/gi, 'deferre').replace(/liability/gi, 'liabllity');
const ocrResult = gradeDescriptiveAnswer(deferredTaxModel, ocrNoisyAnswer);
console.log('OCR-noisy answer result:', ocrResult);
assert(ocrResult.totalScore >= 70, `OCR-noisy answer still scores reasonably (got ${ocrResult.totalScore})`);

// ---- step-order sensitivity: same steps present, but written out of sequence ----
const jumbledOrderAnswer = `
  As per AS 22 we arrive at the deferred tax liability of Rs 45,000 by
  applying the tax rate to the timing difference, which we calculate after
  first identifying the timing difference between book and taxable profit.
  This reflects the matching concept.
`;
const jumbledResult = gradeDescriptiveAnswer(deferredTaxModel, jumbledOrderAnswer);
console.log('Jumbled-order answer result:', jumbledResult);
assert(jumbledResult.matchedSteps.length === 4, 'jumbled answer still contains all 4 step signatures');
assert(jumbledResult.stepsInCorrectOrder === false, 'jumbled answer is correctly flagged as NOT in the intended order');
assert(
  jumbledResult.stepScore < strongResult.stepScore,
  `jumbled-order step score (${jumbledResult.stepScore}) is lower than correctly-ordered step score (${strongResult.stepScore})`
);

// ---- keyword phrase matching tolerates natural word reordering (not just insertion) ----
assert(
  phraseInTokens(processText('for a valid contract the consent must always be free'), processText('free consent')),
  '"consent must ... be free" is still credited for the "free consent" keyword despite word-order flip'
);

console.log(process.exitCode === 1 ? '\nSOME TESTS FAILED' : '\nALL TESTS PASSED');
