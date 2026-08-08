import crypto from 'node:crypto';
import { RawExtractedQuestion, SourceType } from './segment-questions';
import { ChapterDef } from '../config/syllabus';

export interface PublishableQuestion {
  id: string;
  subject: string;
  chapterId: string;
  chapterName: string;
  sourceType: SourceType;
  sourceLabel: string; // e.g. "Nov 2024 PYQ", "RTP May 2025"
  questionNumber: string;
  type: 'mcq' | 'descriptive';
  marks?: number;
  text: string;
  options?: { key: string; text: string }[];
  correctOptionKey?: string;
  explanation?: string;
  rawAnswerText?: string;
  confidence: number;
}

export function buildQuestionId(sourceLabel: string, questionNumber: string, text: string): string {
  const hash = crypto.createHash('sha1').update(`${sourceLabel}|${questionNumber}|${text}`).digest('hex').slice(0, 10);
  return `q-${hash}`;
}

export function toPublishable(
  raw: RawExtractedQuestion,
  ctx: { subject: string; chapter: ChapterDef; sourceType: SourceType; sourceLabel: string }
): PublishableQuestion {
  return {
    id: buildQuestionId(ctx.sourceLabel, raw.number, raw.text),
    subject: ctx.subject,
    chapterId: ctx.chapter.id,
    chapterName: ctx.chapter.name,
    sourceType: ctx.sourceType,
    sourceLabel: ctx.sourceLabel,
    questionNumber: raw.number,
    type: raw.type,
    marks: raw.marks,
    text: raw.text,
    options: raw.options,
    correctOptionKey: raw.correctOptionKey,
    rawAnswerText: raw.rawAnswerText,
    confidence: raw.confidence,
  };
}

function yamlEscape(value: string): string {
  return value.replace(/"/g, '\\"');
}

export function toMarkdown(q: PublishableQuestion): string {
  const frontmatter = [
    '---',
    `id: "${q.id}"`,
    `subject: "${q.subject}"`,
    `chapter_id: "${q.chapterId}"`,
    `chapter_name: "${yamlEscape(q.chapterName)}"`,
    `source_type: "${q.sourceType}"`,
    `source_label: "${yamlEscape(q.sourceLabel)}"`,
    `question_number: "${q.questionNumber}"`,
    `type: "${q.type}"`,
    q.marks ? `marks: ${q.marks}` : null,
    `confidence: ${q.confidence.toFixed(2)}`,
    q.correctOptionKey ? `correct_option: "${q.correctOptionKey}"` : null,
    '---',
  ]
    .filter(Boolean)
    .join('\n');

  const body: string[] = [`## Question ${q.questionNumber}`, '', q.text, ''];

  if (q.type === 'mcq' && q.options) {
    body.push('### Options', '');
    for (const opt of q.options) {
      const marker = opt.key === q.correctOptionKey ? '**' : '';
      body.push(`- ${marker}(${opt.key})${marker} ${opt.text}`);
    }
    body.push('');
  }

  if (q.explanation) body.push('### Explanation', '', q.explanation, '');

  if (q.rawAnswerText) {
    body.push('### Model Answer (as extracted — review before trusting for auto-grading)', '', q.rawAnswerText, '');
    body.push('<!-- TODO: confirm/edit the structured model_answer (keywords/steps/final_answer) generated alongside this file -->', '');
  }

  return `${frontmatter}\n\n${body.join('\n')}`;
}

export function fileNameFor(q: PublishableQuestion): string {
  return `content/${q.subject}/${q.chapterId}/${q.sourceType}/${q.id}.md`;
}
