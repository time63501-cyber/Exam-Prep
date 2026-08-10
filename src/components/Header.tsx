import React, { useState } from 'react';
import { Flame, Heart, Zap, Volume2, VolumeX, BookOpen, ChevronDown, CheckCircle2, Sparkles, Lock, Target } from 'lucide-react';
import { ExamCourse, UserStats } from '../types';
import { sounds } from '../utils/sound';

interface HeaderProps {
  currentCourse: ExamCourse;
  availableCourses: ExamCourse[];
  onSelectCourse: (course: ExamCourse) => void;
  stats: UserStats;
  onUpdateDailyXpGoal?: (newGoal: number) => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  isMuted: boolean;
  setIsMuted: (muted: boolean) => void;
  onLockApp?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentCourse,
  availableCourses,
  onSelectCourse,
  stats,
  onUpdateDailyXpGoal,
  activeTab,
  setActiveTab,
  isMuted,
  setIsMuted,
  onLockApp,
}) => {
  const [showCourseDropdown, setShowCourseDropdown] = useState(false);
  const [showGoalModal, setShowGoalModal] = useState(false);

  const toggleMute = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    sounds.setMuted(nextMuted);
    if (!nextMuted) {
      sounds.playClick();
    }
  };

  const dailyXpGoal = stats.dailyXpGoal || 50;
  const dailyXpEarned = stats.dailyXpEarned || 0;
  const isGoalMet = dailyXpEarned >= dailyXpGoal;
  const goalPct = Math.min(100, Math.round((dailyXpEarned / dailyXpGoal) * 100));

  // Time remaining until 24-hour midnight reset
  const now = new Date();
  const midnight = new Date(now);
  midnight.setHours(24, 0, 0, 0);
  const diffMs = midnight.getTime() - now.getTime();
  const hoursLeft = Math.floor(diffMs / (1000 * 60 * 60));
  const minsLeft = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
  const timeUntilReset = `${hoursLeft}h ${minsLeft}m`;

  const navItems = [
    { id: 'path', label: 'LEARN', icon: '🗺️', activeBg: 'bg-[#1CB0F6]', activeShadow: 'shadow-[0_3px_0_0_#0096D6]', textColor: 'text-[#1CB0F6]' },
    { id: 'practice', label: 'ARENA', icon: '🎯', activeBg: 'bg-[#58CC02]', activeShadow: 'shadow-[0_3px_0_0_#46A302]', textColor: 'text-[#58CC02]' },
    { id: 'mistakes', label: 'MISTAKES', icon: '🧠', activeBg: 'bg-[#FF4B4B]', activeShadow: 'shadow-[0_3px_0_0_#D32F2F]', textColor: 'text-[#FF4B4B]' },
    { id: 'gaps', label: 'GAPS', icon: '📊', activeBg: 'bg-[#FF9600]', activeShadow: 'shadow-[0_3px_0_0_#D97706]', textColor: 'text-[#FF9600]' },
    { id: 'materials', label: 'DOCS', icon: '📁', activeBg: 'bg-[#CE93D8]', activeShadow: 'shadow-[0_3px_0_0_#AB47BC]', textColor: 'text-[#AB47BC]' },
    { id: 'github', label: 'GITHUB', icon: '🐙', activeBg: 'bg-[#4B4B4B]', activeShadow: 'shadow-[0_3px_0_0_#2D2D2D]', textColor: 'text-[#4B4B4B]' },
    { id: 'supabase', label: 'SUPABASE', icon: '⚡', activeBg: 'bg-[#00C853]', activeShadow: 'shadow-[0_3px_0_0_#009624]', textColor: 'text-[#00C853]' },
    { id: 'flowchart', label: 'FLOWCHART', icon: '📐', activeBg: 'bg-[#8E24AA]', activeShadow: 'shadow-[0_3px_0_0_#6A1B9A]', textColor: 'text-[#8E24AA]' },
    { id: 'prompts', label: 'PROMPT & GIT', icon: '🚀', activeBg: 'bg-[#9C27B0]', activeShadow: 'shadow-[0_3px_0_0_#7B1FA2]', textColor: 'text-[#9C27B0]' },
    { id: 'profile', label: 'PROFILE', icon: '👤', activeBg: 'bg-[#FFD900]', activeShadow: 'shadow-[0_3px_0_0_#D4B500]', textColor: 'text-[#D4B500]' },
  ];

  return (
    <header className="sticky top-0 z-40 bg-white border-b-4 border-[#E5E5E5] px-4 py-3 sm:px-8">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-3">
        {/* Top bar branding & Stats */}
        <div className="flex items-center justify-between w-full md:w-auto gap-3">
          {/* Brand & Course Picker */}
          <div className="relative">
            <button
              onClick={() => {
                sounds.playClick();
                setShowCourseDropdown(!showCourseDropdown);
              }}
              className="flex items-center gap-3 bg-white hover:bg-[#F7F7F7] px-3 py-1.5 rounded-2xl border-2 border-[#E5E5E5] shadow-[0_3px_0_0_#E5E5E5] active:translate-y-0.5 active:shadow-none transition-all text-left cursor-pointer"
              title="Switch Exam / Subject Material"
            >
              <div className="w-10 h-10 bg-[#FFD900] rounded-xl flex items-center justify-center shadow-[0_4px_0_0_#D4B500] font-black text-white text-base">
                CA
              </div>
              <div>
                <div className="font-black text-lg leading-none text-[#58CC02] flex items-center gap-1">
                  <span>EXAM.PREP</span>
                  <ChevronDown className="w-4 h-4 text-[#AFAFAF]" />
                </div>
                <div className="text-[10px] uppercase tracking-widest font-bold text-[#AFAFAF] truncate max-w-[140px] sm:max-w-[180px]">
                  {currentCourse.title}
                </div>
              </div>
            </button>

            {/* Course Dropdown Menu */}
            {showCourseDropdown && (
              <div className="absolute top-full left-0 mt-2 w-72 bg-white border-4 border-[#E5E5E5] rounded-2xl shadow-2xl p-2 z-50">
                <div className="text-[10px] font-black text-[#AFAFAF] px-3 py-2 uppercase tracking-widest">
                  Select Exam Preparation
                </div>
                {availableCourses.map((course) => (
                  <button
                    key={course.id}
                    onClick={() => {
                      sounds.playClick();
                      onSelectCourse(course);
                      setShowCourseDropdown(false);
                    }}
                    className={`w-full text-left p-2.5 rounded-xl transition flex items-start gap-2.5 ${
                      course.id === currentCourse.id
                        ? 'bg-[#E5F6FF] border-2 border-[#1CB0F6] text-[#1CB0F6] font-bold'
                        : 'hover:bg-[#F7F7F7] text-[#4B4B4B]'
                    }`}
                  >
                    <BookOpen className="w-4 h-4 text-[#1CB0F6] mt-0.5 shrink-0" />
                    <div>
                      <div className="text-xs font-black flex items-center justify-between">
                        {course.title}
                        {course.id === currentCourse.id && (
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#1CB0F6]" />
                        )}
                      </div>
                      <div className="text-[11px] text-[#777] font-medium mt-0.5 line-clamp-1">
                        {course.subtitle}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Gamified Stat Counters */}
          <div className="flex items-center gap-1.5 sm:gap-2.5">
            {/* Streak */}
            <div className="flex items-center gap-1.5 bg-[#FFF4E5] border-2 border-[#FFD8A8] px-2.5 py-1 rounded-xl text-[#FF9600] font-black text-xs sm:text-sm" title="Daily Study Streak">
              <Flame className="w-4 h-4 fill-[#FF9600] text-[#FF9600] animate-pulse" />
              <span>{stats.streakDays}</span>
            </div>

            {/* Daily XP Goal Pill with Dropdown */}
            <div className="relative">
              <button
                onClick={() => {
                  sounds.playClick();
                  setShowGoalModal(!showGoalModal);
                }}
                className={`flex items-center gap-1.5 border-2 px-2.5 py-1 rounded-xl font-black text-xs sm:text-sm cursor-pointer transition active:translate-y-0.5 ${
                  isGoalMet
                    ? 'bg-[#E8F5E9] border-[#81C784] text-[#2E7D32] shadow-[0_2px_0_0_#46A302]'
                    : 'bg-[#E3F2FD] border-[#90CAF9] text-[#0277BD] shadow-[0_2px_0_0_#0096D6]'
                }`}
                title={`Daily Goal: ${dailyXpEarned}/${dailyXpGoal} XP (Resets every 24 hours)`}
              >
                <Target className={`w-4 h-4 ${isGoalMet ? 'text-[#58CC02] animate-bounce' : 'text-[#1CB0F6]'}`} />
                <span>
                  {dailyXpEarned}/{dailyXpGoal} XP
                </span>
                {isGoalMet && <span className="text-xs">🎉</span>}
              </button>

              {/* Goal Selection & Progress Dropdown */}
              {showGoalModal && (
                <div className="absolute top-full right-0 sm:right-auto sm:left-0 mt-2 w-72 sm:w-80 bg-white border-4 border-[#E5E5E5] rounded-3xl shadow-2xl p-4 z-50 text-[#4B4B4B] space-y-3">
                  <div className="flex items-center justify-between border-b-2 border-[#E5E5E5] pb-2">
                    <div className="font-black text-sm flex items-center gap-1.5 text-[#4B4B4B]">
                      <Target className="w-4 h-4 text-[#1CB0F6]" />
                      <span>Daily XP Goal (24h Window)</span>
                    </div>
                    <button
                      onClick={() => setShowGoalModal(false)}
                      className="text-xs font-bold text-[#AFAFAF] hover:text-[#4B4B4B] p-1"
                    >
                      ✕
                    </button>
                  </div>

                  {/* Progress Bar */}
                  <div>
                    <div className="flex justify-between text-xs font-bold mb-1">
                      <span className="text-[#777]">Today's Earned XP</span>
                      <span className={isGoalMet ? 'text-[#58CC02] font-black' : 'text-[#1CB0F6] font-black'}>
                        {dailyXpEarned} / {dailyXpGoal} XP ({goalPct}%)
                      </span>
                    </div>
                    <div className="w-full h-3 bg-[#E5E5E5] rounded-full overflow-hidden p-0.5">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          isGoalMet ? 'bg-[#58CC02]' : 'bg-[#1CB0F6]'
                        }`}
                        style={{ width: `${goalPct}%` }}
                      />
                    </div>
                    {isGoalMet ? (
                      <p className="text-[11px] font-bold text-[#2E7D32] bg-[#E8F5E9] p-2 rounded-xl mt-2 flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4 text-[#58CC02] shrink-0" />
                        Daily goal target achieved! Keep studying to level up your streak.
                      </p>
                    ) : (
                      <p className="text-[11px] font-bold text-[#777] mt-1.5">
                        Earn <span className="text-[#1CB0F6] font-black">{Math.max(0, dailyXpGoal - dailyXpEarned)} XP</span> more today to complete your target!
                      </p>
                    )}
                  </div>

                  {/* Reset Timer Info */}
                  <div className="text-[11px] font-bold text-[#777] bg-[#FAFAFA] border border-[#E5E5E5] p-2 rounded-xl flex items-center justify-between">
                    <span>⏰ 24h Goal Reset In:</span>
                    <span className="text-[#FF9600] font-black">{timeUntilReset}</span>
                  </div>

                  {/* Goal Intensity Selector */}
                  <div>
                    <div className="text-[10px] font-black uppercase text-[#AFAFAF] tracking-wider mb-1.5">
                      Set Target Intensity
                    </div>
                    <div className="grid grid-cols-2 gap-1.5">
                      {[
                        { label: 'Casual', xp: 20, icon: '☕' },
                        { label: 'Regular', xp: 50, icon: '⚡' },
                        { label: 'Serious', xp: 100, icon: '🔥' },
                        { label: 'Intense', xp: 200, icon: '🚀' },
                      ].map((item) => (
                        <button
                          key={item.xp}
                          onClick={() => {
                            sounds.playClick();
                            if (onUpdateDailyXpGoal) onUpdateDailyXpGoal(item.xp);
                          }}
                          className={`p-2 rounded-xl border-2 text-left transition flex items-center justify-between cursor-pointer ${
                            dailyXpGoal === item.xp
                              ? 'bg-[#E5F6FF] border-[#1CB0F6] text-[#1CB0F6] font-black shadow-[0_2px_0_0_#0096D6]'
                              : 'bg-white border-[#E5E5E5] text-[#4B4B4B] hover:bg-[#F7F7F7] font-bold'
                          }`}
                        >
                          <div>
                            <div className="text-xs">{item.icon} {item.label}</div>
                            <div className="text-[10px] opacity-80">{item.xp} XP / day</div>
                          </div>
                          {dailyXpGoal === item.xp && <CheckCircle2 className="w-3.5 h-3.5 text-[#1CB0F6]" />}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Hearts */}
            <div className="flex items-center gap-1.5 bg-[#FFE5E5] border-2 border-[#FFC9C9] px-2.5 py-1 rounded-xl text-[#FF4B4B] font-black text-xs sm:text-sm" title="Hearts / Lives">
              <Heart className="w-4 h-4 fill-[#FF4B4B] text-[#FF4B4B]" />
              <span>{stats.hearts}/{stats.maxHearts}</span>
            </div>

            {/* XP */}
            <div className="flex items-center gap-1.5 bg-[#FFF9DB] border-2 border-[#FFE066] px-2.5 py-1 rounded-xl text-[#D4B500] font-black text-xs sm:text-sm" title="Experience Points">
              <Zap className="w-4 h-4 fill-[#FFD900] text-[#D4B500]" />
              <span>{stats.xp}</span>
            </div>

            {/* Gems */}
            <div className="flex items-center gap-1.5 bg-[#E5F6FF] border-2 border-[#A5D8FF] px-2.5 py-1 rounded-xl text-[#1CB0F6] font-black text-xs sm:text-sm" title="Knowledge Gems">
              <Sparkles className="w-4 h-4 text-[#1CB0F6]" />
              <span>{stats.gems}</span>
            </div>

            {/* Sound Toggle */}
            <button
              onClick={toggleMute}
              className="p-1.5 text-[#AFAFAF] hover:text-[#4B4B4B] hover:bg-[#F7F7F7] border-2 border-[#E5E5E5] rounded-xl transition ml-1 cursor-pointer"
              title={isMuted ? 'Unmute sound effects' : 'Mute sound effects'}
            >
              {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4 text-[#58CC02]" />}
            </button>

            {/* Lock Vault Toggle */}
            {onLockApp && (
              <button
                onClick={() => {
                  sounds.playClick();
                  onLockApp();
                }}
                className="p-1.5 text-[#FF9600] bg-[#FFF8D6] hover:bg-[#FFE082] border-2 border-[#FFD900] rounded-xl transition cursor-pointer"
                title="Lock Application Vault"
              >
                <Lock className="w-4 h-4 text-[#FF9600]" />
              </button>
            )}
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto pb-1.5 md:pb-0 scrollbar-none w-full md:w-auto touch-pan-x -mx-1 px-1">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  sounds.playClick();
                  setActiveTab(item.id);
                }}
                className={`flex items-center gap-1.5 sm:gap-2 px-3 sm:px-3.5 py-2 rounded-xl text-[11px] sm:text-xs font-black uppercase tracking-wider transition-all whitespace-nowrap shrink-0 cursor-pointer active:translate-y-0.5 ${
                  isActive
                    ? `${item.activeBg} text-white ${item.activeShadow}`
                    : 'bg-white border-2 border-[#E5E5E5] text-[#777] hover:bg-[#F7F7F7] hover:text-[#4B4B4B] shadow-[0_3px_0_0_#E5E5E5]'
                }`}
              >
                <span className="text-sm">{item.icon}</span>
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
};
