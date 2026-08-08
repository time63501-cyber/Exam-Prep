import { segmentQuestions } from '../src/ingest/segment-questions';
import { classifyChapter } from '../src/ingest/classify-chapter';

function assert(cond: boolean, msg: string) {
  if (!cond) {
    console.error(`FAIL: ${msg}`);
    process.exitCode = 1;
  } else {
    console.log(`PASS: ${msg}`);
  }
}

// Synthetic page text mimicking a typical ICAI-style paper layout:
// numbered MCQs with 4 options, a numbered descriptive question with marks,
// and a trailing answer-key section.
const samplePage = `
1. Which of the following is a timing difference under AS 22?
(a) Penalty disallowed permanently under the Income-tax Act
(b) Depreciation charged at different rates for books and tax
(c) Donation not allowed as a deduction
(d) Fine for traffic violation

2. Under the Indian Contract Act, 1872, an agreement without consideration is:
(a) Valid
(b) Voidable
(c) Void
(d) Illegal

3. Explain the concept of Deferred Tax Liability under AS 22 with a suitable example. (8 Marks)
Deferred tax liability arises due to timing differences between accounting income
and taxable income. As per AS 22, an enterprise should recognise deferred tax
for all timing differences, subject to consideration of prudence for deferred
tax assets. For example, if depreciation as per books is Rs 1,00,000 and as per
tax is Rs 1,50,000, the timing difference of Rs 50,000 taxed at 30% creates a
deferred tax liability of Rs 15,000.

ANSWERS
1. (b) Depreciation charged at different rates for books and tax is a classic
timing difference — it reverses over the asset's life, unlike permanent
differences such as disallowed penalties.
2. (c) Void — Section 25 makes an agreement without consideration void unless
it falls under a specified exception.
`;

const questions = segmentQuestions([samplePage]);
console.log(`Extracted ${questions.length} question blocks.`);
questions.forEach((q) => console.log(JSON.stringify(q, null, 2)));

assert(questions.length === 3, `extracted exactly 3 question blocks (got ${questions.length})`);

const q1 = questions.find((q) => q.number === '1')!;
assert(q1.type === 'mcq', 'Q1 correctly classified as MCQ');
assert(q1.options?.length === 4, `Q1 has 4 options (got ${q1.options?.length})`);
assert(q1.correctOptionKey === 'b', `Q1 correct option pulled from answer key (got ${q1.correctOptionKey})`);

const q2 = questions.find((q) => q.number === '2')!;
assert(q2.type === 'mcq', 'Q2 correctly classified as MCQ');
assert(q2.correctOptionKey === 'c', `Q2 correct option pulled from answer key (got ${q2.correctOptionKey})`);

const q3 = questions.find((q) => q.number === '3')!;
assert(q3.type === 'descriptive', 'Q3 correctly classified as descriptive');
assert(q3.marks === 8, `Q3 marks extracted correctly (got ${q3.marks})`);
assert(!!q3.rawAnswerText && q3.rawAnswerText.includes('15,000'), 'Q3 answer captured via the after-marks fallback (no separate "Answer:" heading existed for it)');
assert(q3.confidence > 0.5, `Q3 has reasonable confidence (got ${q3.confidence})`);
assert(q3.text.includes('Deferred Tax Liability'), 'Q3 question text captured correctly');

const classified = classifyChapter(q3.text, 'advanced-accounting');
assert(!!classified && classified.chapter.id === 'aa-deferred-tax', `Q3 classified into the correct chapter (got ${classified?.chapter.id})`);

console.log(process.exitCode === 1 ? '\nSOME TESTS FAILED' : '\nALL TESTS PASSED');
