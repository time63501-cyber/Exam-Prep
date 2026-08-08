export interface MCQOption {
  key: string; // "a" | "b" | "c" | "d"
  text: string;
}

export interface MCQQuestion {
  id: string;
  options: MCQOption[];
  correctOptionKey: string;
  explanation: string; // why the correct option is right; ideally also covers why the common wrong ones are wrong
}

export interface MCQResult {
  isCorrect: boolean;
  correctOptionKey: string;
  explanation: string;
}

export function gradeMCQ(question: MCQQuestion, selectedOptionKey: string): MCQResult {
  return {
    isCorrect: selectedOptionKey.toLowerCase() === question.correctOptionKey.toLowerCase(),
    correctOptionKey: question.correctOptionKey,
    explanation: question.explanation,
  };
}
