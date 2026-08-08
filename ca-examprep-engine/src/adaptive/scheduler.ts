/**
 * Lightweight SM-2-style spaced-repetition scheduler for resurfacing weak
 * topics — not just immediately, but at increasing intervals so the
 * understanding actually sticks. Deterministic arithmetic, no AI.
 */
export interface ReviewState {
  intervalDays: number;
  easeFactor: number; // starts at 2.5, the standard SM-2 default
  repetitions: number;
}

export const INITIAL_REVIEW_STATE: ReviewState = { intervalDays: 1, easeFactor: 2.5, repetitions: 0 };

/** quality: 0-5 recall quality. MCQ: correct->5, wrong->2. Descriptive: derive via qualityFromScore. */
export function nextReviewState(prev: ReviewState, quality: number): ReviewState {
  if (quality < 3) return { intervalDays: 1, easeFactor: prev.easeFactor, repetitions: 0 };

  const easeFactor = Math.max(1.3, prev.easeFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02)));
  const repetitions = prev.repetitions + 1;
  let intervalDays: number;
  if (repetitions === 1) intervalDays = 1;
  else if (repetitions === 2) intervalDays = 6;
  else intervalDays = Math.round(prev.intervalDays * easeFactor);

  return { intervalDays, easeFactor, repetitions };
}

export function qualityFromScore(scorePct: number): number {
  if (scorePct >= 90) return 5;
  if (scorePct >= 75) return 4;
  if (scorePct >= 60) return 3;
  if (scorePct >= 35) return 2;
  return 1;
}
