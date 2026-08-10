export type SubjectId = 'direct_tax' | 'indirect_tax' | 'corporate_law' | 'advanced_accounts' | string;

export type QuestionType = 'mcq' | 'descriptive';

export type QuestionCategory = 'pyq' | 'question_bank' | 'conceptual_mcq' | 'descriptive_reasoning';

export interface MCQOption {
  id: string;
  text: string;
  isCorrect: boolean;
  explanation?: string;
}

export interface DescriptiveEvaluationCriteria {
  mandatoryKeywords: string[]; // Key terms/sections that must appear or be matched
  keyConcepts: string[]; // Core conceptual points
  numericalValues?: string[]; // Critical statutory limits or calculations (e.g. "Rs 1,50,000", "Sec 115BAC")
  modelAnswer: string;
  provisionReference: string; // e.g. "Section 6(1A) of Income Tax Act 1961"
  markingBreakdown: {
    point: string;
    marks: number;
  }[];
}

export interface Question {
  id: string;
  subjectId: SubjectId;
  subjectName: string;
  chapterId: string;
  chapterName: string;
  conceptId: string;
  conceptName: string;
  title: string;
  type: QuestionType;
  category: QuestionCategory;
  examSource?: string; // e.g., "May 2024 Past Paper", "Nov 2023 RTP", "ICAI Study Material"
  difficulty: 'Easy' | 'Medium' | 'Hard';
  questionText: string;
  scenarioContext?: string; // For case scenario based questions
  options?: MCQOption[]; // For MCQ
  descriptiveCriteria?: DescriptiveEvaluationCriteria; // For Descriptive
  solutionExplanation: string;
  mnemonic?: string; // Memory aid
}

export interface Concept {
  id: string;
  name: string;
  description: string;
  importance: 'High' | 'Medium' | 'Low'; // Exam weightage
  icaiReference?: string;
  questionIds: string[];
}

export interface Chapter {
  id: string;
  name: string;
  subjectId: SubjectId;
  unitNumber: number;
  concepts: Concept[];
}

export interface Subject {
  id: SubjectId;
  name: string;
  shortName: string;
  code: string;
  description: string;
  iconName: string;
  color: string; // Tailwind color class e.g. 'emerald', 'indigo', 'amber'
  chapters: Chapter[];
}

export interface ExamCourse {
  id: string;
  title: string;
  subtitle: string;
  category: 'CA_INTER' | 'CA_FINAL' | 'CFA_L1' | 'CUSTOM';
  targetExamDate?: string;
  subjects: Subject[];
}

export interface EvaluationResult {
  score: number; // 0 to 100
  rating: 'Correct' | 'Partially Correct' | 'Needs Revision';
  matchedKeywords: string[];
  missingKeywords: string[];
  conceptMatchScore: number;
  feedbackText: string;
}

export interface AttemptHistory {
  questionId: string;
  timestamp: number;
  type: QuestionType;
  userAnswer: string; // Option ID for MCQ or text string for descriptive
  isCorrect: boolean;
  score: number; // Percentage
  selfEvaluatedCorrect?: boolean;
}

export interface MistakeItem {
  id: string;
  questionId: string;
  subjectId: SubjectId;
  chapterId: string;
  conceptId: string;
  addedAt: number;
  lastReviewedAt?: number;
  reviewCount: number;
  masteryLevel: 'Weak' | 'Reviewing' | 'Mastered'; // Spaced repetition state
  userNotes?: string;
}

export interface UserStats {
  xp: number;
  streakDays: number;
  lastActiveDate: string; // YYYY-MM-DD
  hearts: number;
  maxHearts: number;
  gems: number;
  totalQuestionsAnswered: number;
  correctAnswersCount: number;
  descriptiveEvaluatedCount: number;
  dailyXpGoal?: number; // Target XP per 24 hours (default 50)
  dailyXpEarned?: number; // XP earned in current 24 hour window
  dailyXpLastResetDate?: string; // YYYY-MM-DD date string of last 24h reset
}

export interface CustomDocument {
  id: string;
  title: string;
  examCategory: string;
  subjectName: string;
  fileType: string;
  size: string;
  uploadedAt: number;
  parsedQuestionsCount: number;
  contentPreview: string;
}
