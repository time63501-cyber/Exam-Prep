/**
 * Deterministic string-similarity primitives: edit distance + fuzzy phrase
 * matching. Used to tolerate typos and OCR noise without any AI model.
 */

export function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  if (a.length === 0) return b.length;
  if (b.length === 0) return a.length;

  let prev = new Array(b.length + 1);
  let curr = new Array(b.length + 1);
  for (let j = 0; j <= b.length; j++) prev[j] = j;

  for (let i = 1; i <= a.length; i++) {
    curr[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(
        curr[j - 1] + 1, // insertion
        prev[j] + 1, // deletion
        prev[j - 1] + cost // substitution
      );
    }
    [prev, curr] = [curr, prev];
  }
  return prev[b.length];
}

/** Max edit distance tolerated between two words, scaled by word length. */
function maxDistanceFor(word: string): number {
  if (word.length <= 4) return 0; // short words must match exactly (avoids "tax" matching "tan")
  if (word.length <= 7) return 1;
  return 2;
}

export function fuzzyWordEquals(a: string, b: string): boolean {
  if (a === b) return true;
  // Never fuzz-match pure numbers — "22" vs "23" is a real (dangerous) difference,
  // not a typo, when it's a standard number, section number, or a monetary figure.
  if (/^\d+$/.test(a) || /^\d+$/.test(b)) return false;

  const allowed = Math.min(maxDistanceFor(a), maxDistanceFor(b));
  if (allowed === 0) return false;
  return levenshtein(a, b) <= allowed;
}

function allWordsPresentUnordered(window: string[], phrase: string[]): boolean {
  const used = new Array(window.length).fill(false);
  for (const word of phrase) {
    let matched = false;
    for (let i = 0; i < window.length; i++) {
      if (!used[i] && fuzzyWordEquals(window[i], word)) {
        used[i] = true;
        matched = true;
        break;
      }
    }
    if (!matched) return false;
  }
  return true;
}

/**
 * Finds a multi-word phrase inside a token stream and returns the token
 * index where the match window starts, or -1 if not found. Matching is
 * *unordered within a bounded window*: all phrase words must appear (fuzzy-
 * matched, each to a distinct token) within a window of
 * `phrase.length + maxGap*(phrase.length-1)` tokens — in any order.
 *
 * Order-insensitivity is deliberate: "free consent" and "consent ... was
 * free" express the same concept, and a strict left-to-right match would
 * wrongly zero-credit the second phrasing. (Whether the *steps themselves*
 * appear in the right sequence in the student's answer — a different, and
 * pedagogically important, question — is checked separately in
 * match-engine.ts using the position this function returns.)
 *
 * Trade-off: a larger maxGap/window increases recall at some cost to
 * precision (more chance of an accidental match on unrelated text). This
 * only ever feeds a *suggested* score the student confirms themselves, so
 * modest over-crediting is an acceptable trade-off, not a silent hard grade.
 */
export function phrasePositionInTokens(haystack: string[], phrase: string[], maxGap = 2): number {
  if (phrase.length === 0) return -1;
  if (phrase.length === 1) return haystack.findIndex((h) => fuzzyWordEquals(h, phrase[0]));

  const windowSize = phrase.length + maxGap * (phrase.length - 1);
  for (let start = 0; start + phrase.length <= haystack.length; start++) {
    const end = Math.min(start + windowSize, haystack.length);
    if (allWordsPresentUnordered(haystack.slice(start, end), phrase)) return start;
  }
  return -1;
}

export function phraseInTokens(haystack: string[], phrase: string[], maxGap = 2): boolean {
  return phrasePositionInTokens(haystack, phrase, maxGap) !== -1;
}

/**
 * Longest common subsequence length between two sequences — used to reward
 * the user's answer for following the *correct order* of working steps,
 * without punishing minor omissions the way exact-sequence matching would.
 */
export function lcsLength<T>(a: T[], b: T[]): number {
  const dp: number[][] = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      dp[i][j] = a[i - 1] === b[j - 1] ? dp[i - 1][j - 1] + 1 : Math.max(dp[i - 1][j], dp[i][j - 1]);
    }
  }
  return dp[a.length][b.length];
}
