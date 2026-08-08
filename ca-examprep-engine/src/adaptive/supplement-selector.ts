import { SupabaseClient } from '@supabase/supabase-js';

export interface SupplementCandidate {
  id: string;
  text: string;
  chapter_id: string;
  topic_tags: string[] | null;
  source_type: string;
}

/**
 * Picks the best concept-book/textbook question to pair with a question the
 * student just got wrong, so they see the *same* wrong question again plus
 * a second question that re-teaches the underlying concept.
 *
 * Ranking is a deterministic score: chapter match is required; topic-tag
 * overlap with the missed question breaks ties; recently-shown supplements
 * are deprioritised so the student doesn't see the same pairing on every retry.
 */
export async function selectSupplementQuestion(
  supabase: SupabaseClient,
  params: { userId: string; chapterId: string; topicTags: string[]; excludeQuestionIds: string[] }
): Promise<SupplementCandidate | null> {
  const { data: candidates } = await supabase
    .from('questions')
    .select('id, text, chapter_id, topic_tags, source_type')
    .eq('chapter_id', params.chapterId)
    .in('source_type', ['concept', 'textbook'])
    .not('id', 'in', `(${params.excludeQuestionIds.join(',') || 'NULL'})`);

  if (!candidates || candidates.length === 0) return null;

  const { data: recentlyShown } = await supabase
    .from('supplement_history')
    .select('question_id')
    .eq('user_id', params.userId)
    .gte('shown_at', new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString());
  const recentIds = new Set((recentlyShown ?? []).map((r) => r.question_id));

  const scored = candidates.map((c) => {
    const tagOverlap = (c.topic_tags ?? []).filter((t: string) => params.topicTags.includes(t)).length;
    const recencyPenalty = recentIds.has(c.id) ? -5 : 0;
    return { candidate: c, score: tagOverlap + recencyPenalty };
  });
  scored.sort((a, b) => b.score - a.score);

  const best = scored[0]?.candidate ?? null;
  if (best) {
    await supabase.from('supplement_history').insert({ user_id: params.userId, question_id: best.id, shown_at: new Date().toISOString() });
  }
  return best;
}
