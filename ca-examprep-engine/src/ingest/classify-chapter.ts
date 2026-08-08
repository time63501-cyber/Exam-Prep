import { CHAPTERS, ChapterDef, Subject } from '../config/syllabus';

interface PreparedChapter {
  chapter: ChapterDef;
  compiledKeywords: { term: string; weight: number; regex: RegExp }[];
}

// Precompile chapter keyword regexes once at startup
const PREPARED_CHAPTERS: PreparedChapter[] = CHAPTERS.map((chapter) => ({
  chapter,
  compiledKeywords: chapter.keywords.map((kw) => {
    const wordCount = kw.split(' ').length;
    // Multi-word phrase matches carry much higher specificity
    const weight = wordCount >= 3 ? 4 : wordCount === 2 ? 2.5 : 1;
    const escaped = kw.replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&');
    return {
      term: kw,
      weight,
      regex: new RegExp(`\\b${escaped}\\b`, 'i'),
    };
  }),
}));

/**
 * Weighted keyword-overlap chapter classifier — deterministic, no ML.
 * Multi-word keyword hits count significantly more.
 */
export function classifyChapter(questionText: string, subject: Subject): { chapter: ChapterDef; score: number } | null {
  const candidates = PREPARED_CHAPTERS.filter((c) => c.chapter.subject === subject);
  let best: { chapter: ChapterDef; score: number } | null = null;

  for (const item of candidates) {
    let score = 0;
    for (const kw of item.compiledKeywords) {
      if (kw.regex.test(questionText)) {
        score += kw.weight;
      }
    }
    if (score > 0 && (!best || score > best.score)) {
      best = { chapter: item.chapter, score };
    }
  }

  return best;
}

