export type SourceType = 'pyq' | 'mtp' | 'rtp' | 'qb' | 'concept' | 'textbook';
export type QuestionType = 'mcq' | 'descriptive';

export interface RawExtractedQuestion {
  number: string; // as it appeared in the source, e.g. "3" or "1(a)"
  parentNumber?: string; // main question number if sub-part, e.g. "1" for "1(a)"
  text: string; // question stem
  marks?: number;
  type: QuestionType;
  options?: { key: string; text: string }[]; // for MCQ
  correctOptionKey?: string; // for MCQ, if an answer key was found nearby
  rawAnswerText?: string; // for descriptive, if a suggested-answer section was found
  confidence: number; // 0-1 heuristic confidence
}

// ICAI Question start patterns:
// 1., Q.1, Question 1, 1(a), 1.(a), Q.1(a), Q1 (a), (a), (i)
const MAIN_QUESTION_START = /^(?:Q(?:uestion)?\.?\s*)?(\d{1,2})\s*(?:[.)]|\s*\(([a-iA-I]|i{1,3}|iv|v|vi{0,3}|ix|x)\))(?:\s*|\.)/;
const SUB_QUESTION_START = /^(?:(?:\(|\[)?([a-hA-H]|i{1,3}|iv|v|vi{0,3}|ix|x)(?:\)|\]|\.))\s+/;

const OPTION_LINE = /^\(?([a-dA-D])\)?[.)]\s+(.*)$/;
const MARKS_TAG = /(?:[\(\[]\s*(\d{1,2})\s*(?:x\s*\d+\s*=\s*\d+\s*)?Marks?[\)\]])/i;
const ANSWER_SECTION_HEADER = /^(ANSWERS?|SUGGESTED\s+ANSWERS?|SOLUTIONS?|ANSWER\s+KEY)\b/i;

const HEADER_FOOTER_PATTERNS = [
  /^PAPER\s*-\s*\d+.*$/i,
  /^CA\s+(?:INTERMEDIATE|FINAL).*$/i,
  /^THE\s+INSTITUTE\s+OF\s+CHARTERED\s+ACCOUNTANTS\s+OF\s+INDIA.*$/i,
  /^©\s*The\s+Institute\s+of\s+Chartered\s+Accountants\s+of\s+India.*$/i,
  /^Page\s+\d+\s+of\s+\d+.*$/i,
  /^Roll\s+No\..*$/i,
];

/**
 * Clean common PDF header/footer artifacts from raw line array
 */
function cleanPdfPageLines(lines: string[]): string[] {
  return lines.filter((line) => {
    const trimmed = line.trim();
    if (!trimmed) return false;
    return !HEADER_FOOTER_PATTERNS.some((pattern) => pattern.test(trimmed));
  });
}

/**
 * Splits raw PDF text into high-precision question blocks.
 * Supports sub-parts (1(a), 1(b)), multi-line option merging, and answer key pairing.
 */
export function segmentQuestions(pageTexts: string[]): RawExtractedQuestion[] {
  const rawLines = pageTexts
    .join('\n')
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  const lines = cleanPdfPageLines(rawLines);
  const { questionLines, answerLines } = splitBodyFromAnswerKey(lines);
  const blocks = groupIntoQuestionBlocks(questionLines);
  const answerMap = parseAnswerKey(answerLines);

  return blocks.map((block) => parseBlock(block, answerMap));
}

function splitBodyFromAnswerKey(lines: string[]) {
  const idx = lines.findIndex((l) => ANSWER_SECTION_HEADER.test(l));
  if (idx === -1) return { questionLines: lines, answerLines: [] as string[] };
  return { questionLines: lines.slice(0, idx), answerLines: lines.slice(idx + 1) };
}

interface QuestionBlock {
  number: string;
  parentNumber?: string;
  lines: string[];
}

function groupIntoQuestionBlocks(lines: string[]): QuestionBlock[] {
  const blocks: QuestionBlock[] = [];
  let current: QuestionBlock | null = null;
  let currentMainNumber = '1';

  for (const line of lines) {
    const mainMatch = MAIN_QUESTION_START.exec(line);
    if (mainMatch) {
      if (current) blocks.push(current);
      currentMainNumber = mainMatch[1];
      const subPart = mainMatch[2];
      const qNum = subPart ? `${currentMainNumber}(${subPart.toLowerCase()})` : currentMainNumber;
      
      current = {
        number: qNum,
        parentNumber: subPart ? currentMainNumber : undefined,
        lines: [line.replace(MAIN_QUESTION_START, '')],
      };
      continue;
    }

    const subMatch = SUB_QUESTION_START.exec(line);
    if (subMatch && current && !OPTION_LINE.test(line)) {
      // Avoid misidentifying MCQ options (a), (b) as sub-questions
      const subKey = subMatch[1].toLowerCase();
      if (subKey !== 'a' || !lines.some((l) => /^\(b\)\s+/.test(l))) {
        blocks.push(current);
        const qNum = `${currentMainNumber}(${subKey})`;
        current = {
          number: qNum,
          parentNumber: currentMainNumber,
          lines: [line.replace(SUB_QUESTION_START, '')],
        };
        continue;
      }
    }

    if (current) {
      current.lines.push(line);
    }
  }

  if (current) blocks.push(current);
  return blocks;
}

function parseBlock(block: QuestionBlock, answerMap: Map<string, string>): RawExtractedQuestion {
  const text = block.lines.join(' ').replace(/\s+/g, ' ').trim();
  const marksMatch = MARKS_TAG.exec(text);
  const marks = marksMatch ? Number(marksMatch[1]) : undefined;
  const stem = marksMatch ? text.slice(0, marksMatch.index).trim() : text;
  const afterMarks = marksMatch ? text.slice(marksMatch.index + marksMatch[0].length).trim() : '';

  const options = extractOptions(block.lines);
  const isMCQ = options.length >= 3;

  let confidence = 0.5;
  if (marksMatch) confidence += 0.15;
  if (isMCQ && options.length === 4) confidence += 0.25;
  if (!isMCQ && stem.length > 40) confidence += 0.15;
  if (/\b(?:Section|Sec|AS|Ind AS|Schedule|Rule)\b/i.test(stem)) confidence += 0.1;

  const answerRaw = answerMap.get(block.number) || (block.parentNumber ? answerMap.get(block.parentNumber) : undefined);

  if (isMCQ) {
    return {
      number: block.number,
      parentNumber: block.parentNumber,
      text: stripOptionLines(stem, options),
      marks,
      type: 'mcq',
      options,
      correctOptionKey: answerRaw ? inferOptionKeyFromAnswer(answerRaw) : undefined,
      confidence: Math.min(confidence, 1.0),
    };
  }

  return {
    number: block.number,
    parentNumber: block.parentNumber,
    text: stem,
    marks,
    type: 'descriptive',
    rawAnswerText: answerRaw || (afterMarks.length > 20 ? afterMarks : undefined),
    confidence: Math.min(confidence, 1.0),
  };
}

/**
 * Extracts options with support for multi-line option text continuation.
 */
function extractOptions(lines: string[]): { key: string; text: string }[] {
  const options: { key: string; text: string }[] = [];
  let currentOpt: { key: string; text: string } | null = null;

  for (const line of lines) {
    const m = OPTION_LINE.exec(line);
    if (m) {
      if (currentOpt) options.push(currentOpt);
      currentOpt = { key: m[1].toLowerCase(), text: m[2].trim() };
    } else if (currentOpt) {
      if (MARKS_TAG.test(line) || ANSWER_SECTION_HEADER.test(line)) {
        options.push(currentOpt);
        currentOpt = null;
      } else {
        currentOpt.text += ' ' + line.trim();
      }
    }
  }
  if (currentOpt) options.push(currentOpt);
  return options;
}

function stripOptionLines(text: string, options: { key: string; text: string }[]): string {
  let result = text;
  for (const opt of options) {
    result = result
      .replace(`(${opt.key}) ${opt.text}`, '')
      .replace(`${opt.key}) ${opt.text}`, '')
      .replace(`${opt.key}. ${opt.text}`, '');
  }
  return result.replace(/\s+/g, ' ').trim();
}

function parseAnswerKey(answerLines: string[]): Map<string, string> {
  const map = new Map<string, string>();
  let currentNumber: string | null = null;

  for (const line of answerLines) {
    const numMatch = /^(\d{1,2}(?:\([a-i]\))?)\s*[.)]\s*(.*)$/i.exec(line);
    if (numMatch) {
      currentNumber = numMatch[1].toLowerCase();
      map.set(currentNumber, numMatch[2]);
    } else if (currentNumber) {
      map.set(currentNumber, `${map.get(currentNumber) ?? ''} ${line}`.trim());
    }
  }
  return map;
}

function inferOptionKeyFromAnswer(answerText: string): string | undefined {
  const m = /^\(?([a-dA-D])\)?/.exec(answerText.trim());
  return m ? m[1].toLowerCase() : undefined;
}

