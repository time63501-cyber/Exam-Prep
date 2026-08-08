import { SupabaseClient } from '@supabase/supabase-js';

export interface MistakeInput {
  userId: string;
  questionId: string;
  chapterId: string;
  topicTags?: string[];
  questionType: 'mcq' | 'descriptive';
  scorePct: number; // 0-100: for MCQ this is 0 or 100; for descriptive, the self-assigned %
  extra?: Record<string, any>; // e.g. selected_option, user_answer_text, match_breakdown
}

const WEAK_THRESHOLD = 60; // below this, the attempt feeds the adaptive "weak topic" loop

export async function recordAttempt(supabase: SupabaseClient, input: MistakeInput) {
  await supabase.from('attempts').insert({
    user_id: input.userId,
    question_id: input.questionId,
    question_type: input.questionType,
    score_pct: input.scorePct,
    created_at: new Date().toISOString(),
    ...input.extra,
  });

  if (input.scorePct < WEAK_THRESHOLD) {
    await bumpWeakTopic(supabase, input.userId, input.chapterId, input.topicTags ?? []);
  }
}

async function bumpWeakTopic(supabase: SupabaseClient, userId: string, chapterId: string, topicTags: string[]) {
  const { data: existing } = await supabase
    .from('weak_topics')
    .select('id, weight')
    .eq('user_id', userId)
    .eq('chapter_id', chapterId)
    .maybeSingle();

  if (existing) {
    await supabase
      .from('weak_topics')
      .update({ weight: existing.weight + 1, topic_tags: topicTags, last_missed_at: new Date().toISOString() })
      .eq('id', existing.id);
  } else {
    await supabase
      .from('weak_topics')
      .insert({ user_id: userId, chapter_id: chapterId, topic_tags: topicTags, weight: 1, last_missed_at: new Date().toISOString() });
  }
}
