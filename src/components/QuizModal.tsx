import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import {
  CheckCircle2,
  XCircle,
  HelpCircle,
  Sparkles,
  ArrowRight,
  Flame,
  Heart,
  Zap,
  RotateCcw,
  BookOpen,
  Award,
  AlertCircle,
  Check,
  Edit3,
} from 'lucide-react';
import { Question, EvaluationResult, UserStats } from '../types';
import { evaluateDescriptiveAnswer } from '../utils/descriptiveEvaluator';
import { sounds } from '../utils/sound';

interface QuizModalProps {
  questions: Question[];
  onClose: () => void;
  onFinishQuiz: (results: {
    answeredCount: number;
    correctCount: number;
    xpEarned: number;
    mistakeQuestionIds: string[];
    completedQuestionIds: string[];
  }) => void;
  stats: UserStats;
}

export const QuizModal: React.FC<QuizModalProps> = ({
  questions,
  onClose,
  onFinishQuiz,
  stats,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedMcqOpt, setSelectedMcqOpt] = useState<string | null>(null);
  const [userDescriptiveText, setUserDescriptiveText] = useState<string>('');
  const [isEvaluated, setIsEvaluated] = useState(false);
  const [evalResult, setEvalResult] = useState<EvaluationResult | null>(null);
  
  // User self-evaluation override choice
  const [selfOverride, setSelfOverride] = useState<'correct' | 'partial' | 'wrong' | null>(null);

  // Tracking progress
  const [correctCount, setCorrectCount] = useState(0);
  const [xpEarned, setXpEarned] = useState(0);
  const [mistakeQuestionIds, setMistakeQuestionIds] = useState<string[]>([]);
  const [completedQuestionIds, setCompletedQuestionIds] = useState<string[]>([]);
  const [isQuizFinished, setIsQuizFinished] = useState(false);

  const currentQ = questions[currentIndex];

  const handleEvaluateAnswer = () => {
    if (!currentQ) return;

    if (currentQ.type === 'mcq') {
      if (!selectedMcqOpt) return;
      const chosenOpt = currentQ.options?.find((o) => o.id === selectedMcqOpt);
      const isCorrect = chosenOpt?.isCorrect ?? false;

      setIsEvaluated(true);
      if (isCorrect) {
        sounds.playCorrect();
        setCorrectCount((prev) => prev + 1);
        setXpEarned((prev) => prev + 10);
        setCompletedQuestionIds((prev) => [...prev, currentQ.id]);
      } else {
        sounds.playWrong();
        setMistakeQuestionIds((prev) => [...prev, currentQ.id]);
      }
    } else if (currentQ.type === 'descriptive') {
      if (!currentQ.descriptiveCriteria) return;
      const res = evaluateDescriptiveAnswer(userDescriptiveText, currentQ.descriptiveCriteria);
      setEvalResult(res);
      setIsEvaluated(true);

      if (res.rating === 'Correct') {
        sounds.playCorrect();
        setSelfOverride('correct');
        setCorrectCount((prev) => prev + 1);
        setXpEarned((prev) => prev + 15);
        setCompletedQuestionIds((prev) => [...prev, currentQ.id]);
      } else if (res.rating === 'Partially Correct') {
        sounds.playClick();
        setSelfOverride('partial');
        setXpEarned((prev) => prev + 8);
      } else {
        sounds.playWrong();
        setSelfOverride('wrong');
        setMistakeQuestionIds((prev) => [...prev, currentQ.id]);
      }
    }
  };

  const handleApplySelfOverride = (choice: 'correct' | 'partial' | 'wrong') => {
    sounds.playClick();
    setSelfOverride(choice);

    // Update streak/xp/mistakes based on user override
    if (choice === 'correct') {
      if (!completedQuestionIds.includes(currentQ.id)) {
        setCompletedQuestionIds((prev) => [...prev, currentQ.id]);
        setCorrectCount((prev) => prev + 1);
        setXpEarned((prev) => prev + 15);
      }
      setMistakeQuestionIds((prev) => prev.filter((id) => id !== currentQ.id));
    } else if (choice === 'wrong') {
      if (!mistakeQuestionIds.includes(currentQ.id)) {
        setMistakeQuestionIds((prev) => [...prev, currentQ.id]);
      }
      setCompletedQuestionIds((prev) => prev.filter((id) => id !== currentQ.id));
    }
  };

  const handleNextQuestion = () => {
    sounds.playClick();
    if (currentIndex + 1 < questions.length) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedMcqOpt(null);
      setUserDescriptiveText('');
      setIsEvaluated(false);
      setEvalResult(null);
      setSelfOverride(null);
    } else {
      // Finish Quiz
      setIsQuizFinished(true);
      sounds.playLevelUp();
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
      });
    }
  };

  const handleCompleteAndClose = () => {
    sounds.playClick();
    onFinishQuiz({
      answeredCount: questions.length,
      correctCount,
      xpEarned,
      mistakeQuestionIds,
      completedQuestionIds,
    });
    onClose();
  };

  if (!currentQ && !isQuizFinished) {
    return (
      <div className="fixed inset-0 z-50 bg-[#000000]/60 backdrop-blur-sm flex items-center justify-center p-4">
        <div className="bg-white border-4 border-[#E5E5E5] text-[#4B4B4B] p-6 rounded-3xl max-w-md w-full text-center shadow-[0_8px_0_0_#E5E5E5]">
          <p className="text-[#777] font-bold">No questions found for this selection.</p>
          <button
            onClick={onClose}
            className="mt-4 bg-[#58CC02] hover:brightness-110 text-white px-6 py-2.5 rounded-2xl font-black shadow-[0_4px_0_0_#46A302] active:translate-y-1 active:shadow-none transition-all cursor-pointer uppercase tracking-wider"
          >
            Close
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 bg-[#000000]/60 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4 overflow-y-auto">
      <div className="bg-white border-4 border-[#E5E5E5] rounded-3xl w-full max-w-3xl shadow-[0_8px_0_0_#E5E5E5] flex flex-col my-auto max-h-[92vh] overflow-hidden text-[#4B4B4B]">
        
        {/* Header Bar */}
        <div className="p-4 sm:p-5 border-b-2 border-[#E5E5E5] flex items-center justify-between gap-3 bg-[#FAFAFA]">
          {/* Progress Bar */}
          <div className="flex-1 flex items-center gap-3">
            <button
              onClick={onClose}
              className="text-[#AFAFAF] hover:text-[#4B4B4B] text-base font-black p-1 cursor-pointer"
              title="Quit Quiz"
            >
              ✕
            </button>
            <div className="flex-1 bg-[#E5E5E5] h-3.5 rounded-full overflow-hidden border-2 border-[#E5E5E5]">
              <div
                className="bg-[#58CC02] h-full transition-all duration-300"
                style={{
                  width: `${((currentIndex + (isQuizFinished ? 1 : 0)) / questions.length) * 100}%`,
                }}
              />
            </div>
            <span className="text-xs font-black text-[#777] min-w-[50px]">
              {currentIndex + 1} / {questions.length}
            </span>
          </div>

          {/* Gamified stats pill */}
          <div className="flex items-center gap-3 bg-white border-2 border-[#E5E5E5] px-3 py-1 rounded-2xl text-xs font-black shadow-[0_2px_0_0_#E5E5E5]">
            <span className="flex items-center gap-1 text-[#FF4B4B]">
              <Heart className="w-4 h-4 fill-[#FF4B4B]" />
              {stats.hearts}
            </span>
            <span className="flex items-center gap-1 text-[#FFD900]">
              <Zap className="w-4 h-4 fill-[#FFD900]" />
              +{xpEarned} XP
            </span>
          </div>
        </div>

        {/* Quiz Body */}
        {!isQuizFinished ? (
          <div className="p-4 sm:p-6 overflow-y-auto flex-1 space-y-5">
            {/* Question Badges */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="bg-[#E5F6FF] text-[#1CB0F6] border-2 border-[#1CB0F6] text-[10px] font-black uppercase px-3 py-0.5 rounded-xl">
                {currentQ.subjectName}
              </span>
              <span className="bg-[#FAFAFA] text-[#4B4B4B] border-2 border-[#E5E5E5] text-[10px] font-black uppercase px-3 py-0.5 rounded-xl">
                {currentQ.chapterName}
              </span>
              {currentQ.examSource && (
                <span className="bg-[#FFF8D6] text-[#FF9600] border-2 border-[#FFD900] text-[10px] font-black px-3 py-0.5 rounded-xl">
                  📜 {currentQ.examSource}
                </span>
              )}
            </div>

            {/* Question Title & Scenario Context */}
            <div>
              <h3 className="text-lg sm:text-xl font-black text-[#4B4B4B] mb-2 leading-snug">
                {currentQ.title}
              </h3>
              {currentQ.scenarioContext && (
                <div className="bg-[#FAFAFA] border-l-4 border-[#58CC02] border-2 border-[#E5E5E5] p-3.5 rounded-r-2xl text-xs text-[#4B4B4B] whitespace-pre-line font-mono my-2 font-bold">
                  {currentQ.scenarioContext}
                </div>
              )}
              <p className="text-sm text-[#4B4B4B] font-bold leading-relaxed">
                {currentQ.questionText}
              </p>
            </div>

            {/* MCQ Options */}
            {currentQ.type === 'mcq' && currentQ.options && (
              <div className="space-y-3 pt-2">
                {currentQ.options.map((opt, optIdx) => {
                  const isSelected = selectedMcqOpt === opt.id;
                  let optStyle = 'bg-white border-2 border-[#E5E5E5] hover:bg-[#F7F7F7] shadow-[0_3px_0_0_#E5E5E5] text-[#4B4B4B] font-bold';

                  if (isEvaluated) {
                    if (opt.isCorrect) {
                      optStyle = 'bg-[#D7FFB8] border-2 border-[#58CC02] text-[#2B7200] font-black shadow-[0_3px_0_0_#46A302]';
                    } else if (isSelected && !opt.isCorrect) {
                      optStyle = 'bg-[#FFDADC] border-2 border-[#FF4B4B] text-[#EA2B2B] font-black shadow-[0_3px_0_0_#D32F2F]';
                    }
                  } else if (isSelected) {
                    optStyle = 'bg-[#E5F6FF] border-2 border-[#1CB0F6] text-[#1CB0F6] font-black shadow-[0_3px_0_0_#0096D6]';
                  }

                  const badgeLetter = String.fromCharCode(65 + optIdx); // A, B, C, D...

                  return (
                    <button
                      key={opt.id}
                      disabled={isEvaluated}
                      onClick={() => {
                        sounds.playClick();
                        setSelectedMcqOpt(opt.id);
                      }}
                      className={`w-full text-left p-3.5 sm:p-4 rounded-2xl transition-all flex items-start gap-3 text-xs sm:text-sm cursor-pointer active:translate-y-0.5 ${optStyle}`}
                    >
                      <div className="w-7 h-7 rounded-xl bg-[#FAFAFA] border-2 border-[#E5E5E5] flex items-center justify-center shrink-0 font-black text-xs text-[#4B4B4B]">
                        {badgeLetter}
                      </div>
                      <div className="flex-1 min-w-0 break-words leading-relaxed">
                        <div className="break-words">{opt.text}</div>
                        {isEvaluated && opt.explanation && (
                          <div className="text-[11px] text-[#777] mt-1 font-medium break-words">
                            {opt.explanation}
                          </div>
                        )}
                      </div>
                      {isEvaluated && opt.isCorrect && (
                        <CheckCircle2 className="w-5 h-5 text-[#58CC02] shrink-0 mt-0.5" />
                      )}
                      {isEvaluated && isSelected && !opt.isCorrect && (
                        <XCircle className="w-5 h-5 text-[#FF4B4B] shrink-0 mt-0.5" />
                      )}
                    </button>
                  );
                })}
              </div>
            )}

            {/* Descriptive Answer Text Area & Evaluation Panel */}
            {currentQ.type === 'descriptive' && (
              <div className="space-y-4 pt-2">
                <div className="relative">
                  <label className="block text-xs font-black text-[#1CB0F6] uppercase tracking-wider mb-1 flex items-center gap-1.5">
                    <Edit3 className="w-3.5 h-3.5" /> Enter Your Provision Analysis / Computational Reasoning:
                  </label>
                  <textarea
                    disabled={isEvaluated}
                    value={userDescriptiveText}
                    onChange={(e) => setUserDescriptiveText(e.target.value)}
                    placeholder="e.g. Under Section 6(1)... stay in India is 182 days... Therefore, status is Non-Resident because..."
                    rows={5}
                    className="w-full bg-[#FAFAFA] border-2 border-[#E5E5E5] focus:border-[#1CB0F6] rounded-2xl p-3.5 text-xs sm:text-sm text-[#4B4B4B] font-mono focus:outline-none resize-none disabled:opacity-80 font-medium"
                  />
                </div>

                {/* Algorithmic Evaluation & Self-Override Panel */}
                {isEvaluated && currentQ.descriptiveCriteria && evalResult && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-4 bg-[#FAFAFA] border-2 border-[#E5E5E5] p-4 rounded-2xl text-[#4B4B4B]"
                  >
                    {/* Automated Rating Banner */}
                    <div className="flex items-center justify-between border-b-2 border-[#E5E5E5] pb-3">
                      <div>
                        <span className="text-[11px] font-black text-[#777] uppercase tracking-wider">
                          Keyword Match Rating
                        </span>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span
                            className={`text-sm font-black px-3 py-0.5 rounded-xl border-2 ${
                              evalResult.rating === 'Correct'
                                ? 'bg-[#D7FFB8] text-[#2B7200] border-[#58CC02]'
                                : evalResult.rating === 'Partially Correct'
                                ? 'bg-[#FFF8D6] text-[#FF9600] border-[#FFD900]'
                                : 'bg-[#FFDADC] text-[#EA2B2B] border-[#FF4B4B]'
                            }`}
                          >
                            {evalResult.rating} ({evalResult.score}%)
                          </span>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="text-[11px] text-[#777] font-bold">Match Score</span>
                        <div className="text-xs font-black text-[#58CC02]">
                          {evalResult.matchedKeywords.length}/{currentQ.descriptiveCriteria.mandatoryKeywords.length} Key Provisions
                        </div>
                      </div>
                    </div>

                    {/* Feedback Text */}
                    <p className="text-xs text-[#4B4B4B] font-medium leading-relaxed">
                      {evalResult.feedbackText}
                    </p>

                    {/* Key Keywords Chips */}
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-[11px] text-[#777] font-bold mr-1">Matched:</span>
                      {evalResult.matchedKeywords.map((kw, i) => (
                        <span
                          key={i}
                          className="bg-[#D7FFB8] text-[#2B7200] border-2 border-[#58CC02] text-[10px] font-black px-2.5 py-0.5 rounded-xl flex items-center gap-1"
                        >
                          <Check className="w-3 h-3" /> {kw}
                        </span>
                      ))}
                      {evalResult.missingKeywords.map((kw, i) => (
                        <span
                          key={i}
                          className="bg-[#FFDADC] text-[#EA2B2B] border-2 border-[#FF4B4B] text-[10px] font-black px-2.5 py-0.5 rounded-xl flex items-center gap-1 line-through"
                        >
                          <XCircle className="w-3 h-3" /> {kw}
                        </span>
                      ))}
                    </div>

                    {/* Suggested Model Solution */}
                    <div className="bg-white border-2 border-[#E5E5E5] p-3.5 rounded-xl text-xs space-y-2">
                      <div className="font-black text-[#58CC02] flex items-center justify-between">
                        <span>Official Model Answer & Provision Reference</span>
                        <span className="text-[10px] font-mono text-[#777]">
                          {currentQ.descriptiveCriteria.provisionReference}
                        </span>
                      </div>
                      <div className="text-[#4B4B4B] whitespace-pre-line font-mono text-[11px] leading-relaxed font-medium">
                        {currentQ.descriptiveCriteria.modelAnswer}
                      </div>
                    </div>

                    {/* Self Evaluation Override Panel */}
                    <div className="bg-white border-2 border-[#FFD900] p-3.5 rounded-xl shadow-[0_3px_0_0_#D4B500]">
                      <div className="text-xs font-black text-[#FF9600] flex items-center gap-1.5 mb-2">
                        <AlertCircle className="w-4 h-4" /> Self-Evaluate & Override Result:
                      </div>
                      <p className="text-[11px] text-[#777] font-medium mb-2.5">
                        Compare your response against the official model solution. You have the ultimate power to mark your answer:
                      </p>
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          onClick={() => handleApplySelfOverride('correct')}
                          className={`flex-1 text-xs font-black py-2.5 px-3 rounded-xl transition border-2 cursor-pointer ${
                            selfOverride === 'correct'
                              ? 'bg-[#58CC02] text-white border-[#58CC02] shadow-[0_3px_0_0_#46A302]'
                              : 'bg-white text-[#58CC02] border-[#E5E5E5] hover:bg-[#FAFAFA]'
                          }`}
                        >
                          ✓ Mark Correct (+15 XP)
                        </button>
                        <button
                          onClick={() => handleApplySelfOverride('partial')}
                          className={`flex-1 text-xs font-black py-2.5 px-3 rounded-xl transition border-2 cursor-pointer ${
                            selfOverride === 'partial'
                              ? 'bg-[#FF9600] text-white border-[#FF9600] shadow-[0_3px_0_0_#D47A00]'
                              : 'bg-white text-[#FF9600] border-[#E5E5E5] hover:bg-[#FAFAFA]'
                          }`}
                        >
                          ⚡ Partial (+8 XP)
                        </button>
                        <button
                          onClick={() => handleApplySelfOverride('wrong')}
                          className={`flex-1 text-xs font-black py-2.5 px-3 rounded-xl transition border-2 cursor-pointer ${
                            selfOverride === 'wrong'
                              ? 'bg-[#FF4B4B] text-white border-[#FF4B4B] shadow-[0_3px_0_0_#D32F2F]'
                              : 'bg-white text-[#FF4B4B] border-[#E5E5E5] hover:bg-[#FAFAFA]'
                          }`}
                        >
                          ✕ Mark Incorrect
                        </button>
                      </div>
                    </div>
                  </motion.div>
                )}
              </div>
            )}

            {/* Solution Explanation & Memory Mnemonic */}
            {isEvaluated && currentQ.type === 'mcq' && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-[#FAFAFA] border-2 border-[#E5E5E5] p-4 rounded-2xl space-y-2 text-xs text-[#4B4B4B]"
              >
                <div className="font-black text-[#58CC02] flex items-center gap-1.5">
                  <BookOpen className="w-4 h-4" /> Conceptual Explanation
                </div>
                <p className="text-[#4B4B4B] font-medium leading-relaxed">
                  {currentQ.solutionExplanation}
                </p>
                {currentQ.mnemonic && (
                  <div className="mt-2 bg-[#FFF8D6] border-2 border-[#FFD900] p-3 rounded-xl text-[#FF9600] font-black flex items-center gap-2">
                    <Sparkles className="w-4 h-4 shrink-0 text-[#FF9600]" />
                    <span>Memory Mnemonic: {currentQ.mnemonic}</span>
                  </div>
                )}
              </motion.div>
            )}
          </div>
        ) : (
          /* Quiz Completion Celebration Screen */
          <div className="p-8 text-center space-y-6 my-auto text-[#4B4B4B]">
            <div className="w-20 h-20 rounded-3xl bg-[#58CC02] shadow-[0_6px_0_0_#46A302] mx-auto flex items-center justify-center text-white">
              <Award className="w-10 h-10 stroke-[2.5]" />
            </div>

            <div>
              <h2 className="text-2xl font-black text-[#4B4B4B]">Lesson Completed!</h2>
              <p className="text-xs text-[#777] font-bold mt-1">
                Great job reinforcing your CA Inter concepts!
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4 max-w-sm mx-auto">
              <div className="bg-[#FAFAFA] border-2 border-[#E5E5E5] p-4 rounded-2xl text-center">
                <div className="text-2xl font-black text-[#FF9600] flex items-center justify-center gap-1">
                  <Zap className="w-5 h-5 fill-[#FF9600]" /> +{xpEarned}
                </div>
                <div className="text-[11px] text-[#777] uppercase font-black tracking-wider mt-1">
                  XP Earned
                </div>
              </div>

              <div className="bg-[#FAFAFA] border-2 border-[#E5E5E5] p-4 rounded-2xl text-center">
                <div className="text-2xl font-black text-[#58CC02]">
                  {Math.round((correctCount / questions.length) * 100)}%
                </div>
                <div className="text-[11px] text-[#777] uppercase font-black tracking-wider mt-1">
                  Accuracy Rate
                </div>
              </div>
            </div>

            <button
              onClick={handleCompleteAndClose}
              className="bg-[#58CC02] hover:brightness-110 text-white font-black py-3.5 px-8 rounded-2xl shadow-[0_4px_0_0_#46A302] active:translate-y-1 active:shadow-none transition-all text-sm inline-flex items-center gap-2 cursor-pointer uppercase tracking-wider"
            >
              <span>Continue Learning</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Footer Action Bar */}
        {!isQuizFinished && (
          <div className="p-4 border-t-2 border-[#E5E5E5] bg-[#FAFAFA] flex items-center justify-end gap-3">
            {!isEvaluated ? (
              <button
                disabled={
                  (currentQ.type === 'mcq' && !selectedMcqOpt) ||
                  (currentQ.type === 'descriptive' && !userDescriptiveText.trim())
                }
                onClick={handleEvaluateAnswer}
                className="bg-[#58CC02] hover:brightness-110 text-white font-black py-3 px-6 rounded-2xl shadow-[0_4px_0_0_#46A302] active:translate-y-1 active:shadow-none transition-all disabled:opacity-40 disabled:pointer-events-none text-xs sm:text-sm flex items-center gap-2 cursor-pointer uppercase tracking-wider"
              >
                <span>Check & Evaluate Answer</span>
                <Check className="w-4 h-4 stroke-[3]" />
              </button>
            ) : (
              <button
                onClick={handleNextQuestion}
                className="bg-[#1CB0F6] hover:brightness-110 text-white font-black py-3 px-6 rounded-2xl shadow-[0_4px_0_0_#0096D6] active:translate-y-1 active:shadow-none transition-all text-xs sm:text-sm flex items-center gap-2 cursor-pointer uppercase tracking-wider"
              >
                <span>Next Question</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
