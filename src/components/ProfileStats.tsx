import React from 'react';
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
} from 'lucide-react';
import { UserStats } from '../types';

interface ProfileStatsProps {
  stats: UserStats;
}

export const ProfileStats: React.FC<ProfileStatsProps> = ({ stats }) => {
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
