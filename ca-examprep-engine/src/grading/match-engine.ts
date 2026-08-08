import { processText } from './normalize';
import { phraseInTokens, phrasePositionInTokens, lcsLength } from './similarity';

export interface KeywordDef {
  term: string; // canonical term, human-readable, e.g. "matching concept"
  weight: number; // relative importance, e.g. 1-3
  synonyms?: string[]; // alternate phrasings that should also count
}

export interface StepDef {
  id: string;
  label: string; // human-readable step description, shown in the UI
  signature: string[]; // 1+ short keyword phrases that indicate this step was performed
}

export interface FinalAnswerDef {
  type: 'numeric' | 'text';
  value: string; // expected value, e.g. "45000" or "void agreement"
  tolerance?: number; // for numeric: absolute tolerance, e.g. 1 for rounding
  altValues?: string[]; // acceptable alternates, e.g. differently-rounded figures
}

export interface ModelAnswer {
  keywords: KeywordDef[];
  steps: StepDef[];
  finalAnswer?: FinalAnswerDef;
  weights?: { keywords: number; steps: number; finalAnswer: number }; // should sum to 1
}

export interface GradingResult {
  totalScore: number; // 0-100
  keywordScore: number; // 0-100
  stepScore: number; // 0-100
  finalAnswerScore: number; // 0-100
  matchedKeywords: string[];
  missingKeywords: string[];
  matchedSteps: string[];
  missingSteps: string[];
  stepsInCorrectOrder: boolean;
  suggestedBand: 'excellent' | 'good' | 'partial' | 'weak';
  suggestedMarksNote: string;
}

const DEFAULT_WEIGHTS = { keywords: 0.4, steps: 0.4, finalAnswer: 0.2 };

function phraseToTokens(phrase: string): string[] {
  return processText(phrase);
}

function scoreKeywords(userTokens: string[], keywords: KeywordDef[]) {
  let totalWeight = 0;
  let matchedWeight = 0;
  const matched: string[] = [];
  const missing: string[] = [];

  for (const kw of keywords) {
    totalWeight += kw.weight;
    const candidates = [kw.term, ...(kw.synonyms ?? [])];
    const isMatched = candidates.some((c) => phraseInTokens(userTokens, phraseToTokens(c)));
    if (isMatched) {
      matchedWeight += kw.weight;
      matched.push(kw.term);
    } else {
      missing.push(kw.term);
    }
  }

  const score = totalWeight > 0 ? (matchedWeight / totalWeight) * 100 : 100;
  return { score, matched, missing };
}

function scoreSteps(userTokens: string[], steps: StepDef[]) {
  if (steps.length === 0) return { score: 100, matched: [] as string[], missing: [] as string[], inOrder: true };

  // For each step, find the *earliest position in the student's own text* where
  // any of its signature phrases occurs (min across synonym signatures). This
  // position is what lets us check whether the student wrote the steps in the
  // right sequence, not just whether they mentioned each one somewhere.
  const stepMatches: { defIndex: number; label: string; textPosition: number }[] = [];
  const missing: string[] = [];

  steps.forEach((step, defIndex) => {
    const positions = step.signature
      .map((sig) => phrasePositionInTokens(userTokens, phraseToTokens(sig)))
      .filter((p) => p !== -1);
    if (positions.length > 0) {
      stepMatches.push({ defIndex, label: step.label, textPosition: Math.min(...positions) });
    } else {
      missing.push(step.label);
    }
  });

  const matched = stepMatches.map((m) => m.label);
  const presenceScore = (matched.length / steps.length) * 100;

  // Order bonus: sort the matched steps by *where they actually appear in the
  // student's text*, then check how much of that sequence is a longest
  // increasing run against the intended step order (defIndex ascending).
  const byTextOrder = [...stepMatches].sort((a, b) => a.textPosition - b.textPosition).map((m) => m.defIndex);
  const byIntendedOrder = stepMatches.map((m) => m.defIndex).sort((a, b) => a - b);
  const lcs = lcsLength(byTextOrder, byIntendedOrder);
  const inOrder = stepMatches.length > 0 ? lcs === stepMatches.length : true;
  const orderFactor = stepMatches.length === 0 ? 0 : stepMatches.length > 1 ? lcs / stepMatches.length : 1;
  // Presence matters most; order compliance nudges the score rather than dominating it,
  // since a correct-but-reordered working is still worth most of the credit.
  const score = presenceScore * 0.85 + orderFactor * 100 * 0.15;

  return { score, matched, missing, inOrder };
}

function extractNumbers(text: string): number[] {
  // Accounting notation: "(4,500)" means negative 4500.
  const withNegatives = text.replace(/\(([\d,]+(?:\.\d+)?)\)/g, '-$1');
  const cleaned = withNegatives.replace(/[₹$,]/g, '');
  const matches = cleaned.match(/-?\d+(?:\.\d+)?/g) ?? [];
  return matches.map(Number);
}

function scoreFinalAnswer(rawUserText: string, finalAnswer?: FinalAnswerDef): number {
  if (!finalAnswer) return 100;

  if (finalAnswer.type === 'numeric') {
    const expected = Number(finalAnswer.value);
    const tolerance = finalAnswer.tolerance ?? 0;
    const acceptable = [expected, ...(finalAnswer.altValues ?? []).map(Number)];
    const userNumbers = extractNumbers(rawUserText);
    const isHit = userNumbers.some((n) => acceptable.some((exp) => Math.abs(n - exp) <= tolerance));
    return isHit ? 100 : 0;
  }

  const userTokens = processText(rawUserText);
  const candidates = [finalAnswer.value, ...(finalAnswer.altValues ?? [])];
  const isHit = candidates.some((c) => phraseInTokens(userTokens, phraseToTokens(c)));
  return isHit ? 100 : 0;
}

function bandFor(score: number): GradingResult['suggestedBand'] {
  if (score >= 85) return 'excellent';
  if (score >= 60) return 'good';
  if (score >= 35) return 'partial';
  return 'weak';
}

const BAND_NOTES: Record<GradingResult['suggestedBand'], string> = {
  excellent: 'Strong match — covers the key concept, working, and result. Consider close-to-full marks.',
  good: 'Solid match with some gaps — check the missing keywords/steps below before finalising marks.',
  partial: 'Partial understanding shown — core concept or working is incomplete.',
  weak: 'Largely missing the required concept/keywords/working — worth revisiting before moving on.',
};

/**
 * Grades a free-text (typed or OCR'd) descriptive answer against a
 * structured model answer using only deterministic keyword / step / numeric
 * matching — no AI API call.
 *
 * The result is a *suggestion*, not a final mark: the UI should show the
 * matched/missing breakdown next to the model answer and let the student
 * assign their own marks (self-evaluation, as you specced).
 */
export function gradeDescriptiveAnswer(modelAnswer: ModelAnswer, userAnswerRaw: string): GradingResult {
  const weights = { ...DEFAULT_WEIGHTS, ...(modelAnswer.weights ?? {}) };
  const userTokens = processText(userAnswerRaw);

  const kw = scoreKeywords(userTokens, modelAnswer.keywords);
  const st = scoreSteps(userTokens, modelAnswer.steps);
  const fa = scoreFinalAnswer(userAnswerRaw, modelAnswer.finalAnswer);

  const totalScore = kw.score * weights.keywords + st.score * weights.steps + fa * weights.finalAnswer;
  const band = bandFor(totalScore);

  return {
    totalScore: Math.round(totalScore),
    keywordScore: Math.round(kw.score),
    stepScore: Math.round(st.score),
    finalAnswerScore: Math.round(fa),
    matchedKeywords: kw.matched,
    missingKeywords: kw.missing,
    matchedSteps: st.matched,
    missingSteps: st.missing,
    stepsInCorrectOrder: st.inOrder,
    suggestedBand: band,
    suggestedMarksNote: BAND_NOTES[band],
  };
}
