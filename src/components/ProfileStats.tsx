import React, { useState } from 'react';
import {
  Award,
  Flame,
  Zap,
  Sparkles,
  Heart,
  CheckCircle2,
  Trophy,
  ShieldCheck,
  Star,
  Target,
  AlertTriangle,
  Activity,
  Grid,
  BookOpen,
  ArrowRight,
  Search,
  XCircle,
  BarChart3,
  Filter,
} from 'lucide-react';
import { UserStats, Subject, Question } from '../types';
import { sounds } from '../utils/sound';

interface ProfileStatsProps {
  stats: UserStats;
  subjects?: Subject[];
  questions?: Question[];
  completedQuestionIds?: string[];
  mistakeQuestionIds?: string[];
  onStartChapterQuiz?: (questions: Question[]) => void;
}

export const ProfileStats: React.FC<ProfileStatsProps> = ({
  stats,
  subjects = [],
  questions = [],
  completedQuestionIds = [],
  mistakeQuestionIds = [],
  onStartChapterQuiz,
}) => {
  const [selectedSubjectFilter, setSelectedSubjectFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortBy, setSortBy] = useState<'errorRate' | 'mistakes' | 'default'>('errorRate');
  const [selectedChapterDetails, setSelectedChapterDetails] = useState<{
    subjectName: string;
    chapterName: string;
    chapterId: string;
    totalQs: number;
    attemptedCount: number;
    mistakeCount: number;
    errorRate: number;
    chapterQuestions: Question[];
    mistakeQuestions: Question[];
  } | null>(null);

  const achievements = [
    {
      id: 'ach_1',
      title: 'Taxation Titan',
      desc: 'Answered 5+ Taxation statutory provision questions correctly',
      icon: '⚡',
      unlocked: stats.totalQuestionsAnswered >= 5,
    },
    {
      id: 'ach_2',
      title: 'Corporate Law Case Specialist',
      desc: 'Evaluated 3+ descriptive legal case study scenarios',
      icon: '📜',
      unlocked: stats.descriptiveEvaluatedCount >= 3,
    },
    {
      id: 'ach_3',
      title: 'Streak Flame Starter',
      desc: 'Maintained a active daily study streak',
      icon: '🔥',
      unlocked: stats.streakDays >= 1,
    },
    {
      id: 'ach_4',
      title: 'Accuracy Mastermind',
      desc: 'Achieved 80%+ overall question accuracy rate',
      icon: '🎯',
      unlocked: stats.correctAnswersCount >= 3,
    },
  ];

  const accuracyPct = Math.round(
    (stats.correctAnswersCount / (stats.totalQuestionsAnswered || 1)) * 100
  );

  // Compute heatmap data for chapters across subjects
  const chapterHeatmapData = React.useMemo(() => {
    const list: Array<{
      subjectId: string;
      subjectName: string;
      chapterId: string;
      chapterName: string;
      unitNumber: number;
      totalQs: number;
      attemptedCount: number;
      mistakeCount: number;
      correctCount: number;
      errorRate: number;
      status: 'critical' | 'warning' | 'moderate' | 'mastered' | 'unattempted';
      chapterQuestions: Question[];
      mistakeQuestions: Question[];
    }> = [];

    subjects.forEach((subj) => {
      subj.chapters.forEach((ch) => {
        // Find questions matching this chapter
        const chQuestions = questions.filter(
          (q) => q.chapterId === ch.id || q.chapterName.toLowerCase() === ch.name.toLowerCase()
        );

        const totalQs = chQuestions.length;
        const mistakeQs = chQuestions.filter((q) => mistakeQuestionIds.includes(q.id));
        const attemptedQs = chQuestions.filter(
          (q) => completedQuestionIds.includes(q.id) || mistakeQuestionIds.includes(q.id)
        );

        const mistakeCount = mistakeQs.length;
        const attemptedCount = attemptedQs.length;
        const correctCount = Math.max(0, attemptedCount - mistakeCount);

        let errorRate = 0;
        let status: 'critical' | 'warning' | 'moderate' | 'mastered' | 'unattempted' = 'unattempted';

        if (attemptedCount > 0) {
          errorRate = Math.round((mistakeCount / attemptedCount) * 100);

          if (errorRate >= 50) {
            status = 'critical';
          } else if (errorRate >= 25) {
            status = 'warning';
          } else if (errorRate > 0) {
            status = 'moderate';
          } else {
            status = 'mastered';
          }
        }

        list.push({
          subjectId: subj.id,
          subjectName: subj.name,
          chapterId: ch.id,
          chapterName: ch.name,
          unitNumber: ch.unitNumber,
          totalQs,
          attemptedCount,
          mistakeCount,
          correctCount,
          errorRate,
          status,
          chapterQuestions: chQuestions,
          mistakeQuestions: mistakeQs,
        });
      });
    });

    return list;
  }, [subjects, questions, completedQuestionIds, mistakeQuestionIds]);

  // Filtered and sorted heatmap list
  const filteredHeatmap = React.useMemo(() => {
    return chapterHeatmapData
      .filter((item) => {
        const matchesSubject =
          selectedSubjectFilter === 'all' || item.subjectId === selectedSubjectFilter;
        const matchesSearch =
          searchQuery.trim() === '' ||
          item.chapterName.toLowerCase().includes(searchQuery.toLowerCase()) ||
          item.subjectName.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesSubject && matchesSearch;
      })
      .sort((a, b) => {
        if (sortBy === 'errorRate') {
          if (b.errorRate !== a.errorRate) return b.errorRate - a.errorRate;
          return b.mistakeCount - a.mistakeCount;
        }
        if (sortBy === 'mistakes') {
          return b.mistakeCount - a.mistakeCount;
        }
        return a.unitNumber - b.unitNumber;
      });
  }, [chapterHeatmapData, selectedSubjectFilter, searchQuery, sortBy]);

  // Color theme generator for heatmap cells
  const getHeatmapTileStyle = (
    status: 'critical' | 'warning' | 'moderate' | 'mastered' | 'unattempted'
  ) => {
    switch (status) {
      case 'critical':
        return {
          bg: 'bg-[#FFE5E5]',
          border: 'border-[#FF4B4B]',
          text: 'text-[#DC2626]',
          badgeBg: 'bg-[#FF4B4B] text-white',
          label: 'Critical Error Rate (50%+)',
          intensity: 'High Risk',
        };
      case 'warning':
        return {
          bg: 'bg-[#FFF4E5]',
          border: 'border-[#FF9600]',
          text: 'text-[#D97706]',
          badgeBg: 'bg-[#FF9600] text-white',
          label: 'Needs Revision (25-49%)',
          intensity: 'Moderate Risk',
        };
      case 'moderate':
        return {
          bg: 'bg-[#FEF9C3]',
          border: 'border-[#EAB308]',
          text: 'text-[#A16207]',
          badgeBg: 'bg-[#EAB308] text-white',
          label: 'Low Error Rate (1-24%)',
          intensity: 'Minor Review',
        };
      case 'mastered':
        return {
          bg: 'bg-[#E8F5E9]',
          border: 'border-[#58CC02]',
          text: 'text-[#2E7D32]',
          badgeBg: 'bg-[#58CC02] text-white',
          label: 'Mastered (0% Errors)',
          intensity: 'Mastered',
        };
      case 'unattempted':
      default:
        return {
          bg: 'bg-[#FAFAFA]',
          border: 'border-[#E5E5E5]',
          text: 'text-[#777]',
          badgeBg: 'bg-[#E5E5E5] text-[#777]',
          label: 'Not Attempted Yet',
          intensity: 'Fresh',
        };
    }
  };

  return (
    <div className="w-full max-w-5xl mx-auto py-6 px-4 space-y-6">
      {/* Profile Header Banner */}
      <div className="bg-white border-4 border-[#E5E5E5] p-6 rounded-3xl shadow-[0_4px_0_0_#E5E5E5] text-[#4B4B4B] flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-[#FFD900] shadow-[0_4px_0_0_#D4B500] flex items-center justify-center font-black text-white text-xl">
            CA
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-black text-[#4B4B4B]">CA Inter Aspirant</h2>
              <span className="bg-[#E5F6FF] text-[#1CB0F6] text-[10px] font-black uppercase tracking-widest px-2.5 py-0.5 rounded-xl border-2 border-[#1CB0F6]">
                Sept 2026 Batch
              </span>
            </div>
            <p className="text-xs font-bold text-[#777] mt-0.5">Target: Group 1 CA Inter Mastery</p>
          </div>
        </div>

        {/* League Rank */}
        <div className="bg-[#FAFAFA] border-2 border-[#E5E5E5] p-3.5 rounded-2xl flex items-center gap-3">
          <Trophy className="w-8 h-8 text-[#FF9600]" />
          <div>
            <div className="text-[10px] text-[#777] uppercase font-black tracking-wider">Current League</div>
            <div className="text-sm font-black text-[#FF9600]">Diamond League • Rank #4</div>
          </div>
        </div>
      </div>

      {/* Grid of Key Performance Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white border-4 border-[#E5E5E5] p-4 rounded-2xl text-center text-[#4B4B4B] shadow-[0_4px_0_0_#E5E5E5]">
          <Flame className="w-6 h-6 text-[#FF9600] mx-auto mb-1 animate-pulse fill-[#FF9600]" />
          <div className="text-2xl font-black text-[#FF9600]">{stats.streakDays} Days</div>
          <div className="text-[10px] text-[#777] uppercase font-black tracking-wider mt-0.5">Study Streak</div>
        </div>

        <div className="bg-white border-4 border-[#E5E5E5] p-4 rounded-2xl text-center text-[#4B4B4B] shadow-[0_4px_0_0_#E5E5E5]">
          <Zap className="w-6 h-6 text-[#FFD900] mx-auto mb-1 fill-[#FFD900]" />
          <div className="text-2xl font-black text-[#D4B500]">{stats.xp}</div>
          <div className="text-[10px] text-[#777] uppercase font-black tracking-wider mt-0.5">Total XP Points</div>
        </div>

        <div className="bg-white border-4 border-[#E5E5E5] p-4 rounded-2xl text-center text-[#4B4B4B] shadow-[0_4px_0_0_#E5E5E5]">
          <Target className="w-6 h-6 text-[#58CC02] mx-auto mb-1" />
          <div className="text-2xl font-black text-[#58CC02]">{accuracyPct}%</div>
          <div className="text-[10px] text-[#777] uppercase font-black tracking-wider mt-0.5">Accuracy Rate</div>
        </div>

        <div className="bg-white border-4 border-[#E5E5E5] p-4 rounded-2xl text-center text-[#4B4B4B] shadow-[0_4px_0_0_#E5E5E5]">
          <Sparkles className="w-6 h-6 text-[#1CB0F6] mx-auto mb-1" />
          <div className="text-2xl font-black text-[#1CB0F6]">{stats.gems}</div>
          <div className="text-[10px] text-[#777] uppercase font-black tracking-wider mt-0.5">Gems Earned</div>
        </div>
      </div>

      {/* Daily XP 24-Hour Goal Progress Card */}
      {(() => {
        const goal = stats.dailyXpGoal || 50;
        const earned = stats.dailyXpEarned || 0;
        const pct = Math.min(100, Math.round((earned / goal) * 100));
        const isMet = earned >= goal;

        return (
          <div className="bg-white border-4 border-[#E5E5E5] p-5 rounded-3xl text-[#4B4B4B] space-y-3 shadow-[0_4px_0_0_#E5E5E5]">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b-2 border-[#E5E5E5] pb-3">
              <div className="flex items-center gap-2">
                <Target className="w-5 h-5 text-[#1CB0F6]" />
                <div>
                  <h3 className="font-black text-base text-[#4B4B4B]">Daily 24-Hour Study Goal Tracker</h3>
                  <p className="text-xs text-[#777] font-medium">Resets every 24 hours to reinforce daily study habits</p>
                </div>
              </div>
              <span className={`self-start sm:self-center text-xs font-black px-3 py-1.5 rounded-xl border-2 ${
                isMet ? 'bg-[#E8F5E9] text-[#2E7D32] border-[#81C784]' : 'bg-[#E3F2FD] text-[#0277BD] border-[#90CAF9]'
              }`}>
                {earned} / {goal} XP Earned Today ({pct}%)
              </span>
            </div>

            <div className="w-full h-4 bg-[#E5E5E5] rounded-full overflow-hidden p-0.5">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  isMet ? 'bg-[#58CC02]' : 'bg-[#1CB0F6]'
                }`}
                style={{ width: `${pct}%` }}
              />
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between text-xs font-bold text-[#777] gap-1 pt-1">
              <span>🔥 Current Streak Protection: <strong className="text-[#FF9600] font-black">{stats.streakDays} Days</strong></span>
              <span>⚡ Total XP Progress: <strong className="text-[#D4B500] font-black">{stats.xp} XP</strong></span>
            </div>
          </div>
        );
      })()}

      {/* CHAPTER MASTERY HEATMAP SECTION */}
      <div className="bg-white border-4 border-[#E5E5E5] rounded-3xl p-5 sm:p-6 text-[#4B4B4B] space-y-5 shadow-[0_4px_0_0_#E5E5E5]">
        {/* Heatmap Section Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b-2 border-[#E5E5E5] pb-4">
          <div>
            <h3 className="text-base font-black flex items-center gap-2 text-[#4B4B4B]">
              <Activity className="w-5 h-5 text-[#FF4B4B]" /> Chapter Error Rate & Mastery Heatmap
            </h3>
            <p className="text-xs text-[#777] font-medium mt-0.5">
              Visual intensity matrix highlighting chapters with the highest mistake rates across your syllabus.
            </p>
          </div>

          {/* Color-Coded Heatmap Legend */}
          <div className="flex flex-wrap items-center gap-2 text-[10px] font-black">
            <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-[#FFE5E5] border border-[#FF4B4B] text-[#DC2626]">
              <span className="w-2 h-2 rounded-full bg-[#FF4B4B]" /> High Error (50%+)
            </span>
            <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-[#FFF4E5] border border-[#FF9600] text-[#D97706]">
              <span className="w-2 h-2 rounded-full bg-[#FF9600]" /> Moderate (25-49%)
            </span>
            <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-[#FEF9C3] border border-[#EAB308] text-[#A16207]">
              <span className="w-2 h-2 rounded-full bg-[#EAB308]" /> Low (1-24%)
            </span>
            <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-[#E8F5E9] border border-[#58CC02] text-[#2E7D32]">
              <span className="w-2 h-2 rounded-full bg-[#58CC02]" /> Mastered (0%)
            </span>
            <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-[#FAFAFA] border border-[#E5E5E5] text-[#777]">
              <span className="w-2 h-2 rounded-full bg-[#E5E5E5]" /> Unattempted
            </span>
          </div>
        </div>

        {/* Heatmap Controls & Filters */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-[#FAFAFA] p-3 rounded-2xl border-2 border-[#E5E5E5]">
          {/* Subject Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none pb-1 sm:pb-0 touch-pan-x">
            <button
              onClick={() => {
                sounds.playClick();
                setSelectedSubjectFilter('all');
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-black uppercase tracking-wider shrink-0 transition cursor-pointer ${
                selectedSubjectFilter === 'all'
                  ? 'bg-[#1CB0F6] text-white shadow-[0_2px_0_0_#0096D6]'
                  : 'bg-white border-2 border-[#E5E5E5] text-[#777] hover:text-[#4B4B4B]'
              }`}
            >
              All Subjects ({chapterHeatmapData.length})
            </button>
            {subjects.map((subj) => (
              <button
                key={subj.id}
                onClick={() => {
                  sounds.playClick();
                  setSelectedSubjectFilter(subj.id);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-black uppercase tracking-wider shrink-0 transition cursor-pointer ${
                  selectedSubjectFilter === subj.id
                    ? 'bg-[#1CB0F6] text-white shadow-[0_2px_0_0_#0096D6]'
                    : 'bg-white border-2 border-[#E5E5E5] text-[#777] hover:text-[#4B4B4B]'
                }`}
              >
                {subj.name}
              </button>
            ))}
          </div>

          {/* Search & Sort Controls */}
          <div className="flex items-center gap-2">
            <div className="relative flex-1 sm:w-48">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#AFAFAF]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search chapter..."
                className="w-full pl-8 pr-3 py-1.5 bg-white border-2 border-[#E5E5E5] rounded-xl text-xs font-bold text-[#4B4B4B] focus:outline-none focus:border-[#1CB0F6]"
              />
            </div>

            <select
              value={sortBy}
              onChange={(e: any) => setSortBy(e.target.value)}
              className="bg-white border-2 border-[#E5E5E5] text-[#4B4B4B] text-xs font-bold px-3 py-1.5 rounded-xl focus:outline-none cursor-pointer"
            >
              <option value="errorRate">Sort: Error Rate ⚡</option>
              <option value="mistakes">Sort: Most Mistakes 🚨</option>
              <option value="default">Sort: Chapter Order 📖</option>
            </select>
          </div>
        </div>

        {/* Heatmap Grid Cards */}
        {filteredHeatmap.length === 0 ? (
          <div className="text-center py-10 bg-[#FAFAFA] rounded-2xl border-2 border-dashed border-[#E5E5E5]">
            <BookOpen className="w-8 h-8 text-[#AFAFAF] mx-auto mb-2" />
            <p className="text-xs font-bold text-[#777]">No chapters found matching your filter search criteria.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5">
            {filteredHeatmap.map((chItem) => {
              const tileStyle = getHeatmapTileStyle(chItem.status);

              return (
                <div
                  key={chItem.chapterId}
                  onClick={() => {
                    sounds.playClick();
                    setSelectedChapterDetails(chItem);
                  }}
                  className={`p-4 rounded-2xl border-3 ${tileStyle.bg} ${tileStyle.border} shadow-[0_3px_0_0_#E5E5E5] hover:brightness-95 transition cursor-pointer flex flex-col justify-between gap-3 relative group`}
                >
                  {/* Subject Tag & Unit Number */}
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-black uppercase text-[#777] tracking-wider truncate">
                      {chItem.subjectName}
                    </span>
                    <span
                      className={`text-[10px] font-black px-2 py-0.5 rounded-lg shrink-0 ${tileStyle.badgeBg}`}
                    >
                      {chItem.attemptedCount > 0 ? `${chItem.errorRate}% ERR` : 'UNATTEMPTED'}
                    </span>
                  </div>

                  {/* Chapter Name */}
                  <div>
                    <h4 className={`text-sm font-black ${tileStyle.text} line-clamp-2`}>
                      Unit {chItem.unitNumber}: {chItem.chapterName}
                    </h4>
                    <p className="text-[11px] font-bold text-[#777] mt-1">
                      {chItem.mistakeCount} Mistakes • {chItem.attemptedCount}/{chItem.totalQs} Attempted
                    </p>
                  </div>

                  {/* Progress / Intensity Bar */}
                  <div className="space-y-1 pt-1">
                    <div className="w-full h-2 bg-white/70 rounded-full overflow-hidden border border-[#E5E5E5]">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          chItem.status === 'critical'
                            ? 'bg-[#FF4B4B]'
                            : chItem.status === 'warning'
                            ? 'bg-[#FF9600]'
                            : chItem.status === 'moderate'
                            ? 'bg-[#EAB308]'
                            : chItem.status === 'mastered'
                            ? 'bg-[#58CC02]'
                            : 'bg-[#E5E5E5]'
                        }`}
                        style={{
                          width: `${
                            chItem.attemptedCount > 0
                              ? Math.max(8, chItem.errorRate)
                              : 0
                          }%`,
                        }}
                      />
                    </div>

                    <div className="flex items-center justify-between text-[10px] font-black text-[#777]">
                      <span>{tileStyle.intensity}</span>
                      <span className="underline group-hover:text-[#1CB0F6]">Click for detail →</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Chapter Mastery Detail Popover Modal */}
      {selectedChapterDetails && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white border-4 border-[#E5E5E5] rounded-3xl p-6 w-full max-w-xl text-[#4B4B4B] space-y-4 shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-start justify-between gap-3 border-b-2 border-[#E5E5E5] pb-3">
              <div>
                <span className="text-[10px] font-black uppercase text-[#1CB0F6] tracking-wider">
                  {selectedChapterDetails.subjectName}
                </span>
                <h3 className="text-lg font-black text-[#4B4B4B] mt-0.5">
                  {selectedChapterDetails.chapterName}
                </h3>
              </div>
              <button
                onClick={() => setSelectedChapterDetails(null)}
                className="text-xs font-bold text-[#AFAFAF] hover:text-[#4B4B4B] p-1.5 rounded-xl bg-[#FAFAFA] border-2 border-[#E5E5E5] cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Metrics Breakdown Grid */}
            <div className="grid grid-cols-3 gap-2.5 text-center">
              <div className="bg-[#FAFAFA] border-2 border-[#E5E5E5] p-3 rounded-2xl">
                <div className="text-xs text-[#777] font-bold">Total Qs</div>
                <div className="text-lg font-black text-[#4B4B4B]">
                  {selectedChapterDetails.totalQs}
                </div>
              </div>

              <div className="bg-[#FFE5E5] border-2 border-[#FFC9C9] p-3 rounded-2xl">
                <div className="text-xs text-[#DC2626] font-bold">Active Mistakes</div>
                <div className="text-lg font-black text-[#FF4B4B]">
                  {selectedChapterDetails.mistakeCount}
                </div>
              </div>

              <div className="bg-[#E5F6FF] border-2 border-[#BEE3F8] p-3 rounded-2xl">
                <div className="text-xs text-[#0096D6] font-bold">Error Rate</div>
                <div className="text-lg font-black text-[#1CB0F6]">
                  {selectedChapterDetails.errorRate}%
                </div>
              </div>
            </div>

            {/* Mistake Items Preview */}
            <div className="space-y-2">
              <div className="text-xs font-black uppercase text-[#AFAFAF] tracking-wider">
                Chapter Questions & Mistakes ({selectedChapterDetails.mistakeQuestions.length} Active Mistakes)
              </div>
              <div className="max-h-48 overflow-y-auto space-y-2 pr-1 scrollbar-none">
                {selectedChapterDetails.chapterQuestions.length === 0 ? (
                  <p className="text-xs text-[#777] font-medium italic">No questions currently loaded in this chapter bank.</p>
                ) : (
                  selectedChapterDetails.chapterQuestions.map((q) => {
                    const isMistake = mistakeQuestionIds.includes(q.id);
                    const isCompleted = completedQuestionIds.includes(q.id);

                    return (
                      <div
                        key={q.id}
                        className={`p-3 rounded-xl border-2 text-xs font-bold flex items-start gap-2.5 ${
                          isMistake
                            ? 'bg-[#FFE5E5] border-[#FF4B4B] text-[#DC2626]'
                            : isCompleted
                            ? 'bg-[#E8F5E9] border-[#81C784] text-[#2E7D32]'
                            : 'bg-[#FAFAFA] border-[#E5E5E5] text-[#4B4B4B]'
                        }`}
                      >
                        {isMistake ? (
                          <XCircle className="w-4 h-4 text-[#FF4B4B] shrink-0 mt-0.5" />
                        ) : isCompleted ? (
                          <CheckCircle2 className="w-4 h-4 text-[#58CC02] shrink-0 mt-0.5" />
                        ) : (
                          <BookOpen className="w-4 h-4 text-[#AFAFAF] shrink-0 mt-0.5" />
                        )}
                        <div className="flex-1">
                          <div className="line-clamp-2">{q.title}</div>
                          <div className="text-[10px] opacity-75 mt-0.5">
                            Type: {q.type.toUpperCase()} • Difficulty: {q.difficulty}
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-2 pt-2">
              <button
                onClick={() => setSelectedChapterDetails(null)}
                className="flex-1 bg-white border-2 border-[#E5E5E5] text-[#777] hover:text-[#4B4B4B] font-black py-2.5 rounded-xl text-xs uppercase tracking-wider cursor-pointer active:translate-y-0.5"
              >
                Close
              </button>

              {onStartChapterQuiz && selectedChapterDetails.chapterQuestions.length > 0 && (
                <button
                  onClick={() => {
                    sounds.playClick();
                    const targetQs =
                      selectedChapterDetails.mistakeQuestions.length > 0
                        ? selectedChapterDetails.mistakeQuestions
                        : selectedChapterDetails.chapterQuestions;
                    onStartChapterQuiz(targetQs);
                    setSelectedChapterDetails(null);
                  }}
                  className="flex-1 bg-[#58CC02] hover:brightness-110 text-white font-black py-2.5 rounded-xl text-xs uppercase tracking-wider shadow-[0_3px_0_0_#46A302] active:translate-y-0.5 active:shadow-none transition flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Zap className="w-4 h-4" />
                  <span>Practice Chapter Quiz</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Badges & Achievements */}
      <div className="bg-white border-4 border-[#E5E5E5] rounded-3xl p-6 text-[#4B4B4B] space-y-4 shadow-[0_4px_0_0_#E5E5E5]">
        <h3 className="text-base font-black flex items-center gap-2 text-[#4B4B4B]">
          <Award className="w-5 h-5 text-[#FF9600]" /> Exam Mastery Badges & Achievements
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {achievements.map((ach) => (
            <div
              key={ach.id}
              className={`p-4 rounded-2xl border-2 transition flex items-center gap-3 ${
                ach.unlocked
                  ? 'bg-[#E5F6FF] border-[#1CB0F6] text-[#4B4B4B]'
                  : 'bg-[#FAFAFA] border-[#E5E5E5] text-[#AFAFAF]'
              }`}
            >
              <div className="text-2xl p-2 rounded-xl bg-white border-2 border-[#E5E5E5]">
                {ach.icon}
              </div>
              <div className="flex-1">
                <div className="text-xs font-black flex items-center gap-1.5 text-[#4B4B4B]">
                  {ach.title}
                  {ach.unlocked && <CheckCircle2 className="w-4 h-4 text-[#58CC02]" />}
                </div>
                <div className="text-[11px] text-[#777] font-medium mt-0.5">{ach.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

