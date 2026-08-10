import React, { useState } from 'react';
import {
  Play,
  BookOpen,
  Filter,
  Sparkles,
  Layers,
  FileCode2,
  Check,
  HelpCircle,
} from 'lucide-react';
import { Subject, Question } from '../types';
import { sounds } from '../utils/sound';
import { isSubjectMatch, getQuestionsForUnit } from '../utils/questionResolver';

interface CustomQuizBuilderProps {
  subjects: Subject[];
  questions: Question[];
  onStartQuiz: (questions: Question[]) => void;
}

export const CustomQuizBuilder: React.FC<CustomQuizBuilderProps> = ({
  subjects,
  questions,
  onStartQuiz,
}) => {
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [questionLimit, setQuestionLimit] = useState<number>(5);

  const filteredQuestions = questions.filter((q) => {
    if (selectedSubjectId !== 'all' && !isSubjectMatch(q.subjectId, selectedSubjectId)) return false;
    if (selectedCategory !== 'all' && q.category !== selectedCategory) return false;
    if (selectedType !== 'all' && q.type !== selectedType) return false;
    return true;
  });

  const handleLaunch = () => {
    let pool = [...filteredQuestions];
    if (selectedSubjectId !== 'all') {
      const targetSubj = subjects.find(
        (s) => isSubjectMatch(s.id, selectedSubjectId) || isSubjectMatch(selectedSubjectId, s.id)
      );
      if (targetSubj) {
        targetSubj.chapters.forEach((ch) => {
          const chQuestions = getQuestionsForUnit(questions, selectedSubjectId, ch.id, targetSubj);
          chQuestions.forEach((q) => {
            if (!pool.some((p) => p.id === q.id || p.questionText === q.questionText)) {
              if (selectedCategory === 'all' || q.category === selectedCategory) {
                if (selectedType === 'all' || q.type === selectedType) {
                  pool.push(q);
                }
              }
            }
          });
        });
      }
    }

    if (pool.length === 0) return;
    sounds.playClick();
    // Shuffle and pick up to questionLimit
    const shuffled = [...pool].sort(() => 0.5 - Math.random());
    onStartQuiz(shuffled.slice(0, questionLimit));
  };

  return (
    <div className="w-full max-w-5xl mx-auto py-6 px-4 space-y-6">
      {/* Header Banner */}
      <div className="bg-white border-4 border-[#E5E5E5] p-6 rounded-3xl shadow-[0_4px_0_0_#E5E5E5] text-[#4B4B4B]">
        <div className="flex items-center gap-2 mb-1">
          <span className="p-1.5 rounded-xl bg-[#E5F6FF] border-2 border-[#1CB0F6] text-[#1CB0F6]">
            <Filter className="w-5 h-5" />
          </span>
          <span className="text-xs font-black text-[#1CB0F6] uppercase tracking-widest">
            Flexible Custom Quiz Arena
          </span>
        </div>
        <h2 className="text-2xl font-black text-[#4B4B4B]">Customize Practice Session</h2>
        <p className="text-xs font-medium text-[#777] mt-1 max-w-xl">
          Filter by Subject, Chapter, Past Year Paper (PYQs), Question Bank, or Descriptive Reasoning case studies.
        </p>
      </div>

      {/* Filter Controls */}
      <div className="bg-white border-4 border-[#E5E5E5] p-6 rounded-3xl text-[#4B4B4B] space-y-5 shadow-[0_4px_0_0_#E5E5E5]">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 text-xs">
          {/* Subject Filter */}
          <div>
            <label className="block text-[#4B4B4B] font-black uppercase tracking-wider mb-1.5">Subject Filter</label>
            <select
              value={selectedSubjectId}
              onChange={(e) => setSelectedSubjectId(e.target.value)}
              className="w-full bg-[#FAFAFA] border-2 border-[#E5E5E5] rounded-xl p-2.5 text-[#4B4B4B] font-bold focus:outline-none focus:border-[#1CB0F6]"
            >
              <option value="all">All Subjects (Mix)</option>
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          {/* Category / Source Filter */}
          <div>
            <label className="block text-[#4B4B4B] font-black uppercase tracking-wider mb-1.5">Question Source</label>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full bg-[#FAFAFA] border-2 border-[#E5E5E5] rounded-xl p-2.5 text-[#4B4B4B] font-bold focus:outline-none focus:border-[#1CB0F6]"
            >
              <option value="all">All Sources</option>
              <option value="pyq">Past Year Papers (PYQs)</option>
              <option value="question_bank">Question Bank</option>
              <option value="descriptive_reasoning">Descriptive Practical Reasoning</option>
              <option value="conceptual_mcq">Conceptual MCQs</option>
            </select>
          </div>

          {/* Question Type */}
          <div>
            <label className="block text-[#4B4B4B] font-black uppercase tracking-wider mb-1.5">Question Type</label>
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="w-full bg-[#FAFAFA] border-2 border-[#E5E5E5] rounded-xl p-2.5 text-[#4B4B4B] font-bold focus:outline-none focus:border-[#1CB0F6]"
            >
              <option value="all">All Formats (MCQ + Descriptive)</option>
              <option value="mcq">MCQs Only</option>
              <option value="descriptive">Descriptive Reasoning Only</option>
            </select>
          </div>

          {/* Question Limit */}
          <div>
            <label className="block text-[#4B4B4B] font-black uppercase tracking-wider mb-1.5">Questions Count</label>
            <select
              value={questionLimit}
              onChange={(e) => setQuestionLimit(Number(e.target.value))}
              className="w-full bg-[#FAFAFA] border-2 border-[#E5E5E5] rounded-xl p-2.5 text-[#4B4B4B] font-bold focus:outline-none focus:border-[#1CB0F6]"
            >
              <option value={3}>3 Questions (Quick Drill)</option>
              <option value={5}>5 Questions (Standard)</option>
              <option value={10}>10 Questions (Deep Session)</option>
            </select>
          </div>
        </div>

        {/* Start Button */}
        <div className="pt-3 border-t-2 border-[#E5E5E5] flex items-center justify-between gap-4">
          <div className="text-xs font-black text-[#58CC02] uppercase tracking-wider">
            {filteredQuestions.length} Questions Match Criteria
          </div>

          <button
            disabled={filteredQuestions.length === 0}
            onClick={handleLaunch}
            className="bg-[#58CC02] hover:brightness-110 text-white font-black py-3.5 px-8 rounded-xl shadow-[0_4px_0_0_#46A302] active:translate-y-1 active:shadow-none transition-all disabled:opacity-40 text-xs sm:text-sm flex items-center gap-2 cursor-pointer uppercase tracking-wider"
          >
            <Play className="w-4 h-4 fill-white" />
            <span>Launch Quiz Arena</span>
          </button>
        </div>
      </div>
    </div>
  );
};
