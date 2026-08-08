/**
 * Heuristic "first draft" generator for a structured ModelAnswer from raw
 * suggested-answer prose extracted from a PDF. Deterministic, no AI.
 */
import { ModelAnswer, KeywordDef, StepDef } from '../grading/match-engine';

const REFERENCE_PATTERNS = [
  /\bAS\s?\d{1,2}\b/gi,
  /\bInd\s?AS\s?\d{1,3}\b/gi,
  /\bSection\s?\d{1,3}[A-Z]?(?:\(\d+[a-z]?\))?\b/gi,
  /\bSec\.?\s?\d{1,3}[A-Z]?(?:\(\d+[a-z]?\))?\b/gi,
  /\bRule\s?\d{1,3}\b/gi,
  /\bSchedule\s?[IVX]+\b/gi,
  /\bCGST\s+Act\b/gi,
  /\bIGST\s+Act\b/gi,
  /\bIncome\s+Tax\s+Act\b/gi,
  /\bCompanies\s+Act\b/gi,
];

const STOPWORDS_CAP = new Set([
  'the', 'a', 'an', 'in', 'on', 'of', 'for', 'with', 'by', 'as', 'at', 'to', 'from',
  'is', 'are', 'was', 'were', 'be', 'been', 'being', 'have', 'has', 'had', 'do', 'does',
  'where', 'when', 'which', 'who', 'what', 'why', 'how', 'all', 'any', 'both', 'each',
  'hence', 'thus', 'therefore', 'further', 'accordingly', 'however', 'note', 'solution',
  'question', 'answer', 'sub', 'clause', 'sub-clause', 'provided', 'referred', 'stipulated'
]);

export function draftModelAnswer(rawAnswerText: string): ModelAnswer {
  const keywordMap = new Map<string, number>();

  // 1. Statutory citations (Weight 3)
  for (const pattern of REFERENCE_PATTERNS) {
    const matches = rawAnswerText.match(pattern) ?? [];
    for (const m of matches) {
      const clean = m.trim();
      keywordMap.set(clean, 3);
    }
  }

  // 2. Capitalized multi-word technical keyphrases (Weight 2)
  const capMatches = rawAnswerText.match(/\b([A-Z][a-z]+(?:\s+[A-Z][a-z]+){1,3})\b/g) ?? [];
  for (const m of capMatches) {
    const term = m.trim();
    const firstWord = term.split(' ')[0].toLowerCase();
    if (!STOPWORDS_CAP.has(firstWord) && term.length > 5 && !keywordMap.has(term)) {
      keywordMap.set(term, 2);
    }
  }

  const keywords: KeywordDef[] = Array.from(keywordMap.entries()).map(([term, weight]) => ({
    term,
    weight,
  }));

  // Extract key solution steps
  const lines = rawAnswerText
    .split(/\n|(?<=[.;])\s+(?=[A-Z(])/)
    .map((l) => l.trim())
    .filter((l) => l.length > 10);

  const steps: StepDef[] = lines.slice(0, 10).map((line, idx) => {
    const words = line.split(/\s+/).filter((w) => !STOPWORDS_CAP.has(w.toLowerCase()));
    const signatureWord = words.slice(0, 4).join(' ');

    return {
      id: `step-${idx + 1}`,
      label: line.length > 90 ? `${line.slice(0, 87)}...` : line,
      signature: [signatureWord.length > 0 ? signatureWord : line.slice(0, 20)],
    };
  });

  // Extract final numerical answer if present
  let finalAnswer: ModelAnswer['finalAnswer'] = undefined;
  const numMatches = Array.from(rawAnswerText.matchAll(/(?:Total|Tax|Net|Amount|Value|Payable|Liability|Rs\.?|₹)\s*[:=]?\s*(?:Rs\.?|₹)?\s*(-?[\d,]+(?:\.\d+)?)/gi));
  
  if (numMatches.length > 0) {
    const val = numMatches[numMatches.length - 1][1].replace(/,/g, '');
    finalAnswer = { type: 'numeric', value: val, tolerance: 1 };
  } else {
    const allNums = rawAnswerText.match(/-?[\d,]+(?:\.\d+)?/g) ?? [];
    if (allNums.length > 0) {
      const val = allNums[allNums.length - 1].replace(/,/g, '');
      if (val.length <= 10 && !/^(19|20)\d\d$/.test(val)) {
        finalAnswer = { type: 'numeric', value: val, tolerance: 1 };
      }
    }
  }

  return {
    keywords,
    steps,
    finalAnswer,
  };
}

