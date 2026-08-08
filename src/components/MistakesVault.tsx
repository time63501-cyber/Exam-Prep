import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  Brain,
  RotateCw,
  Sparkles,
  CheckCircle2,
  BookOpen,
  Flame,
  Award,
  Play,
  Trash2,
  Check,
} from 'lucide-react';
import { Question } from '../types';
import { sounds } from '../utils/sound';

interface MistakesVaultProps {
  mistakeQuestions: Question[];
  onRemoveMistake: (questionId: string) => void;
  onStartReTestQuiz: (questions: Question[]) => void;
}

export const MistakesVault: React.FC<MistakesVaultProps> = ({
  mistakeQuestions,
  onRemoveMistake,
  onStartReTestQuiz,
}) => {
  const [flippedCards, setFlippedCards] = useState<Record<string, boolean>>({});

  const toggleFlip = (id: string) => {
    sounds.playClick();
    setFlippedCards((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="w-full max-w-5xl mx-auto py-6 px-4 space-y-6">
      {/* Header Banner */}
      <div className="bg-white border-4 border-[#E5E5E5] p-6 rounded-3xl shadow-[0_4px_0_0_#E5E5E5] flex flex-col md:flex-row md:items-center justify-between gap-4 text-[#4B4B4B]">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="p-1.5 rounded-xl bg-[#FFE5E5] border-2 border-[#FFC9C9] text-[#FF4B4B]">
              <Brain className="w-5 h-5" />
            </span>
            <span className="text-xs font-black text-[#FF4B4B] uppercase tracking-widest">
              Spaced Repetition & Flashcard Memory Engine
            </span>
          </div>
          <h2 className="text-2xl font-black text-[#4B4B4B]">Mistakes Vault ({mistakeQuestions.length})</h2>
          <p className="text-xs font-medium text-[#777] mt-1 max-w-xl leading-relaxed">
            Every question you get wrong or mark for revision lands here. Flip flashcards to study key statutory provisions, memory mnemonics, and re-test yourself until master level!
          </p>
        </div>

        {mistakeQuestions.length > 0 && (
          <button
            onClick={() => {
              sounds.playClick();
              onStartReTestQuiz(mistakeQuestions);
            }}
            className="bg-[#FF4B4B] hover:brightness-110 text-white font-black py-3 px-5 rounded-xl shadow-[0_4px_0_0_#D32F2F] active:translate-y-1 active:shadow-none transition-all text-xs sm:text-sm flex items-center justify-center gap-2 shrink-0 cursor-pointer uppercase tracking-wider"
          >
            <Play className="w-4 h-4 fill-white" />
            <span>Practice All Mistakes Drill</span>
          </button>
        )}
      </div>

      {/* Flashcards Grid */}
      {mistakeQuestions.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {mistakeQuestions.map((q) => {
            const isFlipped = flippedCards[q.id] || false;

            return (
              <div key={q.id} className="perspective-1000 min-h-[320px]">
                <motion.div
                  animate={{ rotateY: isFlipped ? 180 : 0 }}
                  transition={{ duration: 0.5 }}
                  style={{ transformStyle: 'preserve-3d' }}
                  className="w-full h-full relative"
                >
                  {/* FRONT SIDE */}
                  <div
                    className={`w-full h-full bg-white border-4 border-[#E5E5E5] p-5 rounded-3xl shadow-[0_4px_0_0_#E5E5E5] flex flex-col justify-between text-[#4B4B4B] ${
                      isFlipped ? 'pointer-events-none opacity-0' : 'opacity-100'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <span className="bg-[#FFE5E5] text-[#FF4B4B] border-2 border-[#FFC9C9] text-[10px] font-black uppercase tracking-widest px-2.5 py-0.5 rounded-xl">
                          {q.subjectName}
                        </span>
                        <span className="text-[11px] font-bold text-[#777]">
                          {q.chapterName}
                        </span>
                      </div>

                      <h4 className="text-base font-black text-[#4B4B4B] mb-2 leading-snug">
                        {q.title}
                      </h4>
                      <p className="text-xs text-[#777] font-medium line-clamp-4 leading-relaxed">
                        {q.questionText}
                      </p>
                    </div>

                    <div className="pt-4 border-t-2 border-[#E5E5E5] flex items-center justify-between gap-2">
                      <button
                        onClick={() => toggleFlip(q.id)}
                        className="bg-white border-2 border-[#E5E5E5] shadow-[0_3px_0_0_#E5E5E5] hover:bg-[#F7F7F7] text-[#1CB0F6] font-black px-3.5 py-2 rounded-xl text-xs flex items-center gap-1.5 active:translate-y-0.5 transition uppercase tracking-wider cursor-pointer"
                      >
                        <RotateCw className="w-3.5 h-3.5" />
                        <span>Flip Concept Flashcard</span>
                      </button>

                      <button
                        onClick={() => {
                          sounds.playClick();
                          onRemoveMistake(q.id);
                        }}
                        className="p-2 text-[#AFAFAF] hover:text-[#58CC02] hover:bg-[#E5F6FF] rounded-xl transition cursor-pointer"
                        title="Mark as Mastered (Remove from Mistakes)"
                      >
                        <Check className="w-5 h-5 stroke-[3]" />
                      </button>
                    </div>
                  </div>

                  {/* BACK SIDE (Flashcard Breakdown) */}
                  <div
                    className={`w-full h-full bg-[#FAFAFA] border-4 border-[#1CB0F6] p-5 rounded-3xl shadow-[0_4px_0_0_#1CB0F6] flex flex-col justify-between text-[#4B4B4B] absolute inset-0 [transform:rotateY(180deg)] [backface-visibility:hidden] ${
                      !isFlipped ? 'pointer-events-none opacity-0' : 'opacity-100'
                    }`}
                  >
                    <div className="space-y-2.5 overflow-y-auto">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-black text-[#1CB0F6] uppercase tracking-widest flex items-center gap-1">
                          <BookOpen className="w-3.5 h-3.5" /> Core Statutory Provision
                        </span>
                        <button
                          onClick={() => toggleFlip(q.id)}
                          className="text-xs font-black text-[#AFAFAF] hover:text-[#4B4B4B] cursor-pointer"
                        >
                          ✕ Back
                        </button>
                      </div>

                      <div className="text-xs text-[#4B4B4B] font-medium leading-relaxed bg-white p-3 rounded-2xl border-2 border-[#E5E5E5]">
                        {q.descriptiveCriteria
                          ? q.descriptiveCriteria.modelAnswer
                          : q.solutionExplanation}
                      </div>

                      {q.mnemonic && (
                        <div className="bg-[#FFF9DB] border-2 border-[#FFE066] p-2.5 rounded-xl text-[#D4B500] font-black text-xs flex items-center gap-1.5">
                          <Sparkles className="w-3.5 h-3.5 shrink-0 text-[#FFD900]" />
                          <span>Mnemonic: {q.mnemonic}</span>
                        </div>
                      )}
                    </div>

                    <div className="pt-3 border-t-2 border-[#E5E5E5] flex items-center justify-between gap-2">
                      <button
                        onClick={() => {
                          sounds.playClick();
                          onStartReTestQuiz([q]);
                        }}
                        className="flex-1 bg-[#58CC02] hover:brightness-110 text-white font-black py-2.5 px-3 rounded-xl text-xs flex items-center justify-center gap-1.5 shadow-[0_3px_0_0_#46A302] active:translate-y-0.5 transition uppercase tracking-wider cursor-pointer"
                      >
                        <Play className="w-3.5 h-3.5 fill-white" />
                        <span>Re-Test This Question</span>
                      </button>

                      <button
                        onClick={() => {
                          sounds.playClick();
                          onRemoveMistake(q.id);
                        }}
                        className="bg-white border-2 border-[#E5E5E5] shadow-[0_3px_0_0_#E5E5E5] hover:bg-[#F7F7F7] text-[#58CC02] font-black px-3 py-2 rounded-xl text-xs active:translate-y-0.5 transition uppercase tracking-wider cursor-pointer"
                      >
                        Mark Mastered
                      </button>
                    </div>
                  </div>
                </motion.div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-white border-4 border-[#E5E5E5] rounded-3xl p-12 text-center text-[#4B4B4B] max-w-md mx-auto space-y-3 shadow-[0_4px_0_0_#E5E5E5]">
          <div className="w-16 h-16 rounded-2xl bg-[#E5F6FF] border-2 border-[#1CB0F6] text-[#1CB0F6] mx-auto flex items-center justify-center">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-black text-[#4B4B4B]">Your Mistakes Vault is Clear!</h3>
          <p className="text-xs text-[#777] font-medium">
            You currently have zero pending mistake questions. Keep taking quizzes in the Quiz Arena to challenge your knowledge!
          </p>
        </div>
      )}
    </div>
  );
};
