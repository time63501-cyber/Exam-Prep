import { createClient } from '@supabase/supabase-js';
import { listSourcePdfs, downloadPdf, inferMetaFromPath, makeSourceOctokit } from './github-source';
import { makeDestOctokit, publishFiles, FileToPublish } from './github-publish';
import { segmentQuestions } from './segment-questions';
import { classifyChapter } from './classify-chapter';
import { toPublishable, toMarkdown, fileNameFor } from './to-markdown';
import { draftModelAnswer } from './draft-model-answer';
import type { Subject } from '../config/syllabus';
// pdf-parse ships no bundled types; `require` + `any` is intentional and isolated to this file.
// eslint-disable-next-line @typescript-eslint/no-var-requires
const pdfParse = require('pdf-parse');

const SOURCE_OWNER = process.env.GITHUB_SOURCE_OWNER!;
const SOURCE_REPO = process.env.GITHUB_SOURCE_REPO!;
const DEST_OWNER = process.env.GITHUB_DEST_OWNER!;
const DEST_REPO = process.env.GITHUB_DEST_REPO!;
const DEST_BRANCH = process.env.GITHUB_DEST_BRANCH ?? 'main';

// Below this, a question goes to review_queue instead of being published — tune after
// running against your first few real PDFs and checking what confidence low-quality
// extractions actually land at.
const CONFIDENCE_PUBLISH_THRESHOLD = 0.65;

function subjectSlug(hint: string): Subject {
  const key = hint.toLowerCase();
  if (key.includes('account')) return 'advanced-accounting';
  if (key.includes('law')) return 'corporate-and-other-laws';
  return 'taxation';
}

async function extractPageTexts(buffer: Buffer): Promise<string[]> {
  const pages: string[] = [];
  await pdfParse(buffer, {
    pagerender: (pageData: any) =>
      pageData.getTextContent().then((tc: any) => {
        const text = tc.items.map((i: any) => i.str).join(' ');
        pages.push(text);
        return text;
      }),
  });
  return pages;
}

export async function runIngest() {
  const supabase = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!);
  const sourceOctokit = makeSourceOctokit();
  const destOctokit = makeDestOctokit();

  const allPdfs = await listSourcePdfs(sourceOctokit, SOURCE_OWNER, SOURCE_REPO);

  const { data: manifestRows } = await supabase.from('ingested_sources').select('path, sha');
  const ingestedShas = new Map((manifestRows ?? []).map((r) => [r.path, r.sha]));

  // Only reprocess PDFs that are new or whose git blob sha changed since the last run.
  const toProcess = allPdfs.filter((f) => ingestedShas.get(f.path) !== f.sha);
  console.log(`${toProcess.length} of ${allPdfs.length} source PDFs are new or changed.`);

  const filesToPublish: FileToPublish[] = [];
  const questionRows: any[] = [];
  const reviewRows: any[] = [];

  for (const pdf of toProcess) {
    const meta = inferMetaFromPath(pdf.path);
    if (!meta) {
      console.warn(`Skipping ${pdf.path} — doesn't match the expected "<Subject>/<Category>/file.pdf" layout.`);
      continue;
    }

    const buffer = await downloadPdf(sourceOctokit, SOURCE_OWNER, SOURCE_REPO, pdf.path);
    const pageTexts = await extractPageTexts(buffer);
    const raws = segmentQuestions(pageTexts);
    const subject = subjectSlug(meta.subjectHint);
    const sourceLabel = pdf.path.split('/').slice(-1)[0].replace(/\.pdf$/i, '');

    for (const raw of raws) {
      const classified = classifyChapter(raw.text, subject);
      if (!classified) {
        reviewRows.push({ reason: 'no_chapter_match', source_path: pdf.path, question_number: raw.number, text: raw.text });
        continue;
      }

      const publishable = toPublishable(raw, { subject, chapter: classified.chapter, sourceType: meta.sourceType as any, sourceLabel });
      const draftAnswer = publishable.type === 'descriptive' && raw.rawAnswerText ? draftModelAnswer(raw.rawAnswerText) : undefined;

      filesToPublish.push({ path: fileNameFor(publishable), content: toMarkdown(publishable) });

      questionRows.push({
        id: publishable.id,
        subject: publishable.subject,
        chapter_id: publishable.chapterId,
        source_type: publishable.sourceType,
        source_label: publishable.sourceLabel,
        question_number: publishable.questionNumber,
        type: publishable.type,
        marks: publishable.marks,
        text: publishable.text,
        options: publishable.options ?? null,
        correct_option: publishable.correctOptionKey ?? null,
        model_answer: draftAnswer ?? null,
        confidence: publishable.confidence,
        md_path: fileNameFor(publishable),
      });

      if (publishable.confidence < CONFIDENCE_PUBLISH_THRESHOLD) {
        reviewRows.push({ reason: 'low_confidence', question_id: publishable.id, confidence: publishable.confidence, source_path: pdf.path });
      }
    }
  }

  if (filesToPublish.length > 0) {
    const commitSha = await publishFiles(
      destOctokit, DEST_OWNER, DEST_REPO, DEST_BRANCH, filesToPublish,
      `content: ingest ${filesToPublish.length} questions from ${toProcess.length} source PDF(s)`
    );
    console.log(`Published commit ${commitSha}`);
  }

  if (questionRows.length > 0) await supabase.from('questions').upsert(questionRows, { onConflict: 'id' });
  if (reviewRows.length > 0) await supabase.from('review_queue').insert(reviewRows);
  if (toProcess.length > 0) {
    await supabase.from('ingested_sources').upsert(
      toProcess.map((f) => ({ path: f.path, sha: f.sha, ingested_at: new Date().toISOString() })),
      { onConflict: 'path' }
    );
  }

  console.log(`Done. ${questionRows.length} questions upserted, ${reviewRows.length} flagged for review.`);
}

if (require.main === module) {
  runIngest().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
