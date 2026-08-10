import React from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  PieChart,
  Target,
  Sparkles,
  Play,
  HelpCircle,
  TrendingUp,
  Award,
} from 'lucide-react';
import { Subject, Question } from '../types';
import { sounds } from '../utils/sound';
import { isSubjectMatch } from '../utils/questionResolver';

interface KnowledgeGapFinderProps {
  subjects: Subject[];
  questions: Question[];
  completedQuestionIds: string[];
  mistakeQuestionIds: string[];
  onStartGapBusterQuiz: (gapQuestions: Question[]) => void;
}

export const KnowledgeGapFinder: React.FC<KnowledgeGapFinderProps> = ({
  subjects,
  questions,
  completedQuestionIds,
  mistakeQuestionIds,
  onStartGapBusterQuiz,
}) => {
  // Find weak/missing questions (either in mistakes or unattempted)
  const weakQuestions = questions.filter((q) => mistakeQuestionIds.includes(q.id));
  const unattemptedQuestions = questions.filter(
    (q) => !completedQuestionIds.includes(q.id) && !mistakeQuestionIds.includes(q.id)
  );

  const totalQuestions = questions.length || 1;
  const completedCount = completedQuestionIds.length;
  const masteryPercentage = Math.round((completedCount / totalQuestions) * 100);

  // Collect gap concepts
  const gapConceptsList: {
    subjectName: string;
    chapterName: string;
    conceptName: string;
    status: 'High Risk Gap' | 'Unvisited Concept';
    questions: Question[];
  }[] = [];

  subjects.forEach((subject) => {
    subject.chapters.forEach((chapter) => {
      chapter.concepts.forEach((concept) => {
        const conceptQuestions = questions.filter((q) => q.conceptId === concept.id);
        if (conceptQuestions.length === 0) return;

        const mistakeCountInConcept = conceptQuestions.filter((q) =>
          mistakeQuestionIds.includes(q.id)
        ).length;
        const doneCountInConcept = conceptQuestions.filter((q) =>
          completedQuestionIds.includes(q.id)
        ).length;

        if (mistakeCountInConcept > 0) {
          gapConceptsList.push({
            subjectName: subject.name,
            chapterName: chapter.name,
            conceptName: concept.name,
            status: 'High Risk Gap',
            questions: conceptQuestions,
          });
        } else if (doneCountInConcept === 0) {
          gapConceptsList.push({
            subjectName: subject.name,
            chapterName: chapter.name,
            conceptName: concept.name,
            status: 'Unvisited Concept',
            questions: conceptQuestions,
          });
        }
      });
    });
  });

  const gapBusterQuestions = [...weakQuestions, ...unattemptedQuestions].slice(0, 10);

  return (
    <div className="w-full max-w-5xl mx-auto py-6 px-4 space-y-6">
      {/* Top Banner & Overview Stat */}
      <div className="bg-white border-4 border-[#E5E5E5] p-6 rounded-3xl shadow-[0_4px_0_0_#E5E5E5] text-[#4B4B4B] flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="p-1.5 rounded-xl bg-[#FFF4E5] border-2 border-[#FFD8A8] text-[#FF9600]">
              <Target className="w-5 h-5" />
            </span>
            <span className="text-xs font-black text-[#FF9600] uppercase tracking-widest">
              Diagnostic Knowledge Gap Finder
            </span>
          </div>
          <h2 className="text-2xl font-black text-[#4B4B4B]">Missing Parts & Weak Spot Radar</h2>
          <p className="text-xs font-medium text-[#777] mt-1 max-w-xl leading-relaxed">
            Analyzes your attempts across Taxation, Law, and Accounts to find missing concepts, weak statutory provisions, and unattempted chapters before the Sept 2026 exams.
          </p>
        </div>

        {/* Big Overall Mastery Circle */}
        <div className="flex items-center gap-4 bg-[#FAFAFA] p-4 rounded-2xl border-2 border-[#E5E5E5] shrink-0">
          <div className="text-center">
            <div className="text-3xl font-black text-[#58CC02]">{masteryPercentage}%</div>
            <div className="text-[10px] text-[#777] uppercase font-black tracking-wider mt-0.5">
              Syllabus Covered
            </div>
          </div>
          <div className="h-8 w-1 bg-[#E5E5E5]" />
          <div className="text-center">
            <div className="text-2xl font-black text-[#FF9600]">{gapConceptsList.length}</div>
            <div className="text-[10px] text-[#777] uppercase font-black tracking-wider mt-0.5">
              Gaps Identified
            </div>
          </div>
        </div>
      </div>

      {/* Gap Buster Quiz Launcher */}
      {gapBusterQuestions.length > 0 && (
        <div className="bg-white border-4 border-[#58CC02] p-5 rounded-3xl shadow-[0_4px_0_0_#46A302] flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-[#4B4B4B]">
          <div className="space-y-1">
            <div className="text-xs font-black text-[#58CC02] uppercase tracking-widest flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-[#58CC02]" /> Targeted Remediation Mode
            </div>
            <h3 className="text-base font-black text-[#4B4B4B]">Launch "Gap Buster" Quiz ({gapBusterQuestions.length} Qs)</h3>
            <p className="text-xs text-[#777] font-medium">
              Directly focuses on your weak statutory sections and unattempted concepts.
            </p>
          </div>

          <button
            onClick={() => {
              sounds.playClick();
              onStartGapBusterQuiz(gapBusterQuestions);
            }}
            className="bg-[#58CC02] hover:brightness-110 text-white font-black py-3 px-6 rounded-xl shadow-[0_4px_0_0_#46A302] active:translate-y-1 active:shadow-none transition-all text-xs sm:text-sm flex items-center justify-center gap-2 shrink-0 cursor-pointer uppercase tracking-wider"
          >
            <Play className="w-4 h-4 fill-white" />
            <span>Start Gap Buster Quiz</span>
          </button>
        </div>
      )}

      {/* Subject Wise Competency Heatmap */}
      <div className="space-y-4">
        <h3 className="text-base font-black text-[#4B4B4B] flex items-center gap-2">
          <PieChart className="w-4 h-4 text-[#1CB0F6]" /> Subject-Wise Competency Heatmap
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {subjects.map((subj) => {
            const subjQuestions = questions.filter((q) => isSubjectMatch(q.subjectId, subj.id));
            const subjCompleted = subjQuestions.filter((q) =>
              completedQuestionIds.includes(q.id)
            ).length;
            const subjMistakes = subjQuestions.filter((q) =>
              mistakeQuestionIds.includes(q.id)
            ).length;

            const pct = Math.round((subjCompleted / (subjQuestions.length || 1)) * 100);

            return (
              <div
                key={subj.id}
                className="bg-white border-4 border-[#E5E5E5] p-5 rounded-3xl shadow-[0_4px_0_0_#E5E5E5] space-y-3 text-[#4B4B4B]"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black uppercase tracking-widest text-[#1CB0F6] px-2.5 py-0.5 rounded-xl bg-[#E5F6FF] border-2 border-[#1CB0F6]">
                    {subj.code}
                  </span>
                  <span className="text-xs font-bold text-[#777]">{pct}% Mastered</span>
                </div>

                <h4 className="text-base font-black text-[#4B4B4B]">{subj.name}</h4>

                <div className="w-full bg-[#E5E5E5] h-3 rounded-full overflow-hidden">
                  <div
                    className="bg-[#58CC02] h-full rounded-full transition-all duration-500 shadow-[inset_0_-2px_0_0_#46A302]"
                    style={{ width: `${pct}%` }}
                  />
                </div>

                <div className="flex items-center justify-between text-xs text-[#777] pt-2 border-t-2 border-[#E5E5E5] font-bold">
                  <span className="text-[#58CC02]">{subjCompleted} Covered</span>
                  <span className="text-[#FF4B4B]">{subjMistakes} Weak Points</span>
                  <span>{subjQuestions.length - subjCompleted} To Go</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Detailed Identified Knowledge Gaps Table */}
      <div className="bg-white border-4 border-[#E5E5E5] rounded-3xl p-6 text-[#4B4B4B] space-y-4 shadow-[0_4px_0_0_#E5E5E5]">
        <h3 className="text-base font-black flex items-center gap-2 text-[#4B4B4B]">
          <AlertTriangle className="w-4 h-4 text-[#FF9600]" /> Granular Concept Knowledge Gaps ({gapConceptsList.length})
        </h3>

        {gapConceptsList.length > 0 ? (
          <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1">
            {gapConceptsList.map((gap, i) => (
              <div
                key={i}
                className="bg-[#FAFAFA] border-2 border-[#E5E5E5] p-3.5 rounded-2xl flex items-center justify-between gap-3"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-lg ${
                        gap.status === 'High Risk Gap'
                          ? 'bg-[#FFE5E5] text-[#FF4B4B] border-2 border-[#FFC9C9]'
                          : 'bg-[#FFF4E5] text-[#FF9600] border-2 border-[#FFD8A8]'
                      }`}
                    >
                      {gap.status}
                    </span>
                    <span className="text-xs text-[#777] font-bold">
                      {gap.subjectName} • {gap.chapterName}
                    </span>
                  </div>
                  <div className="text-sm font-black text-[#4B4B4B] mt-1">{gap.conceptName}</div>
                </div>

                <button
                  onClick={() => {
                    sounds.playClick();
                    onStartGapBusterQuiz(gap.questions);
                  }}
                  className="bg-[#1CB0F6] hover:brightness-110 text-white font-black px-3 py-2 rounded-xl text-xs shrink-0 transition shadow-[0_3px_0_0_#0096D6] active:translate-y-0.5 cursor-pointer uppercase tracking-wider"
                >
                  Drill Concept
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-[#777] font-bold text-xs">
            🎉 Bravo! No specific concept gaps identified right now.
          </div>
        )}
      </div>
    </div>
  );
};
