import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { DuolingoMap } from './components/DuolingoMap';
import { CustomQuizBuilder } from './components/CustomQuizBuilder';
import { MistakesVault } from './components/MistakesVault';
import { KnowledgeGapFinder } from './components/KnowledgeGapFinder';
import { DocumentVault } from './components/DocumentVault';
import { ProfileStats } from './components/ProfileStats';
import { QuizModal } from './components/QuizModal';
import { GitHubRepoSync } from './components/GitHubRepoSync';
import { SupabaseSyncManager } from './components/SupabaseSyncManager';
import { SystemFlowchart } from './components/SystemFlowchart';
import { ExternalContentStudio } from './components/ExternalContentStudio';
import { LockScreen } from './components/LockScreen';

import { ALL_PRESET_EXAMS } from './data/defaultExams';
import { QUESTION_BANK } from './data/questionBank';
import { ExamCourse, Question, Subject, UserStats, CustomDocument } from './types';
import { sounds } from './utils/sound';
import { getQuestionsForUnit } from './utils/questionResolver';

export default function App() {
  // Lockscreen Security State
  const [isLocked, setIsLocked] = useState<boolean>(() => {
    return sessionStorage.getItem('app_unlocked') !== 'true';
  });

  // Course State
  const [currentCourse, setCurrentCourse] = useState<ExamCourse>(ALL_PRESET_EXAMS[0]);
  const [activeTab, setActiveTab] = useState<string>('path');
  const [selectedSubject, setSelectedSubject] = useState<Subject>(ALL_PRESET_EXAMS[0].subjects[0]);
  const [isMuted, setIsMuted] = useState(false);

  // Question Engine State
  const [questions, setQuestions] = useState<Question[]>(QUESTION_BANK);

  // User Gamified Stats initialized cleanly for new user tracking
  const [stats, setStats] = useState<UserStats>(() => {
    const todayStr = new Date().toISOString().split('T')[0];
    const saved = localStorage.getItem('duo_prep_stats');
    let parsed: any = null;
    if (saved) {
      try {
        parsed = JSON.parse(saved);
      } catch (e) {
        // Fallback
      }
    }

    const goal = parsed?.dailyXpGoal || 50;
    const lastResetDate = parsed?.dailyXpLastResetDate || todayStr;
    const isNewDay = lastResetDate !== todayStr;

    // Check streak continuity
    let streak = parsed?.streakDays || 1;
    const lastActive = parsed?.lastActiveDate;
    if (lastActive) {
      const lastActiveTime = new Date(lastActive).getTime();
      const todayTime = new Date(todayStr).getTime();
      const diffDays = Math.round((todayTime - lastActiveTime) / (1000 * 3600 * 24));
      if (diffDays > 1) {
        streak = 1; // Gap greater than 1 day resets streak
      }
    }

    return {
      xp: parsed?.xp || 0,
      streakDays: streak,
      lastActiveDate: parsed?.lastActiveDate || todayStr,
      hearts: parsed?.hearts ?? 5,
      maxHearts: parsed?.maxHearts ?? 5,
      gems: parsed?.gems || 0,
      totalQuestionsAnswered: parsed?.totalQuestionsAnswered || 0,
      correctAnswersCount: parsed?.correctAnswersCount || 0,
      descriptiveEvaluatedCount: parsed?.descriptiveEvaluatedCount || 0,
      dailyXpGoal: goal,
      dailyXpEarned: isNewDay ? 0 : (parsed?.dailyXpEarned || 0),
      dailyXpLastResetDate: todayStr,
    };
  });

  // Completed & Mistakes Question IDs Persistence - Starting Clean
  const [completedQuestionIds, setCompletedQuestionIds] = useState<string[]>(() => {
    const saved = localStorage.getItem('duo_completed_qids');
    return saved ? JSON.parse(saved) : [];
  });

  const [mistakeQuestionIds, setMistakeQuestionIds] = useState<string[]>(() => {
    const saved = localStorage.getItem('duo_mistake_qids');
    return saved ? JSON.parse(saved) : [];
  });

  // Custom Uploaded Documents Persistence
  const [documents, setDocuments] = useState<CustomDocument[]>(() => {
    const saved = localStorage.getItem('duo_documents');
    return saved ? JSON.parse(saved) : [];
  });

  // Active Quiz Modal State
  const [activeQuizQuestions, setActiveQuizQuestions] = useState<Question[] | null>(null);

  // Save to LocalStorage whenever state changes
  useEffect(() => {
    localStorage.setItem('duo_prep_stats', JSON.stringify(stats));
  }, [stats]);

  useEffect(() => {
    localStorage.setItem('duo_completed_qids', JSON.stringify(completedQuestionIds));
  }, [completedQuestionIds]);

  useEffect(() => {
    localStorage.setItem('duo_mistake_qids', JSON.stringify(mistakeQuestionIds));
  }, [mistakeQuestionIds]);

  useEffect(() => {
    localStorage.setItem('duo_documents', JSON.stringify(documents));
  }, [documents]);

  // Handler to update Daily XP Goal (20, 50, 100, 200 XP)
  const handleUpdateDailyXpGoal = (newGoal: number) => {
    setStats((prev) => ({
      ...prev,
      dailyXpGoal: newGoal,
    }));
  };

  // Keep subject in sync when course changes
  const handleSelectCourse = (course: ExamCourse) => {
    setCurrentCourse(course);
    if (course.subjects.length > 0) {
      setSelectedSubject(course.subjects[0]);
    }
  };

  // Start Unit Quiz from Duolingo Map
  const handleStartUnitQuiz = (options: { subjectId: string; chapterId?: string }) => {
    const targetSubject = currentCourse.subjects.find((s) => s.id === options.subjectId) || selectedSubject;
    const unitQuestions = getQuestionsForUnit(questions, options.subjectId, options.chapterId, targetSubject);
    setActiveQuizQuestions(unitQuestions);
  };

  // Handle quiz completion results
  const handleFinishQuizResults = (results: {
    answeredCount: number;
    correctCount: number;
    xpEarned: number;
    mistakeQuestionIds: string[];
    completedQuestionIds: string[];
  }) => {
    const todayStr = new Date().toISOString().split('T')[0];

    setStats((prev) => {
      const isNewDay = prev.dailyXpLastResetDate !== todayStr;
      const currentDailyEarned = isNewDay ? 0 : (prev.dailyXpEarned || 0);
      const updatedDailyEarned = currentDailyEarned + results.xpEarned;

      // Streak logic calculation
      let updatedStreak = prev.streakDays;
      if (prev.lastActiveDate !== todayStr) {
        const lastActiveTime = new Date(prev.lastActiveDate || todayStr).getTime();
        const todayTime = new Date(todayStr).getTime();
        const diffDays = Math.round((todayTime - lastActiveTime) / (1000 * 3600 * 24));
        if (diffDays === 1) {
          updatedStreak += 1; // Consecutive day study
        } else if (diffDays > 1) {
          updatedStreak = 1; // Gap resets streak
        }
      }

      return {
        ...prev,
        xp: prev.xp + results.xpEarned,
        gems: prev.gems + Math.floor(results.xpEarned / 2),
        totalQuestionsAnswered: prev.totalQuestionsAnswered + results.answeredCount,
        correctAnswersCount: prev.correctAnswersCount + results.correctCount,
        descriptiveEvaluatedCount: prev.descriptiveEvaluatedCount + 1,
        streakDays: updatedStreak,
        lastActiveDate: todayStr,
        dailyXpEarned: updatedDailyEarned,
        dailyXpLastResetDate: todayStr,
        dailyXpGoal: prev.dailyXpGoal || 50,
      };
    });

    // Add completed QIDs
    setCompletedQuestionIds((prev) => Array.from(new Set([...prev, ...results.completedQuestionIds])));

    // Add new mistakes
    setMistakeQuestionIds((prev) => Array.from(new Set([...prev, ...results.mistakeQuestionIds])));
  };

  // Remove mistake item
  const handleRemoveMistake = (qId: string) => {
    setMistakeQuestionIds((prev) => prev.filter((id) => id !== qId));
    setCompletedQuestionIds((prev) => Array.from(new Set([...prev, qId])));
  };

  // Parse uploaded document text into dynamic questions
  const handleParseDocumentToQuestions = (text: string, title: string) => {
    const newQ: Question = {
      id: 'custom_q_' + Date.now(),
      subjectId: selectedSubject.id,
      subjectName: selectedSubject.name,
      chapterId: selectedSubject.chapters[0]?.id || 'ch_1',
      chapterName: selectedSubject.chapters[0]?.name || 'General Unit',
      conceptId: 'custom_concept_' + Date.now(),
      conceptName: title,
      title: `Custom Case: ${title}`,
      type: 'descriptive',
      category: 'question_bank',
      difficulty: 'Medium',
      questionText: text.length > 300 ? text.slice(0, 300) + '...' : text,
      descriptiveCriteria: {
        mandatoryKeywords: ['section', 'tax', 'law', 'compliance', 'provision'],
        keyConcepts: ['Verify statutory provision application', 'Analyze computational steps'],
        modelAnswer: text,
        provisionReference: `Custom Notes: ${title}`,
        markingBreakdown: [
          { point: 'Identification of statutory principles', marks: 2.5 },
          { point: 'Analysis & Conclusion', marks: 2.5 },
        ],
      },
      solutionExplanation: 'Parsed directly from your uploaded material. Evaluate key provisions against the model note text.',
    };

    setQuestions((prev) => [newQ, ...prev]);
  };

  const currentMistakeQuestions = questions.filter((q) => mistakeQuestionIds.includes(q.id));

  // If website is locked by PIN passcode
  if (isLocked) {
    return (
      <LockScreen
        onUnlock={() => {
          sessionStorage.setItem('app_unlocked', 'true');
          setIsLocked(false);
        }}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#4B4B4B] font-sans antialiased selection:bg-[#58CC02] selection:text-white">
      {/* Gamified Header */}
      <Header
        currentCourse={currentCourse}
        availableCourses={ALL_PRESET_EXAMS}
        onSelectCourse={handleSelectCourse}
        stats={stats}
        onUpdateDailyXpGoal={handleUpdateDailyXpGoal}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        isMuted={isMuted}
        setIsMuted={setIsMuted}
        onLockApp={() => {
          sessionStorage.removeItem('app_unlocked');
          setIsLocked(true);
        }}
      />

      {/* Main Content Area */}
      <main className="pb-16">
        {/* TAB 1: Path Map */}
        {activeTab === 'path' && (
          <div className="space-y-6">
            {/* Subject Selector Bar */}
            <div className="bg-white border-b-4 border-[#E5E5E5] py-2.5 px-3 sm:px-4 sticky top-[65px] z-30 shadow-xs">
              <div className="max-w-2xl mx-auto flex items-center justify-start sm:justify-center gap-2 overflow-x-auto scrollbar-none py-0.5 touch-pan-x">
                {currentCourse.subjects.map((subj) => (
                  <button
                    key={subj.id}
                    onClick={() => {
                      sounds.playClick();
                      setSelectedSubject(subj);
                    }}
                    className={`px-3.5 sm:px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer active:translate-y-0.5 ${
                      selectedSubject.id === subj.id
                        ? 'bg-[#58CC02] text-white shadow-[0_3px_0_0_#46A302]'
                        : 'bg-white border-2 border-[#E5E5E5] text-[#777] hover:bg-[#F7F7F7] hover:text-[#4B4B4B] shadow-[0_3px_0_0_#E5E5E5]'
                    }`}
                  >
                    <span>{subj.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Duolingo Tree Map Component */}
            <DuolingoMap
              subject={selectedSubject}
              questions={questions}
              completedQuestionIds={completedQuestionIds}
              onStartQuiz={handleStartUnitQuiz}
            />
          </div>
        )}

        {/* TAB 2: Quiz Arena */}
        {activeTab === 'practice' && (
          <CustomQuizBuilder
            subjects={currentCourse.subjects}
            questions={questions}
            onStartQuiz={(qs) => setActiveQuizQuestions(qs)}
          />
        )}

        {/* TAB 3: Mistakes Vault */}
        {activeTab === 'mistakes' && (
          <MistakesVault
            mistakeQuestions={currentMistakeQuestions}
            onRemoveMistake={handleRemoveMistake}
            onStartReTestQuiz={(qs) => setActiveQuizQuestions(qs)}
          />
        )}

        {/* TAB 4: Missing Knowledge Gaps */}
        {activeTab === 'gaps' && (
          <KnowledgeGapFinder
            subjects={currentCourse.subjects}
            questions={questions}
            completedQuestionIds={completedQuestionIds}
            mistakeQuestionIds={mistakeQuestionIds}
            onStartGapBusterQuiz={(qs) => setActiveQuizQuestions(qs)}
          />
        )}

        {/* TAB 5: Materials & Storage Guide */}
        {activeTab === 'materials' && (
          <DocumentVault
            documents={documents}
            onAddDocument={(doc) => setDocuments((prev) => [doc, ...prev])}
            onParseDocumentToQuestions={handleParseDocumentToQuestions}
          />
        )}

        {/* TAB 6: GitHub Repo Sync */}
        {activeTab === 'github' && (
          <GitHubRepoSync
            stats={stats}
            completedQuestionIds={completedQuestionIds}
            mistakeQuestionIds={mistakeQuestionIds}
            documents={documents}
            onAddDocument={(doc) => setDocuments((prev) => [doc, ...prev])}
            onParseDocumentToQuestions={handleParseDocumentToQuestions}
            onRestoreBackup={(backup) => {
              if (backup.stats) setStats(backup.stats);
              if (backup.completedQuestionIds) setCompletedQuestionIds(backup.completedQuestionIds);
              if (backup.mistakeQuestionIds) setMistakeQuestionIds(backup.mistakeQuestionIds);
              if (backup.documents) setDocuments(backup.documents);
            }}
          />
        )}

        {/* TAB 7: Supabase DB & Profile Sync */}
        {activeTab === 'supabase' && (
          <SupabaseSyncManager
            stats={stats}
            onUpdateStats={(newStats) => setStats(newStats)}
            documents={documents}
            mistakeQuestionIds={mistakeQuestionIds}
            completedQuestionIds={completedQuestionIds}
            onRestoreBackup={(backup) => {
              if (backup.stats) setStats(backup.stats);
              if (backup.completedQuestionIds) setCompletedQuestionIds(backup.completedQuestionIds);
              if (backup.mistakeQuestionIds) setMistakeQuestionIds(backup.mistakeQuestionIds);
              if (backup.documents) setDocuments(backup.documents);
            }}
          />
        )}

        {/* TAB 8: System Architecture & Flowchart */}
        {activeTab === 'flowchart' && <SystemFlowchart />}

        {/* TAB 9: External Prompt Generator & Direct GitHub Push */}
        {activeTab === 'prompts' && <ExternalContentStudio />}

        {/* TAB 10: Profile & Stats */}
        {activeTab === 'profile' && (
          <ProfileStats
            stats={stats}
            subjects={currentCourse.subjects}
            questions={questions}
            completedQuestionIds={completedQuestionIds}
            mistakeQuestionIds={mistakeQuestionIds}
            onStartChapterQuiz={(qs) => setActiveQuizQuestions(qs)}
          />
        )}
      </main>

      {/* Active Interactive Quiz Modal */}
      {activeQuizQuestions && (
        <QuizModal
          questions={activeQuizQuestions}
          onClose={() => setActiveQuizQuestions(null)}
          onFinishQuiz={handleFinishQuizResults}
          stats={stats}
        />
      )}
    </div>
  );
}
