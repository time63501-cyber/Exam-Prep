# CA Inter Exam Prep — Engine

Reference implementation for: GitHub PDF ingestion → structured Markdown →
Supabase index → deterministic (no-AI) grading → mistake-driven supplementary
questions. Tested modules (`test/`) all pass; wiring modules (GitHub/Supabase
calls) are correct-by-pattern but untested here since I have no live
credentials or network access to your repos from this sandbox.

## Layout
```
src/config/syllabus.ts        Chapter taxonomy + keywords (EDIT to match your real syllabus)
src/ingest/                   PDF -> question objects -> markdown -> GitHub commit -> Supabase
src/grading/match-engine.ts   The core no-AI descriptive-answer scorer (see below)
src/grading/mcq-engine.ts     Trivial MCQ check + explanation
src/ocr/capture-to-text.ts    Tesseract.js wrapper for camera-captured answers
src/adaptive/                 Mistake tracking, supplement-question selection, spaced repetition
supabase/schema.sql           Full DB schema + RLS
test/                         Run with: npm i && npx tsx test/<file>.test.ts
```

## Setup
```
npm install
# .env (Vercel project env vars, not committed):
GITHUB_SOURCE_PAT=...      # read-only, scoped to the source repo ONLY
GITHUB_SOURCE_OWNER=...
GITHUB_SOURCE_REPO=...
GITHUB_DEST_PAT=...        # write access, scoped to your website repo ONLY
GITHUB_DEST_OWNER=...
GITHUB_DEST_REPO=...
SUPABASE_URL=...
SUPABASE_SERVICE_ROLE_KEY=...   # ingest script only — never ship this to the browser
```
Run `supabase/schema.sql` in the Supabase SQL editor once. Trigger
`src/ingest/run-ingest.ts` via a script, a Vercel cron route, or a GitHub
Action on a schedule — it's incremental (tracks processed file SHAs in
`ingested_sources`, only reprocesses new/changed PDFs).

**Never put a PAT in a chat message, prompt, or committed file — env vars only.**

## Source repo convention
`inferMetaFromPath` in `github-source.ts` assumes:
`<Subject>/<PYQ|MTP|RTP|QB|Concept|Textbook>/<file>.pdf`. Change the mapping
there (and `subjectSlug` in `run-ingest.ts`) to match your actual folder names
— tell me your real structure and I'll tune it exactly instead of guessing.

## Extraction accuracy — read this before trusting it blindly
`segment-questions.ts` is regex/heuristics, not ML. ICAI paper layouts vary
across years and paper types, so it will misfire on some. Every extracted
question gets a `confidence` score; anything below 0.65 goes to
`review_queue` instead of being auto-published. **Run it on 2-3 real PDFs
first, check the review queue and the published .md files, then tune the
regexes in `segment-questions.ts` and the keywords in `syllabus.ts`** — that
hour of tuning matters more than anything else here.

`draft-model-answer.ts` auto-drafts a first-pass `keywords/steps/finalAnswer`
structure from extracted solution prose (regex for AS/Section references,
capitalized phrases, numbered lines, trailing number as final answer). It's
a time-saver for authoring, not a finished product — review each draft
before it powers real grading.

## The grading algorithm (`match-engine.ts`)
No AI API call. For a descriptive answer it deterministically scores three
components against a structured model answer, then blends them (default
40% keywords / 40% steps / 20% final answer, configurable per question):

- **Keywords** — fuzzy phrase matching (Levenshtein-tolerant per word, plus
  a bounded-window unordered match so "free consent" still credits "the
  consent here was not... free") against required terms + synonyms.
- **Steps** — same phrase matching per step-signature, PLUS an order check:
  it tracks *where in the student's own text* each step was found and
  scores whether they came in the intended sequence (a jumbled-but-complete
  working still gets most of the credit, correctly-ordered gets slightly more).
- **Final answer** — numeric (regex-extracted, handles commas/₹/accounting
  parentheses-as-negative, with a tolerance) or text (same fuzzy matching).

Numbers are *never* fuzzy-matched against each other (22 ≠ 23, even at edit
distance 1) — that guard exists specifically because a false "close enough"
on a figure would be a real grading error, not a typo tolerance.

**Known limitation:** this is bag-of-words style matching — it can't detect
negation ("consent was NOT free" still credits "free consent" as a mention).
Fixing that properly needs actual language understanding, which is exactly
what you asked to avoid. It's a real trade-off, not an oversight.

The output is a **suggestion** (`GradingResult` with matched/missing
keywords+steps and a suggested band), never a final mark — your UI shows it
next to the model answer and the student assigns their own marks, per your
spec. Low self-assigned scores feed the same `weak_topics` /
`selectSupplementQuestion` loop as wrong MCQs, so both question types drive
the same "show the same question again + a concept-book question" cycle.

## OCR honesty note
Handwriting OCR inherently uses a trained model — there's no rule-based way
around that. Tesseract.js just means no external AI API call/cost. Always
show the student the raw OCR text before grading so they can fix misreads;
typed answers will always be more reliable than photos.

## One more thing
Extracted ICAI content is copyrighted. Keep the destination repo private and
treat this as a personal study tool, not something to redistribute.
