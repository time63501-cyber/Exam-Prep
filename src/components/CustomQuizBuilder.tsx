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
  const [selectedChapterId, setSelectedChapterId] = useState<string>('all');
  const [selectedConceptId, setSelectedConceptId] = useState<string>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [questionLimit, setQuestionLimit] = useState<number>(5);

  // Available chapters based on selected subject
  const availableChapters = React.useMemo(() => {
    if (selectedSubjectId === 'all') {
      const allChs: Array<{ id: string; name: string; subjectName: string; unitNumber: number }> = [];
      subjects.forEach((subj) => {
        subj.chapters.forEach((ch) => {
          allChs.push({
            id: ch.id,
            name: ch.name,
            subjectName: subj.name,
            unitNumber: ch.unitNumber,
          });
        });
      });
      return allChs;
    } else {
      const targetSubj = subjects.find(
        (s) => isSubjectMatch(s.id, selectedSubjectId) || isSubjectMatch(selectedSubjectId, s.id)
      );
      if (!targetSubj) return [];
      return targetSubj.chapters.map((ch) => ({
        id: ch.id,
        name: ch.name,
        subjectName: targetSubj.name,
        unitNumber: ch.unitNumber,
      }));
    }
  }, [subjects, selectedSubjectId]);

  // Available topics/concepts based on selected subject & chapter
  const availableConcepts = React.useMemo(() => {
    const conceptMap = new Map<string, { id: string; name: string; chapterName?: string }>();

    subjects.forEach((subj) => {
      if (selectedSubjectId !== 'all' && !isSubjectMatch(subj.id, selectedSubjectId)) return;

      subj.chapters.forEach((ch) => {
        if (selectedChapterId !== 'all' && ch.id !== selectedChapterId) return;

        ch.concepts.forEach((concept) => {
          if (!conceptMap.has(concept.id)) {
            conceptMap.set(concept.id, {
              id: concept.id,
              name: concept.name,
              chapterName: ch.name,
            });
          }
        });
      });
    });

    questions.forEach((q) => {
      if (selectedSubjectId !== 'all' && !isSubjectMatch(q.subjectId, selectedSubjectId)) return;
      if (selectedChapterId !== 'all' && q.chapterId !== selectedChapterId) return;
      if (q.conceptId && q.conceptName && !conceptMap.has(q.conceptId)) {
        conceptMap.set(q.conceptId, {
          id: q.conceptId,
          name: q.conceptName,
          chapterName: q.chapterName,
        });
      }
    });

    return Array.from(conceptMap.values());
  }, [subjects, questions, selectedSubjectId, selectedChapterId]);

  // Filtered pool calculation
  const filteredQuestions = React.useMemo(() => {
    let pool: Question[] = [];

    if (selectedSubjectId === 'all') {
      pool = [...questions];
      subjects.forEach((subj) => {
        subj.chapters.forEach((ch) => {
          if (selectedChapterId !== 'all' && ch.id !== selectedChapterId) return;
          const unitQs = getQuestionsForUnit(questions, subj.id, ch.id, subj);
          unitQs.forEach((q) => {
            if (!pool.some((p) => p.id === q.id || p.questionText === q.questionText)) {
              pool.push(q);
            }
          });
        });
      });
    } else {
      const targetSubj = subjects.find(
        (s) => isSubjectMatch(s.id, selectedSubjectId) || isSubjectMatch(selectedSubjectId, s.id)
      ) || subjects[0];

      if (selectedChapterId !== 'all') {
        pool = getQuestionsForUnit(questions, selectedSubjectId, selectedChapterId, targetSubj);
      } else {
        targetSubj.chapters.forEach((ch) => {
          const unitQs = getQuestionsForUnit(questions, selectedSubjectId, ch.id, targetSubj);
          unitQs.forEach((q) => {
            if (!pool.some((p) => p.id === q.id || p.questionText === q.questionText)) {
              pool.push(q);
            }
          });
        });
      }
    }

    return pool.filter((q) => {
      if (selectedSubjectId !== 'all' && !isSubjectMatch(q.subjectId, selectedSubjectId)) {
        return false;
      }
      if (selectedChapterId !== 'all') {
        const isChMatch =
          q.chapterId === selectedChapterId ||
          q.chapterName.toLowerCase().trim() === selectedChapterId.toLowerCase().trim();
        if (!isChMatch) return false;
      }
      if (selectedConceptId !== 'all') {
        const isConceptMatch =
          q.conceptId === selectedConceptId ||
          q.conceptName?.toLowerCase().trim() === selectedConceptId.toLowerCase().trim();
        if (!isConceptMatch) return false;
      }
      if (selectedCategory !== 'all' && q.category !== selectedCategory) {
        return false;
      }
      if (selectedType !== 'all' && q.type !== selectedType) {
        return false;
      }
      return true;
    });
  }, [
    questions,
    subjects,
    selectedSubjectId,
    selectedChapterId,
    selectedConceptId,
    selectedCategory,
    selectedType,
  ]);

  const hasActiveFilters =
    selectedSubjectId !== 'all' ||
    selectedChapterId !== 'all' ||
    selectedConceptId !== 'all' ||
    selectedCategory !== 'all' ||
    selectedType !== 'all';

  const resetFilters = () => {
    sounds.playClick();
    setSelectedSubjectId('all');
    setSelectedChapterId('all');
    setSelectedConceptId('all');
    setSelectedCategory('all');
    setSelectedType('all');
  };

  const handleLaunch = () => {
    if (filteredQuestions.length === 0) return;
    sounds.playClick();
    const shuffled = [...filteredQuestions].sort(() => 0.5 - Math.random());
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
          Granularly filter questions by Subject, Chapter / Module, Topic / Concept, Past Papers, or Question Types.
        </p>
      </div>

      {/* Filter Controls */}
      <div className="bg-white border-4 border-[#E5E5E5] p-6 rounded-3xl text-[#4B4B4B] space-y-5 shadow-[0_4px_0_0_#E5E5E5]">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          {/* 1. Subject Filter */}
          <div>
            <label className="block text-[#4B4B4B] font-black uppercase tracking-wider mb-1.5">
              Subject Filter
            </label>
            <select
              value={selectedSubjectId}
              onChange={(e) => {
                setSelectedSubjectId(e.target.value);
                setSelectedChapterId('all');
                setSelectedConceptId('all');
              }}
              className="w-full bg-[#FAFAFA] border-2 border-[#E5E5E5] rounded-xl p-2.5 text-[#4B4B4B] font-bold focus:outline-none focus:border-[#1CB0F6] cursor-pointer"
            >
              <option value="all">All Subjects (Mix)</option>
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          {/* 2. Chapter / Module Filter */}
          <div>
            <label className="block text-[#4B4B4B] font-black uppercase tracking-wider mb-1.5 flex items-center justify-between">
              <span>Chapter / Module</span>
              {selectedSubjectId !== 'all' && (
                <span className="text-[10px] text-[#1CB0F6]">
                  {availableChapters.length} Chapters
                </span>
              )}
            </label>
            <select
              value={selectedChapterId}
              onChange={(e) => {
                setSelectedChapterId(e.target.value);
                setSelectedConceptId('all');
              }}
              className="w-full bg-[#FAFAFA] border-2 border-[#E5E5E5] rounded-xl p-2.5 text-[#4B4B4B] font-bold focus:outline-none focus:border-[#1CB0F6] cursor-pointer truncate"
            >
              <option value="all">All Chapters / Modules</option>
              {availableChapters.map((ch) => (
                <option key={ch.id} value={ch.id}>
                  {selectedSubjectId === 'all' ? `[${ch.subjectName}] ` : ''}Unit {ch.unitNumber}: {ch.name}
                </option>
              ))}
            </select>
          </div>

          {/* 3. Topic / Concept Filter */}
          <div>
            <label className="block text-[#4B4B4B] font-black uppercase tracking-wider mb-1.5 flex items-center justify-between">
              <span>Topic / Concept</span>
              <span className="text-[10px] text-[#58CC02]">
                {availableConcepts.length} Topics
              </span>
            </label>
            <select
              value={selectedConceptId}
              onChange={(e) => setSelectedConceptId(e.target.value)}
              className="w-full bg-[#FAFAFA] border-2 border-[#E5E5E5] rounded-xl p-2.5 text-[#4B4B4B] font-bold focus:outline-none focus:border-[#1CB0F6] cursor-pointer truncate"
            >
              <option value="all">All Topics / Concepts</option>
              {availableConcepts.map((concept) => (
                <option key={concept.id} value={concept.id}>
                  {concept.name}
                </option>
              ))}
            </select>
          </div>

          {/* 4. Question Source */}
          <div>
            <label className="block text-[#4B4B4B] font-black uppercase tracking-wider mb-1.5">
              Question Source
            </label>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full bg-[#FAFAFA] border-2 border-[#E5E5E5] rounded-xl p-2.5 text-[#4B4B4B] font-bold focus:outline-none focus:border-[#1CB0F6] cursor-pointer"
            >
              <option value="all">All Sources</option>
              <option value="pyq">Past Year Papers (PYQs)</option>
              <option value="question_bank">Question Bank</option>
              <option value="descriptive_reasoning">Descriptive Practical Reasoning</option>
              <option value="conceptual_mcq">Conceptual MCQs</option>
            </select>
          </div>

          {/* 5. Question Type */}
          <div>
            <label className="block text-[#4B4B4B] font-black uppercase tracking-wider mb-1.5">
              Question Type
            </label>
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="w-full bg-[#FAFAFA] border-2 border-[#E5E5E5] rounded-xl p-2.5 text-[#4B4B4B] font-bold focus:outline-none focus:border-[#1CB0F6] cursor-pointer"
            >
              <option value="all">All Formats (MCQ + Descriptive)</option>
              <option value="mcq">MCQs Only</option>
              <option value="descriptive">Descriptive Reasoning Only</option>
            </select>
          </div>

          {/* 6. Question Limit */}
          <div>
            <label className="block text-[#4B4B4B] font-black uppercase tracking-wider mb-1.5">
              Questions Count
            </label>
            <select
              value={questionLimit}
              onChange={(e) => setQuestionLimit(Number(e.target.value))}
              className="w-full bg-[#FAFAFA] border-2 border-[#E5E5E5] rounded-xl p-2.5 text-[#4B4B4B] font-bold focus:outline-none focus:border-[#1CB0F6] cursor-pointer"
            >
              <option value={3}>3 Questions (Quick Drill)</option>
              <option value={5}>5 Questions (Standard)</option>
              <option value={10}>10 Questions (Deep Session)</option>
            </select>
          </div>
        </div>

        {/* Start Button & Active Filter Status */}
        <div className="pt-3 border-t-2 border-[#E5E5E5] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="text-xs font-black text-[#58CC02] uppercase tracking-wider">
              {filteredQuestions.length} Questions Match Criteria
            </span>

            {hasActiveFilters && (
              <button
                onClick={resetFilters}
                className="text-xs font-bold text-[#FF4B4B] hover:underline cursor-pointer"
              >
                Reset Filters ✕
              </button>
            )}
          </div>

          <button
            disabled={filteredQuestions.length === 0}
            onClick={handleLaunch}
            className="bg-[#58CC02] hover:brightness-110 text-white font-black py-3.5 px-8 rounded-xl shadow-[0_4px_0_0_#46A302] active:translate-y-1 active:shadow-none transition-all disabled:opacity-40 text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer uppercase tracking-wider"
          >
            <Play className="w-4 h-4 fill-white" />
            <span>Launch Quiz Arena</span>
          </button>
        </div>
      </div>
    </div>
  );
};
