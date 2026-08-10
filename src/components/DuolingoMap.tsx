import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Check, Lock, Play, Star, BookOpen, Sparkles, Award } from 'lucide-react';
import { Chapter, Subject, Question } from '../types';
import { sounds } from '../utils/sound';
import { isSubjectMatch } from '../utils/questionResolver';

interface DuolingoMapProps {
  subject: Subject;
  questions: Question[];
  completedQuestionIds: string[];
  onStartQuiz: (options: { subjectId: string; chapterId?: string; conceptId?: string }) => void;
}

export const DuolingoMap: React.FC<DuolingoMapProps> = ({
  subject,
  questions,
  completedQuestionIds,
  onStartQuiz,
}) => {
  const [selectedChapter, setSelectedChapter] = useState<Chapter | null>(null);

  // Filter subject questions using robust subject matching
  const subjectQuestions = questions.filter((q) => isSubjectMatch(q.subjectId, subject.id));

  return (
    <div className="w-full max-w-2xl mx-auto py-6 px-4">
      {/* Unit Banner */}
      <div className="mb-8 p-6 rounded-3xl bg-white border-4 border-[#E5E5E5] shadow-[0_4px_0_0_#E5E5E5] relative overflow-hidden">
        <div className="absolute right-3 top-3 opacity-10 text-8xl font-black text-[#4B4B4B] select-none pointer-events-none">
          {subject.code}
        </div>
        
        <div className="flex items-center gap-3 mb-2">
          <span className="px-3 py-1 rounded-xl text-[11px] font-black uppercase tracking-widest bg-[#E5F6FF] text-[#1CB0F6] border-2 border-[#1CB0F6]">
            {subject.code}
          </span>
          <span className="text-xs text-[#777] font-bold uppercase tracking-wider">
            {subject.chapters.length} Units • CA Inter Sept 2026
          </span>
        </div>

        <h2 className="text-2xl font-black text-[#4B4B4B] tracking-tight">
          {subject.name}
        </h2>
        <p className="text-xs font-medium text-[#777] mt-1 max-w-md leading-relaxed">
          {subject.description}
        </p>

        {/* Overall Subject Progress Bar */}
        <div className="mt-5 pt-4 border-t-2 border-[#E5E5E5] flex items-center gap-3">
          <div className="flex-1 bg-[#E5E5E5] h-3.5 rounded-full overflow-hidden">
            <div
              className="bg-[#58CC02] h-full rounded-full transition-all duration-500 shadow-[inset_0_-3px_0_0_#46A302]"
              style={{
                width: `${Math.min(
                  100,
                  Math.round(
                    (subjectQuestions.filter((q) => completedQuestionIds.includes(q.id)).length /
                      (subjectQuestions.length || 1)) *
                      100
                  )
                )}%`,
              }}
            />
          </div>
          <span className="text-xs font-black text-[#58CC02] uppercase tracking-wider">
            {subjectQuestions.filter((q) => completedQuestionIds.includes(q.id)).length} /{' '}
            {subjectQuestions.length || '10+'} Mastery
          </span>
        </div>
      </div>

      {/* Path Tree Map */}
      <div className="relative flex flex-col items-center gap-8 py-4">
        {subject.chapters.map((chapter, idx) => {
          const chapterQuestions = subjectQuestions.filter((q) => {
            if (q.chapterId === chapter.id) return true;
            if (chapter.concepts.some((c) => c.questionIds?.includes(q.id) || c.id === q.conceptId)) return true;
            return false;
          });
          const totalCount = chapterQuestions.length > 0 ? chapterQuestions.length : chapter.concepts.length * 2;
          const chapterDoneCount = chapterQuestions.filter((q) =>
            completedQuestionIds.includes(q.id)
          ).length;
          
          const isCompleted = totalCount > 0 && chapterDoneCount === totalCount;
          const isUnlocked = idx === 0 || chapterDoneCount > 0 || true; // unlocked for exploration

          // Offset nodes in a Duolingo S-curve path
          const offsetClasses = [
            'translate-x-0',
            '-translate-x-12 sm:-translate-x-16',
            'translate-x-0',
            'translate-x-12 sm:translate-x-16',
          ];
          const currentOffset = offsetClasses[idx % offsetClasses.length];

          return (
            <div key={chapter.id} className="relative flex flex-col items-center">
              {/* Connector line */}
              {idx > 0 && (
                <div className="w-2 h-10 bg-[#E5E5E5] rounded-full mb-2 -mt-4 border-dashed border-l-2 border-[#CCC]" />
              )}

              {/* Node Button */}
              <motion.div
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.94 }}
                className={`relative ${currentOffset}`}
              >
                <button
                  onClick={() => {
                    sounds.playClick();
                    setSelectedChapter(chapter);
                  }}
                  className={`w-20 h-20 sm:w-22 sm:h-22 rounded-3xl flex flex-col items-center justify-center font-black transition-all relative cursor-pointer ${
                    isCompleted
                      ? 'bg-[#FFD900] border-4 border-[#D4B500] shadow-[0_6px_0_0_#D4B500] text-white'
                      : isUnlocked
                      ? 'bg-[#58CC02] border-4 border-[#46A302] shadow-[0_6px_0_0_#46A302] text-white animate-bounce'
                      : 'bg-[#E5E5E5] border-4 border-[#D4D4D4] shadow-[0_6px_0_0_#CCC] text-[#999]'
                  }`}
                >
                  {isCompleted ? (
                    <Check className="w-8 h-8 text-white stroke-[3]" />
                  ) : isUnlocked ? (
                    <Star className="w-8 h-8 fill-white text-white" />
                  ) : (
                    <Lock className="w-7 h-7 text-[#999]" />
                  )}

                  <span className="text-[10px] uppercase font-black tracking-widest mt-0.5 text-white">
                    U-{chapter.unitNumber}
                  </span>
                </button>

                {/* Pulsing halo for current active node */}
                {isUnlocked && !isCompleted && (
                  <div className="absolute -inset-2 bg-[#58CC02]/20 rounded-3xl blur-md -z-10 animate-ping opacity-75" />
                )}
              </motion.div>

              {/* Chapter Label Box */}
              <div className={`mt-2 text-center max-w-[220px] ${currentOffset}`}>
                <div className="text-xs font-black text-[#4B4B4B] line-clamp-2">
                  {chapter.name}
                </div>
                <div className="text-[11px] text-[#777] font-bold">
                  {chapterDoneCount}/{totalCount} Completed
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Chapter Details Modal / Popup */}
      {selectedChapter && (
        <div className="fixed inset-0 z-50 bg-[#4B4B4B]/60 backdrop-blur-sm flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="bg-white border-4 border-[#E5E5E5] rounded-3xl p-6 max-w-md w-full shadow-2xl relative text-[#4B4B4B]"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <span className="w-8 h-8 rounded-xl bg-[#E5F6FF] border-2 border-[#1CB0F6] text-[#1CB0F6] flex items-center justify-center font-black text-xs">
                  U{selectedChapter.unitNumber}
                </span>
                <span className="text-xs font-black text-[#AFAFAF] uppercase tracking-widest">
                  Unit Breakdown
                </span>
              </div>
              <button
                onClick={() => setSelectedChapter(null)}
                className="text-[#AFAFAF] hover:text-[#4B4B4B] text-base font-black px-2 py-1 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <h3 className="text-xl font-black text-[#4B4B4B] mb-2">
              {selectedChapter.name}
            </h3>

            <div className="space-y-2 mb-6">
              <div className="text-xs font-black text-[#1CB0F6] uppercase tracking-wider mb-1 flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" /> Key Concepts in this Unit:
              </div>
              {selectedChapter.concepts.map((concept) => (
                <div
                  key={concept.id}
                  className="bg-[#FAFAFA] border-2 border-[#E5E5E5] p-3 rounded-2xl text-xs"
                >
                  <div className="font-black text-[#4B4B4B]">{concept.name}</div>
                  <div className="text-[11px] text-[#777] font-medium mt-0.5">{concept.description}</div>
                </div>
              ))}
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                onClick={() => {
                  sounds.playClick();
                  onStartQuiz({
                    subjectId: subject.id,
                    chapterId: selectedChapter.id,
                  });
                  setSelectedChapter(null);
                }}
                className="flex-1 bg-[#58CC02] hover:brightness-110 text-white font-black py-3.5 px-4 rounded-xl shadow-[0_4px_0_0_#46A302] active:translate-y-1 active:shadow-none transition-all flex items-center justify-center gap-2 uppercase tracking-wider text-xs sm:text-sm cursor-pointer"
              >
                <Play className="w-4 h-4 fill-white" />
                <span>Start Unit Quiz</span>
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};
