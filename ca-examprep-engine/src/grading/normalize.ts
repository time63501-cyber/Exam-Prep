/**
 * Deterministic text normalization utilities for the descriptive-answer
 * grading engine. No ML/AI — plain string processing.
 */

// Note: "as" is deliberately NOT a stopword — in this domain it's often the
// abbreviation for "Accounting Standard" (e.g. "AS 22"), and losing it would
// break exact reference matching. Contiguous multi-word phrase matching
// means keeping it doesn't create false positives.
export const STOPWORDS = new Set([
  'a', 'an', 'the', 'is', 'are', 'was', 'were', 'be', 'been', 'being', 'of', 'to', 'in',
  'on', 'at', 'by', 'for', 'with', 'and', 'or', 'but', 'if', 'then', 'than', 'so',
  'that', 'this', 'these', 'those', 'it', 'its', 'from', 'into', 'also', 'can', 'will',
  'shall', 'should', 'would', 'could', 'may', 'might', 'must', 'not', 'no', 'do', 'does',
  'did', 'has', 'have', 'had', 'which', 'who', 'whom', 'whose', 'there', 'their', 'they',
]);

/** Lowercase, strip punctuation (keep digits/decimal points/hyphens), collapse whitespace. */
export function normalizeText(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/[₹$,]/g, ' ') // strip currency symbols/commas so numbers stay parseable elsewhere
    .replace(/[^a-z0-9.\s-]/g, ' ') // drop punctuation, keep decimal points and hyphens
    .replace(/\s+/g, ' ')
    .trim();
}

export function tokenize(raw: string): string[] {
  return normalizeText(raw).split(' ').filter(Boolean);
}

export function removeStopwords(tokens: string[]): string[] {
  return tokens.filter((t) => !STOPWORDS.has(t));
}

/**
 * Lightweight suffix-stripping stemmer. This is NOT a full Porter stemmer —
 * it's a small deterministic rule set tuned for the kind of words that show
 * up in accounting/law/tax answers (nouns/verbs with -ing, -ed, -tion, -es,
 * -s). Good enough to match "calculate/calculated/calculating" without
 * pulling in an NLP library.
 */
export function lightStem(word: string): string {
  if (word.length <= 3 || /^\d+$/.test(word)) return word; // never stem pure numbers
  const rules: [RegExp, string][] = [
    [/ational$/, 'ate'],
    [/tional$/, 'tion'],
    [/ization$/, 'ize'],
    [/ications$/, 'ic'],
    [/ication$/, 'ic'],
    [/ing$/, ''],
    [/edly$/, ''],
    [/ed$/, ''],
    [/ies$/, 'y'],
    [/ves$/, 'f'],
    [/es$/, ''],
    [/s$/, ''],
    [/ly$/, ''],
  ];
  for (const [pattern, replacement] of rules) {
    if (pattern.test(word)) return word.replace(pattern, replacement);
  }
  return word;
}

export function stemAll(tokens: string[]): string[] {
  return tokens.map(lightStem);
}

/** Full pipeline: raw text -> stemmed, stopword-free token list. */
export function processText(raw: string): string[] {
  return stemAll(removeStopwords(tokenize(raw)));
}

export function ngrams(tokens: string[], n: number): string[][] {
  const out: string[][] = [];
  for (let i = 0; i + n <= tokens.length; i++) {
    out.push(tokens.slice(i, i + n));
  }
  return out;
}
